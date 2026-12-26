/**
 * ============================================================================
 * FRAME // PERSONAL OS — LINE OA Slip Reader Bot (Google Apps Script)
 * File: LineBot.gs
 *
 * Features:
 *  1. รับรูปสลิปโอนเงินจาก LINE OA Webhook (`image` message)
 *  2. ส่งรูป (Base64) ให้ Gemini Vision API อ่านคืนค่า JSON:
 *     { date, time, amount, senderName, receiverName, memo, refNo }
 *  3. แยก INCOME / EXPENSE อัตโนมัติจาก MY_NAME_KEYWORDS และกันสลิปซ้ำด้วย refNo
 *  4. แยกกระเป๋าเงิน PERSONAL (ส่วนตัว) vs CLOTHING (ร้านขายเสื้อผ้า)
 *  5. จับหมวดอัตโนมัติจากแท็บ `Rules` -> เดาจาก `memo` -> หรือส่ง Quick Reply 1-Tap
 *  6. เมื่อกด Quick Reply (postback) จะอัปเดต `Transactions` เป็น CONFIRMED
 *     และจำคู่ `counterparty -> scope | category` ลงแท็บ `Rules` อัตโนมัติ
 *  7. มี `doGet(e)` JSON API สำหรับให้เว็บ FRAME // PERSONAL OS ดึงข้อมูลไปแสดงได้
 * ============================================================================
 */

// ===================== CONFIGURATION =====================
const MY_NAME_KEYWORDS = ['ศุภกร', 'ศุกกร', 'Supakorn'];

const SHEET_NAMES = {
  TRANSACTIONS: 'Transactions',
  RULES: 'Rules',
  DATA_STACK: 'DataStack',
};

const DATA_STACK_DRIVE_FOLDER = 'FRAME_DataStack_Videos';

const GEMINI_MODEL = 'gemini-3.5-flash-lite';

// Map สำหรับปุ่ม Quick Reply (ใช้ code สั้นใน postback data เพื่อป้องกันปัญหาความยาว/ภาษาไทย)
const QUICK_REPLY_PRESETS = {
  INCOME: [
    { code: 'INC_CLOTHING', label: 'ขายเสื้อผ้า',        scope: 'CLOTHING', category: 'ขายเสื้อผ้า' },
    { code: 'INC_OTHER',    label: 'เงินโอน/รายรับอื่น', scope: 'PERSONAL', category: 'เงินโอน/รายรับอื่น' },
  ],
  EXPENSE: [
    { code: 'EXP_CLOTHING', label: 'ต้นทุน/ซื้อเสื้อผ้า', scope: 'CLOTHING', category: 'ต้นทุน/ซื้อเสื้อผ้า' },
    { code: 'EXP_FOOD',     label: 'ข้าว/ของกิน',        scope: 'PERSONAL', category: 'ข้าว/ของกิน' },
    { code: 'EXP_TRAVEL',   label: 'เดินทาง',            scope: 'PERSONAL', category: 'เดินทาง' },
    { code: 'EXP_OTHER',    label: 'อื่นๆ',              scope: 'PERSONAL', category: 'อื่นๆ' },
  ],
};

// คีย์เวิร์ดช่วยเดาหมวดจากบันทึกช่วยจำ (memo) บนสลิป
const MEMO_RULES = {
  INCOME: [
    {
      scope: 'CLOTHING',
      category: 'ขายเสื้อผ้า',
      keywords: ['ค่าเสื้อ', 'เสื้อ', 'กางเกง', 'ชุด', 'ออเดอร์', 'order', 'ลูกค้า', 'ร้าน', 'ค่าส่ง', 'โอนค่าเสื้อ', 'cf'],
    },
    {
      scope: 'PERSONAL',
      category: 'เงินโอน/รายรับอื่น',
      keywords: ['คืนเงิน', 'ค่าขนม', 'เงินเดือน', 'โอนคืน', 'หาร', 'แบ่ง', 'ยืม', 'แม่', 'พ่อ'],
    },
  ],
  EXPENSE: [
    {
      scope: 'CLOTHING',
      category: 'ต้นทุน/ซื้อเสื้อผ้า',
      keywords: ['ค่าเสื้อ', 'เสื้อ', 'ต้นทุน', 'สต็อก', 'สต๊อก', 'ผ้า', 'ถุงแพ็ค', 'แพ็ค', 'ยิงแอด', 'แอด', 'ads', 'ค่าส่ง', 'แฟลช', 'flash', 'kerry', 'j&t', 'ไปรษณีย์', 'ส่งของ', 'พัสดุ'],
    },
    {
      scope: 'PERSONAL',
      category: 'ข้าว/ของกิน',
      keywords: ['ข้าว', 'อาหาร', 'ของกิน', 'กาแฟ', 'ชา', 'น้ำ', 'ขนม', 'ก๋วยเตี๋ยว', 'หมูกระทะ', 'ชาบู', 'เซเว่น', '7-11', 'lineman', 'grabfood', 'food', 'กิน'],
    },
    {
      scope: 'PERSONAL',
      category: 'เดินทาง',
      keywords: ['เดินทาง', 'วิน', 'มอไซค์', 'แท็กซี่', 'taxi', 'grab', 'bolt', 'bts', 'mrt', 'รถไฟฟ้า', 'รถเมล์', 'น้ำมัน', 'ทางด่วน', 'ที่จอดรถ', 'ค่ารถ'],
    },
  ],
};

// ===================== ONE-TIME SETUP HELPERS =====================

/**
 * เรียกใช้ 1 ครั้งใน Apps Script Editor เพื่อตั้งค่า Keys และสร้างแท็บชีตอัตโนมัติ
 * (แนะนำให้ตั้งค่าผ่าน Project Settings -> Script Properties เพื่อความปลอดภัย)
 */
function setupAll() {
  const ss = getSpreadsheet_();
  ensureSheetsExist_(ss);
  Logger.log('Setup complete. Spreadsheet: ' + ss.getName());
}

/**
 * ตัวอย่างฟังก์ชันตั้ง Script Properties (ใส่ค่าจริงแล้วรัน 1 ครั้ง จากนั้นลบค่าจริงออกได้)
 */
function saveScriptPropertiesExample() {
  const props = PropertiesService.getScriptProperties();
  props.setProperties({
    LINE_CHANNEL_ACCESS_TOKEN: 'YOUR_LINE_CHANNEL_ACCESS_TOKEN',
    GEMINI_API_KEY: 'YOUR_GEMINI_API_KEY',
    // ไม่จำเป็นต้องใส่ SPREADSHEET_ID ถ้า Apps Script ผูก (Container-bound) กับ Google Sheets ไฟล์นั้นอยู่แล้ว
    SPREADSHEET_ID: '',
  });
}

function getConfig_() {
  const props = PropertiesService.getScriptProperties();
  const lineToken = props.getProperty('LINE_CHANNEL_ACCESS_TOKEN');
  const geminiKey = props.getProperty('GEMINI_API_KEY');
  const spreadsheetId = props.getProperty('SPREADSHEET_ID') || '';

  if (!lineToken) throw new Error('Missing Script Property: LINE_CHANNEL_ACCESS_TOKEN');
  if (!geminiKey) throw new Error('Missing Script Property: GEMINI_API_KEY');

  return { lineToken, geminiKey, spreadsheetId };
}

function getSpreadsheet_() {
  const spreadsheetId = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  if (spreadsheetId) {
    return SpreadsheetApp.openById(spreadsheetId);
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (!active) {
    throw new Error('No bound Spreadsheet found. Please set SPREADSHEET_ID in Script Properties.');
  }
  return active;
}

function ensureSheetsExist_(ss) {
  let txSheet = ss.getSheetByName(SHEET_NAMES.TRANSACTIONS);
  if (!txSheet) {
    txSheet = ss.insertSheet(SHEET_NAMES.TRANSACTIONS);
    txSheet.appendRow([
      'id',
      'date',
      'time',
      'type',
      'amount',
      'scope',
      'category',
      'counterparty',
      'senderName',
      'receiverName',
      'memo',
      'refNo',
      'status',
      'createdAt',
      'updatedAt',
    ]);
    txSheet.setFrozenRows(1);
  }

  let rulesSheet = ss.getSheetByName(SHEET_NAMES.RULES);
  if (!rulesSheet) {
    rulesSheet = ss.insertSheet(SHEET_NAMES.RULES);
    rulesSheet.appendRow(['counterparty', 'scope', 'category', 'updatedAt']);
    rulesSheet.setFrozenRows(1);
  }

  return { txSheet, rulesSheet };
}

// ===================== WEBHOOK ENTRYPOINTS =====================

/**
 * LINE OA Webhook Receiver (Deploy as Web App -> Execute as: Me, Access: Anyone)
 */
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ ok: true, message: 'Empty payload' });
    }

    const body = JSON.parse(e.postData.contents);

    // Personal OS Data Stack API (Notes, Links & Google Drive Video Clips)
    if (body && body.source === 'web_datastack') {
      return jsonResponse_(handleWebDataStackPost_(body));
    }

    const events = body.events || [];

    events.forEach(function (event) {
      if (event.type === 'message' && event.message && event.message.type === 'image') {
        handleImageMessage_(event);
      } else if (event.type === 'postback' && event.postback && event.postback.data) {
        handlePostbackEvent_(event);
      }
    });

    return jsonResponse_({ ok: true });
  } catch (err) {
    console.error('doPost error:', err);
    return jsonResponse_({ ok: false, error: String(err) });
  }
}

/**
 * Optional JSON API สำหรับเชื่อมต่อเว็บ Personal OS
 *  - GET <WEB_APP_URL>?scope=ALL|PERSONAL|CLOTHING&limit=100  (สลิปการเงิน)
 *  - GET <WEB_APP_URL>?resource=datastack                     (คลังข้อมูล Data Stack + คลิปวิดีโอ)
 */
function doGet(e) {
  const cb = (e && e.parameter && e.parameter.callback) || '';
  try {
    const resource = String((e && e.parameter && e.parameter.resource) || '').toLowerCase();
    if (resource === 'datastack') {
      return jsonResponse_(getDataStackList_(), cb);
    }

    const ss = getSpreadsheet_();
    const { txSheet } = ensureSheetsExist_(ss);
    const values = txSheet.getDataRange().getValues();
    if (values.length <= 1) {
      return jsonResponse_({
        ok: true,
        summary: {
          PERSONAL: { income: 0, expense: 0, net: 0 },
          CLOTHING: { income: 0, expense: 0, net: 0 },
          pendingCount: 0,
        },
        transactions: [],
      }, cb);
    }

    const headers = values[0];
    const scopeFilter = ((e && e.parameter && e.parameter.scope) || 'ALL').toUpperCase();
    const limit = Math.min(Number((e && e.parameter && e.parameter.limit) || 200), 1000);

    const summary = {
      PERSONAL: { income: 0, expense: 0, net: 0 },
      CLOTHING: { income: 0, expense: 0, net: 0 },
      pendingCount: 0,
    };

    const transactions = [];
    for (let i = values.length - 1; i >= 1; i--) {
      const row = values[i];
      const item = {};
      headers.forEach(function (h, idx) {
        item[h] = row[idx];
      });

      const amt = Number(item.amount) || 0;
      const sc = String(item.scope || '').toUpperCase();
      const st = String(item.status || '').toUpperCase();

      if (st === 'PENDING') {
        summary.pendingCount += 1;
      } else if (sc === 'PERSONAL' || sc === 'CLOTHING') {
        if (item.type === 'INCOME') summary[sc].income += amt;
        else if (item.type === 'EXPENSE') summary[sc].expense += amt;
      }

      if (scopeFilter === 'ALL' || sc === scopeFilter) {
        if (transactions.length < limit) transactions.push(item);
      }
    }

    summary.PERSONAL.net = summary.PERSONAL.income - summary.PERSONAL.expense;
    summary.CLOTHING.net = summary.CLOTHING.income - summary.CLOTHING.expense;

    return jsonResponse_({ ok: true, summary: summary, transactions: transactions }, cb);
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err) }, cb);
  }
}

// ===================== 1. IMAGE SLIP HANDLER =====================

function handleImageMessage_(event) {
  const replyToken = event.replyToken;
  const messageId = event.message.id;

  try {
    // 1) ดึงไฟล์รูปภาพจาก LINE Messaging API
    const imageObj = fetchLineImage_(messageId);

    // 2) ส่งให้ Gemini Vision API อ่านสลิปคืนค่า JSON
    const slip = extractSlipWithGemini_(imageObj.base64, imageObj.mimeType);

    if (!slip || !slip.amount || Number(slip.amount) <= 0) {
      replyLine_(replyToken, [
        {
          type: 'text',
          text: '⚠️ อ่านข้อมูลสลิปไม่สำเร็จ (ไม่พบยอดเงิน) กรุณาส่งรูปที่ชัดเจนอีกครั้งครับ',
        },
      ]);
      return;
    }

    // 3) ระบุทิศทาง INCOME / EXPENSE และชื่ออีกฝั่ง (counterparty)
    const dir = detectDirection_(slip.senderName, slip.receiverName);
    if (!dir.type) {
      replyLine_(replyToken, [
        {
          type: 'text',
          text:
            '⚠️ ไม่พบชื่อเจ้าของบัญชีในสลิปนี้\n' +
            'ผู้โอน: ' + (slip.senderName || '-') + '\n' +
            'ผู้รับ: ' + (slip.receiverName || '-') + '\n' +
            'ยอด: ' + formatMoney_(slip.amount) + ' บาท (ยังไม่ได้บันทึก)',
        },
      ]);
      return;
    }

    // ใช้ LockService ป้องกัน race condition เมื่อส่งหลายสลิปติดกัน
    const lock = LockService.getScriptLock();
    lock.waitLock(15000);

    try {
      const ss = getSpreadsheet_();
      const { txSheet, rulesSheet } = ensureSheetsExist_(ss);

      // 4) กันสลิปซ้ำด้วย refNo
      const normalizedRef = normalizeRefNo_(slip.refNo);
      if (normalizedRef && isDuplicateRefNo_(txSheet, normalizedRef)) {
        replyLine_(replyToken, [
          {
            type: 'text',
            text:
              '🔁 สลิปนี้บันทึกไปแล้วครับ (กันซ้ำอัตโนมัติ)\n' +
              'เลขอ้างอิง: ' + slip.refNo + '\n' +
              'ยอด: ' + formatMoney_(slip.amount) + ' บาท',
          },
        ]);
        return;
      }

      // 5) จับหมวดอัตโนมัติ: เช็กแท็บ Rules ก่อน -> ค่อยเช็ก memo -> ไม่เจอให้ PENDING + Quick Reply
      const matchedRule = findRuleByCounterparty_(rulesSheet, dir.counterparty);
      let scope = '';
      let category = '';
      let status = 'PENDING';
      let matchSource = '';

      if (matchedRule) {
        scope = matchedRule.scope;
        category = matchedRule.category;
        status = 'CONFIRMED';
        matchSource = 'Rules';
      } else {
        const inferred = inferFromMemo_(slip.memo, dir.type);
        if (inferred) {
          scope = inferred.scope;
          category = inferred.category;
          status = 'CONFIRMED';
          matchSource = 'Memo';
        }
      }

      // 6) บันทึกลงแท็บ Transactions
      const nowIso = Utilities.formatDate(new Date(), 'Asia/Bangkok', "yyyy-MM-dd'T'HH:mm:ss+07:00");
      const txId = 'TX-' + Date.now() + '-' + Math.floor(Math.random() * 900 + 100);

      txSheet.appendRow([
        txId,
        slip.date || Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyy-MM-dd'),
        slip.time || Utilities.formatDate(new Date(), 'Asia/Bangkok', 'HH:mm'),
        dir.type,
        Number(slip.amount),
        scope || 'UNASSIGNED',
        category || 'รอระบุหมวด',
        dir.counterparty || 'ไม่ระบุ',
        slip.senderName || '',
        slip.receiverName || '',
        slip.memo || '',
        slip.refNo || '',
        status,
        nowIso,
        nowIso,
      ]);

      // 7) ตอบกลับใน LINE
      const typeEmoji = dir.type === 'INCOME' ? '🟢 รายรับ' : '🔴 รายจ่าย';
      const amountStr = formatMoney_(slip.amount);
      const cpDisplay = dir.counterparty || 'ไม่ระบุชื่อ';

      if (status === 'CONFIRMED') {
        const walletLabel = formatWalletLabel_(scope);
        const memoLine = slip.memo ? '\nบันทึกช่วยจำ: ' + slip.memo : '';
        replyLine_(replyToken, [
          {
            type: 'text',
            text:
              '✅ บันทึกอัตโนมัติ (' + matchSource + ')\n' +
              typeEmoji + ': ' + amountStr + ' บาท\n' +
              'กระเป๋า: ' + walletLabel + '\n' +
              'หมวด: ' + category + '\n' +
              'คู่รายการ: ' + cpDisplay +
              memoLine,
          },
        ]);
      } else {
        // สลิปไม่มี memo ชัดเจน และยังไม่เคยมีใน Rules -> ส่ง Quick Reply ให้กด 1 ครั้ง
        const quickReplyItems = buildQuickReplyItems_(dir.type, txId);
        replyLine_(replyToken, [
          {
            type: 'text',
            text:
              '🟡 บันทึกรอจัดหมวด (PENDING)\n' +
              typeEmoji + ': ' + amountStr + ' บาท\n' +
              'คู่รายการ: ' + cpDisplay + '\n' +
              'วันที่: ' + (slip.date || '-') + ' ' + (slip.time || '') + '\n\n' +
              '👇 กดเลือกหมวดด้านล่าง 1 ครั้ง (รอบหน้าจะจำให้อัตโนมัติ)',
            quickReply: {
              items: quickReplyItems,
            },
          },
        ]);
      }
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    console.error('handleImageMessage_ error:', err);
    replyLine_(replyToken, [
      {
        type: 'text',
        text: '❌ เกิดข้อผิดพลาดในการอ่านสลิป: ' + err.message,
      },
    ]);
  }
}

// ===================== 2. QUICK REPLY POSTBACK HANDLER =====================

function handlePostbackEvent_(event) {
  const replyToken = event.replyToken;
  const params = parseQueryString_(event.postback.data);

  if (params.action !== 'confirm' || !params.txId || !params.code) {
    return;
  }

  const preset = findPresetByCode_(params.code);
  if (!preset) {
    replyLine_(replyToken, [{ type: 'text', text: '⚠️ ไม่พบหมวดที่เลือก กรุณาลองใหม่ครับ' }]);
    return;
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    const ss = getSpreadsheet_();
    const { txSheet, rulesSheet } = ensureSheetsExist_(ss);

    const data = txSheet.getDataRange().getValues();
    let targetRowIdx = -1;
    let rowData = null;

    // ค้นหาจากแถวล่างขึ้นบน (เร็วกว่าเพราะรายการใหม่สุดอยู่ด้านล่าง)
    for (let i = data.length - 1; i >= 1; i--) {
      if (String(data[i][0]) === String(params.txId)) {
        targetRowIdx = i + 1; // 1-indexed
        rowData = data[i];
        break;
      }
    }

    if (targetRowIdx === -1) {
      replyLine_(replyToken, [{ type: 'text', text: '⚠️ ไม่พบรายการอ้างอิง (' + params.txId + ') ในชีตครับ' }]);
      return;
    }

    const nowIso = Utilities.formatDate(new Date(), 'Asia/Bangkok', "yyyy-MM-dd'T'HH:mm:ss+07:00");
    // คอลัมน์: 6=scope, 7=category, 13=status, 15=updatedAt
    txSheet.getRange(targetRowIdx, 6).setValue(preset.scope);
    txSheet.getRange(targetRowIdx, 7).setValue(preset.category);
    txSheet.getRange(targetRowIdx, 13).setValue('CONFIRMED');
    txSheet.getRange(targetRowIdx, 15).setValue(nowIso);

    const amount = Number(rowData[4]) || 0;
    const counterparty = String(rowData[7] || '').trim();

    // จำคู่ counterparty -> scope | category ลงแท็บ Rules อัตโนมัติ
    let learnedRule = false;
    if (counterparty && counterparty !== 'ไม่ระบุ' && counterparty !== 'ไม่ระบุชื่อ') {
      upsertRule_(rulesSheet, counterparty, preset.scope, preset.category, nowIso);
      learnedRule = true;
    }

    const walletLabel = formatWalletLabel_(preset.scope);
    const ruleMsg = learnedRule
      ? '\n🧠 จำกฎใหม่แล้ว: "' + counterparty + '" → ' + preset.category
      : '';

    replyLine_(replyToken, [
      {
        type: 'text',
        text:
          '✅ ยืนยันเรียบร้อย (CONFIRMED)\n' +
          'ยอด: ' + formatMoney_(amount) + ' บาท\n' +
          'กระเป๋า: ' + walletLabel + '\n' +
          'หมวด: ' + preset.category +
          ruleMsg,
      },
    ]);
  } catch (err) {
    console.error('handlePostbackEvent_ error:', err);
    replyLine_(replyToken, [{ type: 'text', text: '❌ อัปเดตหมวดไม่สำเร็จ: ' + err.message }]);
  } finally {
    lock.releaseLock();
  }
}

// ===================== GEMINI VISION API =====================

function extractSlipWithGemini_(base64Image, mimeType) {
  const { geminiKey } = getConfig_();
  const url =
    'https://generativelanguage.googleapis.com/v1beta/models/' +
    encodeURIComponent(GEMINI_MODEL) +
    ':generateContent?key=' +
    encodeURIComponent(geminiKey);

  const prompt = [
    'คุณคือระบบ OCR อ่านสลิปโอนเงินธนาคารของประเทศไทย (K PLUS, SCB, Krungthai NEXT, BBL, Krungsri, ttb, PromptPay, TrueMoney)',
    'อ่านข้อมูลจากรูปสลิปนี้แล้วคืนค่าเป็น JSON ตาม schema อย่างเคร่งครัด:',
    '- date: วันที่โอนในรูปแบบ YYYY-MM-DD (ถ้าในสลิปเป็น พ.ศ. เช่น 2569 หรือ 69 ให้แปลงเป็น ค.ศ. 2026)',
    '- time: เวลาที่โอนรูปแบบ HH:mm (24 ชั่วโมง)',
    '- amount: จำนวนเงินเป็นตัวเลขทศนิยม (ห้ามใส่เครื่องหมายจุลภาคหรือคำว่าบาท)',
    '- senderName: ชื่อบัญชีผู้โอน (ตามที่ปรากฏบนสลิป ตัดคำนำหน้าไม่จำเป็นออกได้แต่คงชื่อ-นามสกุลจริง)',
    '- receiverName: ชื่อบัญชีผู้รับโอน หรือชื่อร้านค้า/พร้อมเพย์ที่รับเงิน',
    '- memo: บันทึกช่วยจำ / หมายเหตุบนสลิป (ถ้าไม่มีให้คืนค่าสตริงว่าง "")',
    '- refNo: เลขที่รายการ / รหัสอ้างอิงบนสลิป (ถ้าไม่มีหรืออ่านไม่ได้ให้คืนค่า "")',
    'หากรูปนี้ไม่ใช่สลิปโอนเงิน ให้คืน amount = 0',
  ].join('\n');

  const payload = {
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inline_data: {
              mime_type: mimeType || 'image/jpeg',
              data: base64Image,
            },
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.1,
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          date:         { type: 'STRING' },
          time:         { type: 'STRING' },
          amount:       { type: 'NUMBER' },
          senderName:   { type: 'STRING' },
          receiverName: { type: 'STRING' },
          memo:         { type: 'STRING' },
          refNo:        { type: 'STRING' },
        },
        required: ['date', 'time', 'amount', 'senderName', 'receiverName', 'memo', 'refNo'],
      },
    },
  };

  const res = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true,
  });

  const code = res.getResponseCode();
  const text = res.getContentText();
  if (code < 200 || code >= 300) {
    throw new Error('Gemini API HTTP ' + code + ': ' + text.slice(0, 300));
  }

  const parsed = JSON.parse(text);
  const rawJsonText =
    parsed &&
    parsed.candidates &&
    parsed.candidates[0] &&
    parsed.candidates[0].content &&
    parsed.candidates[0].content.parts &&
    parsed.candidates[0].content.parts[0] &&
    parsed.candidates[0].content.parts[0].text;

  if (!rawJsonText) {
    throw new Error('Gemini returned empty response');
  }

  // เผื่อกรณีโมเดลหุ้ม ```json ... ``` มาด้วย
  const cleaned = rawJsonText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  return JSON.parse(cleaned);
}

// ===================== LINE API HELPERS =====================

function fetchLineImage_(messageId) {
  const { lineToken } = getConfig_();
  const url = 'https://api-data.line.me/v2/bot/message/' + encodeURIComponent(messageId) + '/content';

  const res = UrlFetchApp.fetch(url, {
    method: 'get',
    headers: {
      Authorization: 'Bearer ' + lineToken,
    },
    muteHttpExceptions: true,
  });

  const code = res.getResponseCode();
  if (code < 200 || code >= 300) {
    throw new Error('LINE Content API HTTP ' + code);
  }

  const blob = res.getBlob();
  return {
    base64: Utilities.base64Encode(blob.getBytes()),
    mimeType: blob.getContentType() || 'image/jpeg',
  };
}

function replyLine_(replyToken, messages) {
  if (!replyToken) return;
  const { lineToken } = getConfig_();
  const url = 'https://api.line.me/v2/bot/message/reply';

  const res = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    headers: {
      Authorization: 'Bearer ' + lineToken,
    },
    payload: JSON.stringify({
      replyToken: replyToken,
      messages: messages,
    }),
    muteHttpExceptions: true,
  });

  const code = res.getResponseCode();
  if (code < 200 || code >= 300) {
    console.error('LINE Reply API HTTP ' + code + ': ' + res.getContentText());
  }
}

function buildQuickReplyItems_(txType, txId) {
  const presets = QUICK_REPLY_PRESETS[txType] || QUICK_REPLY_PRESETS.EXPENSE;
  return presets.map(function (p) {
    return {
      type: 'action',
      action: {
        type: 'postback',
        label: p.label,
        data: 'action=confirm&txId=' + encodeURIComponent(txId) + '&code=' + encodeURIComponent(p.code),
        displayText: p.label,
      },
    };
  });
}

// ===================== CLASSIFICATION & RULES LOGIC =====================

/**
 * ตรวจสอบทิศทางเงินจาก MY_NAME_KEYWORDS
 * - ถ้า receiverName มีชื่อฉัน -> INCOME (counterparty = senderName)
 * - ถ้า senderName มีชื่อฉัน -> EXPENSE (counterparty = receiverName)
 */
function detectDirection_(senderName, receiverName) {
  const senderIsMe = matchesMyName_(senderName);
  const receiverIsMe = matchesMyName_(receiverName);

  if (receiverIsMe && !senderIsMe) {
    return { type: 'INCOME', counterparty: cleanName_(senderName) };
  }
  if (senderIsMe && !receiverIsMe) {
    return { type: 'EXPENSE', counterparty: cleanName_(receiverName) };
  }
  // กรณีโอนเข้าบัญชีตัวเองทั้ง 2 ฝั่ง -> ให้ถือเป็น EXPENSE หรือแจ้งเตือน (เลือกไม่นับรายได้ซ้ำ)
  if (senderIsMe && receiverIsMe) {
    return { type: 'EXPENSE', counterparty: 'โอนระหว่างบัญชีตัวเอง (' + cleanName_(receiverName) + ')' };
  }
  return { type: null, counterparty: '' };
}

function matchesMyName_(name) {
  if (!name) return false;
  const lower = String(name).toLowerCase();
  return MY_NAME_KEYWORDS.some(function (kw) {
    return lower.indexOf(String(kw).toLowerCase()) !== -1;
  });
}

function cleanName_(name) {
  return String(name || '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * เช็กแท็บ Rules (คอลัมน์ A: counterparty | B: scope | C: category)
 */
function findRuleByCounterparty_(rulesSheet, counterparty) {
  const target = normalizeText_(counterparty);
  if (!target) return null;

  const values = rulesSheet.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    const ruleCp = normalizeText_(values[i][0]);
    const ruleScope = String(values[i][1] || '').trim().toUpperCase();
    const ruleCat = String(values[i][2] || '').trim();

    if (!ruleCp || !ruleScope || !ruleCat) continue;

    // ตรงกันแบบ exact หรือชื่ออีกฝั่งมีคีย์เวิร์ดใน Rules (กันชื่อสั้นเกินไป < 3 ตัวอักษร)
    if (ruleCp === target || (ruleCp.length >= 3 && target.indexOf(ruleCp) !== -1)) {
      return { scope: ruleScope, category: ruleCat };
    }
  }
  return null;
}

/**
 * บันทึกหรืออัปเดตกฎ counterparty -> scope | category ในแท็บ Rules
 */
function upsertRule_(rulesSheet, counterparty, scope, category, timestampIso) {
  const target = normalizeText_(counterparty);
  if (!target) return;

  const values = rulesSheet.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    if (normalizeText_(values[i][0]) === target) {
      rulesSheet.getRange(i + 1, 2).setValue(scope);
      rulesSheet.getRange(i + 1, 3).setValue(category);
      rulesSheet.getRange(i + 1, 4).setValue(timestampIso);
      return;
    }
  }
  rulesSheet.appendRow([counterparty, scope, category, timestampIso]);
}

/**
 * เดาหมวดจากบันทึกช่วยจำ (memo) บนสลิป
 */
function inferFromMemo_(memo, txType) {
  const text = normalizeText_(memo);
  if (!text) return null;

  const candidates = MEMO_RULES[txType] || [];
  for (let i = 0; i < candidates.length; i++) {
    const rule = candidates[i];
    const hit = rule.keywords.some(function (kw) {
      return text.indexOf(normalizeText_(kw)) !== -1;
    });
    if (hit) {
      return { scope: rule.scope, category: rule.category };
    }
  }
  return null;
}

/**
 * เช็กสลิปซ้ำจากคอลัมน์ refNo (คอลัมน์ L = index 11)
 */
function isDuplicateRefNo_(txSheet, normalizedRef) {
  if (!normalizedRef) return false;
  const lastRow = txSheet.getLastRow();
  if (lastRow <= 1) return false;

  const refColValues = txSheet.getRange(2, 12, lastRow - 1, 1).getValues();
  for (let i = 0; i < refColValues.length; i++) {
    if (normalizeRefNo_(refColValues[i][0]) === normalizedRef) {
      return true;
    }
  }
  return false;
}

// ===================== GENERAL UTILITIES =====================

function findPresetByCode_(code) {
  const all = QUICK_REPLY_PRESETS.INCOME.concat(QUICK_REPLY_PRESETS.EXPENSE);
  for (let i = 0; i < all.length; i++) {
    if (all[i].code === code) return all[i];
  }
  return null;
}

function formatWalletLabel_(scope) {
  if (scope === 'CLOTHING') return '👕 ขายเสื้อผ้า (CLOTHING)';
  if (scope === 'PERSONAL') return '👤 ส่วนตัว (PERSONAL)';
  return scope || '-';
}

function formatMoney_(num) {
  return Number(num || 0).toLocaleString('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function normalizeRefNo_(ref) {
  return String(ref || '')
    .replace(/\s+/g, '')
    .trim()
    .toUpperCase();
}

function normalizeText_(str) {
  return String(str || '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function parseQueryString_(qs) {
  const out = {};
  String(qs || '')
    .split('&')
    .forEach(function (pair) {
      if (!pair) return;
      const parts = pair.split('=');
      const k = decodeURIComponent(parts[0] || '');
      const v = decodeURIComponent(parts.slice(1).join('=') || '');
      if (k) out[k] = v;
    });
  return out;
}

function jsonResponse_(obj, callback) {
  const json = JSON.stringify(obj);
  if (callback && /^[a-zA-Z0-9_]+$/.test(callback)) {
    return ContentService.createTextOutput(callback + '(' + json + ');').setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

// ===================== PERSONAL DATA STACK + DRIVE VIDEO BACKEND =====================

function ensureDataStackSheet_(ss) {
  let sheet = ss.getSheetByName(SHEET_NAMES.DATA_STACK);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAMES.DATA_STACK);
    sheet.appendRow([
      'id',
      'title',
      'category',
      'kind',
      'content',
      'tags',
      'linkUrl',
      'videoUrl',
      'driveFileId',
      'pinned',
      'createdAt',
      'updatedAt',
    ]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function getOrCreateVideoFolder_() {
  const folders = DriveApp.getFoldersByName(DATA_STACK_DRIVE_FOLDER);
  if (folders.hasNext()) return folders.next();
  return DriveApp.createFolder(DATA_STACK_DRIVE_FOLDER);
}

function uploadDataStackVideo_(base64Data, fileName, mimeType) {
  const cleanBase64 = String(base64Data || '').replace(/^data:[^;]+;base64,/, '');
  const bytes = Utilities.base64Decode(cleanBase64);
  const safeName = String(fileName || 'clip_' + Date.now() + '.mp4').replace(/[^\w.\-ก-๙ ]+/g, '_');
  const blob = Utilities.newBlob(bytes, mimeType || 'video/mp4', safeName);
  const folder = getOrCreateVideoFolder_();
  const file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  const fileId = file.getId();
  return {
    driveFileId: fileId,
    videoUrl: 'https://drive.google.com/file/d/' + fileId + '/preview',
    viewUrl: 'https://drive.google.com/file/d/' + fileId + '/view',
  };
}

function getDataStackList_() {
  const ss = getSpreadsheet_();
  const sheet = ensureDataStackSheet_(ss);
  const values = sheet.getDataRange().getValues();
  if (values.length <= 1) {
    return { ok: true, items: [] };
  }

  const headers = values[0];
  const items = [];
  for (let i = values.length - 1; i >= 1; i--) {
    const row = values[i];
    const obj = {};
    headers.forEach(function (h, idx) {
      obj[h] = row[idx];
    });
    if (!obj.id) continue;
    obj.tags = String(obj.tags || '')
      .split(',')
      .map(function (t) { return t.trim(); })
      .filter(Boolean);
    obj.pinned = obj.pinned === true || String(obj.pinned).toUpperCase() === 'TRUE';
    items.push(obj);
  }
  return { ok: true, items: items };
}

function handleWebDataStackPost_(body) {
  const ss = getSpreadsheet_();
  const sheet = ensureDataStackSheet_(ss);
  const action = String(body.action || 'save').toLowerCase();
  const nowIso = new Date().toISOString();

  if (action === 'delete') {
    const targetId = String(body.id || '').trim();
    if (!targetId) return { ok: false, error: 'Missing id' };
    const values = sheet.getDataRange().getValues();
    for (let i = 1; i < values.length; i++) {
      if (String(values[i][0]) === targetId) {
        const driveId = String(values[i][8] || '').trim();
        if (driveId) {
          try {
            DriveApp.getFileById(driveId).setTrashed(true);
          } catch (e) {
            // ignore if already deleted
          }
        }
        sheet.deleteRow(i + 1);
        return { ok: true, deletedId: targetId };
      }
    }
    return { ok: true, deletedId: targetId };
  }

  // Upsert (save / update)
  const item = body.item || {};
  const id = String(item.id || ('ds_' + Date.now())).trim();
  let videoUrl = String(item.videoUrl || '').trim();
  let linkUrl = String(item.linkUrl || '').trim();
  let driveFileId = String(item.driveFileId || '').trim();

  if (body.videoBase64) {
    const uploaded = uploadDataStackVideo_(body.videoBase64, body.videoFileName, body.videoMimeType);
    driveFileId = uploaded.driveFileId;
    videoUrl = uploaded.videoUrl;
    if (!linkUrl) linkUrl = uploaded.viewUrl;
  }

  const tagsStr = Array.isArray(item.tags) ? item.tags.join(', ') : String(item.tags || '');
  const rowData = [
    id,
    String(item.title || 'ไม่มีชื่อเรื่อง').trim(),
    String(item.category || 'งานวิจัย').trim(),
    String(item.kind || (videoUrl ? 'video' : 'note')).trim(),
    String(item.content || '').trim(),
    tagsStr,
    linkUrl,
    videoUrl,
    driveFileId,
    Boolean(item.pinned),
    String(item.createdAt || nowIso),
    nowIso,
  ];

  const values = sheet.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    if (String(values[i][0]) === id) {
      sheet.getRange(i + 1, 1, 1, rowData.length).setValues([rowData]);
      return {
        ok: true,
        item: {
          id: id,
          title: rowData[1],
          category: rowData[2],
          kind: rowData[3],
          content: rowData[4],
          tags: tagsStr ? tagsStr.split(',').map(function (t) { return t.trim(); }).filter(Boolean) : [],
          linkUrl: linkUrl,
          videoUrl: videoUrl,
          driveFileId: driveFileId,
          pinned: Boolean(item.pinned),
          createdAt: rowData[10],
          updatedAt: rowData[11],
        },
      };
    }
  }

  sheet.appendRow(rowData);
  return {
    ok: true,
    item: {
      id: id,
      title: rowData[1],
      category: rowData[2],
      kind: rowData[3],
      content: rowData[4],
      tags: tagsStr ? tagsStr.split(',').map(function (t) { return t.trim(); }).filter(Boolean) : [],
      linkUrl: linkUrl,
      videoUrl: videoUrl,
      driveFileId: driveFileId,
      pinned: Boolean(item.pinned),
      createdAt: rowData[10],
      updatedAt: rowData[11],
    },
  };
}

