export type TransactionType = 'income' | 'expense'

export interface Transaction {
  id: string
  user_id: string
  type: TransactionType
  amount: number
  category: string
  description: string | null
  date: string
  created_at: string
  updated_at: string
}

export interface TransactionFormData {
  type: TransactionType
  amount: number
  category: string
  description?: string
  date: string
}

export const INCOME_CATEGORIES = [
  'เงินเดือน',
  'โบนัส',
  'ค่าคอมมิชชัน',
  'รายได้เสริม',
  'ดอกเบี้ย',
  'เงินปันผล',
  'ของขวัญ',
  'อื่นๆ',
] as const

export const EXPENSE_CATEGORIES = [
  'อาหาร',
  'ที่พัก',
  'ค่าเดินทาง',
  'ช้อปปิ้ง',
  'สาธารณูปโภค',
  'บันเทิง',
  'สุขภาพ',
  'การศึกษา',
  'ประกัน',
  'ออมเงิน',
  'อื่นๆ',
] as const
