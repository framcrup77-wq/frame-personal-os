// 24 Verified English-Thai Introductory Accounting Flashcards (4 per topic x 6 strict topics)

export const INITIAL_FLASHCARDS = [
  // Fundamentals (4)
  { id: 'fc_01', topic: 'fundamentals', term: 'Accounting Equation', thai: 'สมการบัญชี (สินทรัพย์ = หนี้สิน + ส่วนของเจ้าของ)', accountType: 'Core Formula', normalBalance: 'A = L + OE' },
  { id: 'fc_02', topic: 'fundamentals', term: 'Accrual Basis', thai: 'เกณฑ์คงค้าง — รับรู้รายได้/ค่าใช้จ่ายเมื่อเกิดรายการจริง', accountType: 'Basis', normalBalance: 'Earned / Incurred' },
  { id: 'fc_03', topic: 'fundamentals', term: 'Cash Basis', thai: 'เกณฑ์เงินสด — รับรู้เฉพาะเมื่อรับหรือจ่ายเงินสด', accountType: 'Basis', normalBalance: 'Cash Only' },
  { id: 'fc_04', topic: 'fundamentals', term: "Owner's Equity", thai: 'ส่วนของเจ้าของ (ทุน + กำไร − ถอนใช้ส่วนตัว)', accountType: 'Equity', normalBalance: 'Credit' },

  // Debit & Credit (4)
  { id: 'fc_05', topic: 'debit_credit', term: 'Normal Balance', thai: 'ยอดดุลปกติ — ฝั่ง (Dr/Cr) ที่ทำให้บัญชีนั้นเพิ่มขึ้น', accountType: 'Rule (DEALER)', normalBalance: 'DEA=Dr / LER=Cr' },
  { id: 'fc_06', topic: 'debit_credit', term: 'Accounts Receivable', thai: 'ลูกหนี้การค้า — สิทธิเรียกร้องเงินจากลูกค้าที่ขายเชื่อ', accountType: 'Asset', normalBalance: 'Debit' },
  { id: 'fc_07', topic: 'debit_credit', term: 'Accounts Payable', thai: 'เจ้าหนี้การค้า — หนี้สินจากการซื้อสินค้า/บริการเป็นเงินเชื่อ', accountType: 'Liability', normalBalance: 'Credit' },
  { id: 'fc_08', topic: 'debit_credit', term: 'Unadjusted Trial Balance', thai: 'งบทดลองก่อนปรับปรุง — พิสูจน์ความเท่ากันของยอดรวม Dr = Cr', accountType: 'Schedule', normalBalance: 'Total Dr = Cr' },

  // General Journal (4)
  { id: 'fc_09', topic: 'general_journal', term: 'Journalizing', thai: 'การบันทึกรายการค้าลงสมุดรายวันทั่วไปตามลำดับวันที่', accountType: 'Cycle Step 2', normalBalance: 'Dr = Cr' },
  { id: 'fc_10', topic: 'general_journal', term: 'Posting', thai: 'การผ่านรายการจากสมุดรายวันทั่วไปไปยังบัญชีแยกประเภท', accountType: 'Cycle Step 3', normalBalance: 'Journal → Ledger' },
  { id: 'fc_11', topic: 'general_journal', term: 'Compound Journal Entry', thai: 'รายการบันทึกในสมุดรายวันที่กระทบตั้งแต่ 3 บัญชีขึ้นไป', accountType: 'Journal Entry', normalBalance: 'Sum Dr = Sum Cr' },
  { id: 'fc_12', topic: 'general_journal', term: 'General Ledger', thai: 'สมุดบัญชีแยกประเภททั่วไป — แหล่งรวม T-Account ทุกบัญชี', accountType: 'Ledger Book', normalBalance: 'Ending Balances' },

  // Adjusting Entries (4)
  { id: 'fc_13', topic: 'adjusting_entries', term: 'Prepaid Expense', thai: 'ค่าใช้จ่ายจ่ายล่วงหน้า — จ่ายเงินก่อนทยอยรับรู้เป็นค่าใช้จ่าย', accountType: 'Asset', normalBalance: 'Debit' },
  { id: 'fc_14', topic: 'adjusting_entries', term: 'Unearned Revenue', thai: 'รายได้รับล่วงหน้า — รับเงินก่อนแต่ยังไม่ได้ส่งมอบบริการ', accountType: 'Liability', normalBalance: 'Credit' },
  { id: 'fc_15', topic: 'adjusting_entries', term: 'Accrued Expense', thai: 'ค่าใช้จ่ายค้างจ่าย — เกิดขึ้นในงวดนี้แล้วแต่ยังไม่จ่ายเงิน', accountType: 'Liability', normalBalance: 'Credit' },
  { id: 'fc_16', topic: 'adjusting_entries', term: 'Accumulated Depreciation', thai: 'ค่าเสื่อมราคาสะสม — ยอดหักลดมูลค่าสินทรัพย์ถาวรในงบดุล', accountType: 'Contra-Asset', normalBalance: 'Credit' },

  // Financial Statements (4)
  { id: 'fc_17', topic: 'financial_statements', term: 'Income Statement', thai: 'งบกำไรขาดทุน — สรุปรายได้และค่าใช้จ่ายในช่วงเวลาหนึ่ง', accountType: 'Period Report', normalBalance: 'Rev − Exp = NI' },
  { id: 'fc_18', topic: 'financial_statements', term: "Statement of Owner's Equity", thai: 'งบแสดงการเปลี่ยนแปลงส่วนของเจ้าของ', accountType: 'Period Report', normalBalance: 'Beg + NI − Draw' },
  { id: 'fc_19', topic: 'financial_statements', term: 'Balance Sheet', thai: 'งบแสดงฐานะการเงิน (งบดุล) ณ จุดเวลาใดเวลาหนึ่ง', accountType: 'Point-in-Time', normalBalance: 'A = L + OE' },
  { id: 'fc_20', topic: 'financial_statements', term: 'Book Value', thai: 'มูลค่าตามบัญชี = ราคาทุน (Cost) − ค่าเสื่อมราคาสะสม', accountType: 'Asset Valuation', normalBalance: 'Net Carrying Amt' },

  // Closing Entries (4)
  { id: 'fc_21', topic: 'closing_entries', term: 'Temporary Accounts', thai: 'บัญชีชั่วคราว (Rev, Exp, IS, Drawings) ปิดเป็นศูนย์สิ้นงวด', accountType: 'Nominal', normalBalance: 'Zero Post-Close' },
  { id: 'fc_22', topic: 'closing_entries', term: 'Permanent Accounts', thai: 'บัญชีถาวร (Assets, Liabilities, Capital) ยกยอดไปงวดหน้า', accountType: 'Real', normalBalance: 'Carried Forward' },
  { id: 'fc_23', topic: 'closing_entries', term: 'Income Summary', thai: 'บัญชีกำไรขาดทุน — บัญชีพักใช้สรุปยอดปิดรายได้และค่าใช้จ่าย', accountType: 'Temporary', normalBalance: 'Zero Post-Close' },
  { id: 'fc_24', topic: 'closing_entries', term: "Owner's Drawings", thai: 'เงินถอนใช้ส่วนตัว — ปิดตรงเข้า Capital ห้ามปิดผ่าน Income Summary', accountType: 'Contra-Equity', normalBalance: 'Debit' },
];
