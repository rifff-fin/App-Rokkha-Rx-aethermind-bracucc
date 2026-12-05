import { useState } from 'react'
import { AlertTriangle, CalendarX, PackagePlus, FileSpreadsheet, Camera } from 'lucide-react'
import medicinesData from '../data/medicines.json'
import stockData from '../data/stock.json'
import type { Medicine, StockItem } from '../types'

const medicines = medicinesData as Medicine[]
const stock = stockData as StockItem[]
const TODAY = new Date('2026-12-05')

function daysLeft(d: string) { return Math.round((new Date(d).getTime() - TODAY.getTime()) / 86400000) }

export default function Stock() {
  const [tab, setTab] = useState<'all' | 'expiry' | 'low'>('all')
  const rows = stock.map(s => ({ ...s, med: medicines.find(m => m.id === s.medicineId)!, left: daysLeft(s.expiry) }))
  const expiring = rows.filter(r => r.left <= 45).sort((a, b) => a.left - b.left)
  const low = rows.filter(r => r.qty <= r.reorderAt)
  const shown = tab === 'expiry' ? expiring : tab === 'low' ? low : rows
  const atRisk = expiring.reduce((s, r) => s + r.qty * r.med.price, 0)

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-red-50 p-4 ring-1 ring-red-100">
          <CalendarX className="text-red-600" size={20} />
          <div className="mt-2 text-2xl font-extrabold text-red-700">{expiring.length}</div>
          <div className="bn text-xs text-red-800">৪৫ দিনে মেয়াদ শেষ · ৳{atRisk.toFixed(0)} ঝুঁকিতে</div>
        </div>
        <div className="rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-100">
          <AlertTriangle className="text-amber" size={20} />
          <div className="mt-2 text-2xl font-extrabold text-amber">{low.length}</div>
          <div className="bn text-xs text-amber-900">কম স্টক · অর্ডার দিতে হবে</div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1">
        {([['all', 'সব'], ['expiry', 'মেয়াদ'], ['low', 'কম স্টক']] as const).map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={`bn rounded-lg py-2 text-sm font-semibold ${tab === k ? 'bg-white shadow text-ink' : 'text-slate-500'}`}>{l}</button>
        ))}
      </div>

      <ul className="space-y-2">
        {shown.map(r => (
          <li key={r.batch} className="flex items-center justify-between rounded-2xl bg-white p-3.5 ring-1 ring-black/5">
            <div>
              <div className="font-semibold text-ink">{r.med.brand} <span className="text-sm font-normal text-slate-500">{r.med.strength}</span></div>
              <div className="text-xs text-slate-500">Batch {r.batch} · Exp {r.expiry}</div>
              <div className="mt-1 flex gap-1.5">
                {r.left <= 45 && <span className="bn rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-700">{r.left} দিনে মেয়াদ শেষ, আগে বিক্রি করুন</span>}
                {r.qty <= r.reorderAt && <span className="bn rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber">কম স্টক</span>}
              </div>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold">{r.qty}</div>
              <div className="text-[10px] text-slate-400">units</div>
            </div>
          </li>
        ))}
      </ul>

      <div className="rounded-2xl bg-white p-4 ring-1 ring-black/5">
        <div className="bn font-semibold text-ink">স্মার্ট রিঅর্ডার তালিকা</div>
        <p className="bn text-xs text-slate-500">গত ৪ সপ্তাহের বিক্রি আর মৌসুম (শীতে কাশি, বর্ষায় ডায়রিয়া) দেখে। ডেমো হিসাব।</p>
        <ul className="mt-2 space-y-1 text-sm">
          {low.map(r => <li key={r.batch} className="flex justify-between"><span>{r.med.brand} {r.med.strength}</span><span className="font-semibold">+{r.reorderAt * 3}</span></li>)}
        </ul>
        <button className="bn mt-3 w-full rounded-xl bg-ink py-2.5 text-sm font-semibold text-white">ডিস্ট্রিবিউটরকে পাঠান (demo)</button>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center text-xs">
        <button className="bn flex flex-col items-center gap-1 rounded-xl bg-white p-3 ring-1 ring-black/5"><PackagePlus size={18} className="text-brand" />নতুন স্টক</button>
        <button className="bn flex flex-col items-center gap-1 rounded-xl bg-white p-3 ring-1 ring-black/5"><Camera size={18} className="text-brand" />চালান স্ক্যান</button>
        <button className="flex flex-col items-center gap-1 rounded-xl bg-white p-3 ring-1 ring-black/5"><FileSpreadsheet size={18} className="text-brand" />Excel import</button>
      </div>
    </div>
  )
}
