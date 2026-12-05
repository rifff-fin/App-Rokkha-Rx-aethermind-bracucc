export type Medicine = {
  id: number
  brand: string
  generic: string
  strength: string
  form: string
  company: string
  price: number
  antibiotic: boolean
  otc?: boolean
  aware?: 'Access' | 'Watch' | 'Reserve'
  course?: { perDay: number; days: number }
  aliases: string[]
}

export type StockItem = {
  medicineId: number
  batch: string
  expiry: string
  qty: number
  reorderAt: number
}

export type BillLine = {
  medicine: Medicine
  qty: number
  rx?: boolean
  guard?: GuardOutcome
}

export type GuardOutcome = 'viral' | 'refer' | 'course' | 'withRx'
