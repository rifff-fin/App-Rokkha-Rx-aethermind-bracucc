import { ShieldCheck, Stethoscope, Pill, FileCheck2 } from 'lucide-react'
import closing from '../data/closing.json'

const labels: Record<string, string> = { cash: 'ক্যাশ', bkash: 'bKash', nagad: 'Nagad', baki: 'বাকি' }

export default function Closing() {
  const t = closing.totals as Record<string, number>
  const sum = Object.values(t).reduce((a, b) => a + b, 0)
  const a = closing.antibiotics
  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-ink p-5 text-white">
        <div className="bn text-sm text-emerald-100/80">আজকের বিক্রি · {closing.date}</div>
        <div className="mt-1 text-3xl font-extrabold">৳{sum.toLocaleString('en-IN')}</div>
        <div className="bn text-sm text-emerald-100/80">{closing.sales}টি বিল</div>
        <div className="mt-4 grid grid-cols-4 gap-2">
          {Object.entries(t).map(([k, v]) => (
            <div key={k} className="rounded-xl bg-white/10 p-2 text-center">
              <div className="bn text-[11px] text-emerald-100/80">{labels[k]}</div>
              <div className="text-sm font-bold">৳{v.toLocaleString('en-IN')}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-white p-4 ring-1 ring-black/5">
        <div className="bn font-semibold text-ink">আজকের অ্যান্টিবায়োটিক রিপোর্ট</div>
        <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
          <Stat icon={<Pill size={16} />} v={a.total} l="মোট অ্যান্টিবায়োটিক বিক্রি" />
          <Stat icon={<ShieldCheck size={16} />} v={a.withRx} l="প্রেসক্রিপশনসহ" />
          <Stat icon={<Stethoscope size={16} />} v={a.referred} l="ডাক্তারের কাছে পাঠানো" />
          <Stat icon={<FileCheck2 size={16} />} v={a.fullCourse} l="পুরো কোর্স দেওয়া" />
        </div>
        <p className="bn mt-3 text-xs text-slate-500">এই রিপোর্ট আপনার দোকানেই থাকে। Model Medicine Shop রেকর্ডের জন্য PDF ডাউনলোড করা যাবে।</p>
      </div>

      <div className="rounded-2xl bg-white p-4 ring-1 ring-black/5">
        <div className="bn font-semibold text-ink">বাকি খাতা</div>
        <ul className="mt-2 divide-y divide-black/5">
          {closing.baki.map(b => (
            <li key={b.name} className="flex items-center justify-between py-2.5">
              <div><div className="bn font-medium">{b.name}</div><div className="text-xs text-slate-500">since {b.since}</div></div>
              <div className="font-semibold text-amber">৳{b.amount}</div>
            </li>
          ))}
        </ul>
      </div>

      <div className="bn rounded-xl bg-brand-50 p-3 text-xs text-brand">✓ অফলাইনে সেভ হয়েছে · ইন্টারনেট পেলে শুধু নাম-ছাড়া এলাকাভিত্তিক মোট হিসাব সিঙ্ক হবে।</div>
    </div>
  )
}

function Stat({ icon, v, l }: { icon: React.ReactNode; v: number; l: string }) {
  return (
    <div className="rounded-xl bg-paper p-3 ring-1 ring-black/5">
      <div className="flex items-center gap-1.5 text-brand">{icon}<span className="text-xl font-extrabold text-ink">{v}</span></div>
      <div className="bn mt-0.5 text-xs text-slate-600">{l}</div>
    </div>
  )
}
