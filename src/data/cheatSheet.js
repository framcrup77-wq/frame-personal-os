// Fast-Reference Introductory Accounting Cheat Sheet (3 Tabs — Strict 6-Topic Scope)

export const CHEAT_SHEET_DATA = {
  accounts: [
    { category: 'Assets', thai: 'สินทรัพย์', normal: 'DEBIT', increase: 'Dr.', decrease: 'Cr.', examples: 'Cash, AR, Supplies, Prepaid Ins., Equipment' },
    { category: 'Liabilities', thai: 'หนี้สิน', normal: 'CREDIT', increase: 'Cr.', decrease: 'Dr.', examples: 'Accounts Payable, Salaries Payable, Unearned Rev.' },
    { category: "Owner's Equity", thai: 'ส่วนของเจ้าของ', normal: 'CREDIT', increase: 'Cr.', decrease: 'Dr.', examples: "Owner's Capital (Drawings = Contra-Equity: Normal Dr.)" },
    { category: 'Revenues', thai: 'รายได้', normal: 'CREDIT', increase: 'Cr.', decrease: 'Dr.', examples: 'Service Revenue, Consulting Fees Earned' },
    { category: 'Expenses', thai: 'ค่าใช้จ่าย', normal: 'DEBIT', increase: 'Dr.', decrease: 'Cr.', examples: 'Salaries Exp., Rent Exp., Supplies Exp., Depr. Exp.' },
  ],
  adjusting: [
    { type: 'Prepaid Expense', thai: 'ค่าใช้จ่ายจ่ายล่วงหน้า', dr: 'Expense (e.g. Insurance Exp.)', cr: 'Prepaid Asset (e.g. Prepaid Ins.)', rule: 'ปรับปรุงเฉพาะส่วนที่ใช้ไปในงวดนี้' },
    { type: 'Unearned Revenue', thai: 'รายได้รับล่วงหน้า', dr: 'Unearned Service Revenue', cr: 'Service Revenue', rule: 'ปรับปรุงเฉพาะส่วนที่ให้บริการเสร็จแล้ว' },
    { type: 'Accrued Expense', thai: 'ค่าใช้จ่ายค้างจ่าย', dr: 'Expense (e.g. Salaries Exp.)', cr: 'Payable (e.g. Salaries Payable)', rule: 'เกิดขึ้นแล้วแต่ยังไม่ถึงกำหนดจ่ายเงินสด' },
    { type: 'Accrued Revenue', thai: 'รายได้ค้างรับ', dr: 'Accounts Receivable', cr: 'Service Revenue', rule: 'ให้บริการเสร็จแล้วแต่ยังไม่ได้เรียกเก็บ/รับเงิน' },
    { type: 'Supplies Used', thai: 'วัสดุสำนักงานใช้ไป', dr: 'Supplies Expense', cr: 'Supplies', rule: 'Used = Unadjusted Balance − Ending Physical Count' },
    { type: 'Straight-Line Depr.', thai: 'ค่าเสื่อมราคาเส้นตรง', dr: 'Depreciation Expense', cr: 'Accumulated Depreciation', rule: '(Cost − Residual Value) ÷ Useful Life (ห้ามลด Asset ตรง)' },
  ],
  closing: [
    { step: '01 // R', label: 'Close Revenues → Income Summary', dr: 'Service Revenue', cr: 'Income Summary', note: 'ล้างรายได้ทุกบัญชีให้เป็น 0' },
    { step: '02 // E', label: 'Close Expenses → Income Summary', dr: 'Income Summary', cr: 'Each Expense Account', note: 'ล้างค่าใช้จ่ายทุกบัญชีให้เป็น 0' },
    { step: '03 // I', label: "Close Income Summary → Capital", dr: 'Income Summary (if Net Income)', cr: "Owner's Capital", note: 'หากขาดทุน (Net Loss) ให้สลับฝั่ง Dr. Capital / Cr. IS' },
    { step: '04 // D', label: "Close Drawings → Capital", dr: "Owner's Capital", cr: "Owner's Drawings", note: 'ปิดตรงเข้า Capital เสมอ ห้ามผ่าน Income Summary!' },
  ],
};
