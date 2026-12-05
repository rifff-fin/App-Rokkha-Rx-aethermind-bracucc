import { Link } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, Lock, TrendingUp, TrendingDown } from 'lucide-react'
import radar from '../data/radar.json'
import { Logo } from '../components/Logo'
import DemoBadge from '../components/DemoBadge'

type Area = { name: string; shops: number; noRx: number | null; watch: number | null; trend: number[] }
const areas = radar.areas as Area[]
const k = radar.kpis
const MIN_SHOPS = 5 // k-anonymity: an area is shown only with 5+ shops

function color(v: number) {
  if (v >= 0.65) return 'bg-red-600 text-white'
  if (v >= 0.55) return 'bg-orange-400 text-white'
  if (v >= 0.45) return 'bg-amber-200 text-amber-950'
  return 'bg-emerald-200 text-emerald-950'
}

function Spark({ data }: { data: number[] }) {
  if (data.length < 2) return null
  const min = Math.min(...data) - 2, max = Math.max(...data) + 2
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * 100},${30 - ((v - min) / (max - min)) * 30}`).join(' ')
  return <svg viewBox="0 0 100 30" className="h-7 w-24"><polyline points={pts} fill="none" stroke="currentColor" strokeWidth="2.5" /></svg>
}

const pct = (v: number) => `${Math.round(v * 100)}%`

export default function Radar() {
  return (
    <div className="min-h-full bg-paper">
      <header className="border-b border-black/5 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <div className="flex items-center gap-4">
            <Link to="/" className="text-slate-500"><ArrowLeft size={18} /></Link>
            <Logo />
            <span className="hidden rounded-md bg-ink px-2 py-0.5 text-xs font-semibold text-white sm:inline">AMU Radar</span>
          </div>
          <DemoBadge text="Simulated data · not real measurements" />
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-5 py-6">
        <div>
          <h1 className="text-2xl font-bold text-ink">Antibiotic sales at the counter, {radar.city}</h1>
          <p className="text-sm text-slate-500">For DGDA, public-health programs and partners · anonymous area totals only · updated {radar.updated}</p>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-6">
          {[
            ['Shops reporting', k.shops.toString()],
            ['Antibiotic sales (30 d)', k.antibioticSales.toLocaleString('en-IN')],
            ['Sold without Rx', pct(k.noRxShare)],
            ['WHO Access share', pct(k.accessShare)],
            ['Referrals followed', pct(k.referralsFollowed)],
            ['Full course sold', pct(k.fullCourse)],
          ].map(([l, v]) => (
            <div key={l} className="rounded-2xl bg-white p-4 ring-1 ring-black/5">
              <div className="text-xs text-slate-500">{l}</div>
              <div className="mt-1 text-2xl font-extrabold text-ink">{v}</div>
            </div>
          ))}
        </div>
        <p className="-mt-3 text-xs text-slate-500">Target from the UN 2024 AMR declaration: at least 70% of antibiotics used should come from the WHO Access group by 2030 (SDG 3.d).</p>

        <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <section className="rounded-2xl bg-white p-5 ring-1 ring-black/5">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-ink">Antibiotics sold without prescription, by area</h2>
              <div className="flex items-center gap-1 text-[11px] text-slate-500">
                <span className="h-3 w-3 rounded bg-emerald-200" /> &lt;45%
                <span className="ml-2 h-3 w-3 rounded bg-amber-200" /> 45–55
                <span className="ml-2 h-3 w-3 rounded bg-orange-400" /> 55–65
                <span className="ml-2 h-3 w-3 rounded bg-red-600" /> 65%+
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {areas.map(a => a.shops < MIN_SHOPS || a.noRx === null ? (
                <div key={a.name} className="rounded-xl bg-slate-100 p-4 text-slate-500">
                  <div className="font-semibold">{a.name}</div>
                  <div className="mt-2 flex items-center gap-1 text-xs"><Lock size={12} /> Hidden: only {a.shops} shops (min {MIN_SHOPS})</div>
                </div>
              ) : (
                <div key={a.name} className={`rounded-xl p-4 ${color(a.noRx)}`}>
                  <div className="font-semibold">{a.name}</div>
                  <div className="mt-1 text-3xl font-extrabold">{pct(a.noRx)}</div>
                  <div className="flex items-end justify-between text-xs opacity-90">
                    <span>{a.shops} shops · Watch {pct(a.watch!)}</span>
                    <Spark data={a.trend} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <div className="rounded-2xl bg-white p-5 ring-1 ring-black/5">
              <h2 className="flex items-center gap-2 font-semibold text-ink"><AlertTriangle size={18} className="text-red-600" /> Early-warning alerts</h2>
              <ul className="mt-3 space-y-2">
                {radar.alerts.map(al => (
                  <li key={al.text} className={`rounded-xl p-3 text-sm ring-1 ${al.level === 'high' ? 'bg-red-50 ring-red-100' : al.level === 'medium' ? 'bg-amber-50 ring-amber-100' : 'bg-emerald-50 ring-emerald-100'}`}>
                    <div className="flex items-center gap-1.5 font-semibold">
                      {al.level === 'low' ? <TrendingDown size={14} /> : <TrendingUp size={14} />} {al.area}
                    </div>
                    <div className="mt-0.5 text-slate-700">{al.text}</div>
                    <div className="mt-0.5 text-xs text-slate-500">{al.since}</div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl bg-brand-50 p-4 text-sm text-brand ring-1 ring-brand-100">
              <b>Privacy by design.</b> No shop or customer is ever shown. Areas need at least {MIN_SHOPS} shops before they appear. Designed in line with Bangladesh's Personal Data Protection Ordinance 2025.
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
