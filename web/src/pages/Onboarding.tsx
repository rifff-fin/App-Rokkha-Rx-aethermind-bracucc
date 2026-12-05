import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Logo } from '../components/Logo'
import DemoBadge from '../components/DemoBadge'

export default function Onboarding() {
  const [lang, setLang] = useState<'bn' | 'en'>('bn')
  const nav = useNavigate()
  return (
    <div className="min-h-full bg-[#e7ece9] sm:py-6">
      <div className="mx-auto flex min-h-screen max-w-[430px] flex-col bg-paper px-6 py-8 sm:min-h-[860px] sm:rounded-[28px] shadow-xl">
        <Link to="/"><Logo /></Link>
        <div className="mt-2"><DemoBadge /></div>
        <h1 className="bn mt-8 text-3xl font-bold leading-snug text-ink">
          {lang === 'bn' ? 'আপনার দোকানের নিরাপদ সহকারী' : 'Your shop’s safe assistant'}
        </h1>
        <p className="bn mt-2 text-slate-600">
          {lang === 'bn' ? 'বিল, স্টক, মেয়াদের হিসাব। আর প্রতিটি অ্যান্টিবায়োটিক বিক্রির আগে ৪টা প্রশ্ন।' : 'Billing, stock and expiry. And four questions before every antibiotic sale.'}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-2">
          {(['bn', 'en'] as const).map(l => (
            <button key={l} onClick={() => setLang(l)}
              className={`rounded-xl py-3 font-semibold ring-1 ${lang === l ? 'bg-brand text-white ring-brand' : 'bg-white text-ink ring-black/10'}`}>
              {l === 'bn' ? 'বাংলা' : 'English'}
            </button>
          ))}
        </div>

        <form className="mt-6 space-y-4" onSubmit={e => { e.preventDefault(); nav('/app') }}>
          <label className="block">
            <span className="bn text-sm font-medium text-slate-700">দোকানের নাম · Shop name</span>
            <input defaultValue="মা ফার্মেসি" className="bn mt-1 w-full rounded-xl border border-black/10 bg-white px-4 py-3 outline-none focus:ring-2 focus:ring-brand" />
          </label>
          <label className="block">
            <span className="bn text-sm font-medium text-slate-700">এলাকা · Area</span>
            <select defaultValue="Merul Badda" className="mt-1 w-full rounded-xl border border-black/10 bg-white px-4 py-3">
              {['Merul Badda', 'Rampura', 'Aftabnagar', 'Banasree', 'Khilgaon'].map(a => <option key={a}>{a}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="bn text-sm font-medium text-slate-700">ড্রাগ লাইসেন্স নম্বর · Drug licence no. (optional)</span>
            <input placeholder="DL-XXXX" className="mt-1 w-full rounded-xl border border-black/10 bg-white px-4 py-3" />
          </label>
          <div className="rounded-xl bg-brand-50 p-3 text-xs text-brand bn">
            আপনার দোকান বা কাস্টমারের নাম কখনো বাইরে যায় না। শুধু এলাকাভিত্তিক মোট হিসাব (নাম ছাড়া) শেয়ার হয়।
          </div>
          <button className="bn w-full rounded-xl bg-ink py-3.5 font-semibold text-white">শুরু করুন · Start</button>
        </form>
      </div>
    </div>
  )
}
