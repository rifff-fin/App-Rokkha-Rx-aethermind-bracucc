import { Link } from 'react-router-dom'
import { ArrowRight, MapPinned, Smartphone, Lock, Store } from 'lucide-react'
import { Logo } from '../components/Logo'
import DemoBadge from '../components/DemoBadge'
import medicinesData from '../data/medicines.json'
import stockData from '../data/stock.json'
import closing from '../data/closing.json'
import type { Medicine, StockItem } from '../types'

const medicines = medicinesData as Medicine[]
const stock = stockData as StockItem[]
const TODAY = new Date('2026-12-05')
const team = ['Abdullah Al Rifat', 'Farhanul Haque Mridul', 'Ariful Islam Naeem', 'Radwan Islam']
const REPO = 'https://github.com/rifff-fin/App-Rokkha-Rx-aethermind-bracucc'

const tk = (n: number) => '৳' + Math.round(n).toLocaleString('en-IN')

// Same demo numbers the shop app shows, so the landing page and the app agree.
const expiring = stock
  .map(s => ({ ...s, med: medicines.find(m => m.id === s.medicineId)!, left: Math.round((new Date(s.expiry).getTime() - TODAY.getTime()) / 86400000) }))
  .filter(r => r.left <= 45)
  .sort((a, b) => a.left - b.left)
const atRisk = expiring.reduce((s, r) => s + r.qty * r.med.price, 0)
const bakiTotal = closing.baki.reduce((s, b) => s + b.amount, 0)
const daySales = Object.values(closing.totals).reduce((a, b) => a + b, 0)

export default function Landing() {
  return (
    <div className="min-h-full bg-paper">
      {/* Hero: the counter moment */}
      <section className="bg-ink text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <Logo light />
          <nav className="flex items-center gap-4 text-sm">
            <Link to="/radar" className="hidden text-emerald-100/80 hover:text-white sm:inline">AMU Radar</Link>
            <Link to="/start" className="rounded-lg bg-white/10 px-3 py-1.5 font-semibold ring-1 ring-white/20 hover:bg-white/15">Shop app</Link>
          </nav>
        </div>
        <div className="mx-auto grid max-w-6xl gap-12 px-5 pb-16 pt-6 md:grid-cols-[1.2fr_1fr] md:items-center">
          <div>
            <DemoBadge text="Round 1 mockup · demo data" />
            <p className="bn mt-6 text-5xl font-bold leading-tight md:text-6xl">“ভাই, Cef-3 দাও।”</p>
            <p className="mt-2 text-sm text-emerald-100/70">"Give me Cef-3, brother." No prescription, no doctor. A sentence heard at medicine shops all over Bangladesh.</p>
            <h1 className="mt-7 max-w-xl text-2xl font-semibold leading-snug md:text-[28px]">
              Rokkha Rx is a billing app for medicine shops that asks four questions before an antibiotic is sold without a prescription.
            </h1>
            <p className="mt-3 max-w-xl text-emerald-50/80">
              The shop gets faster billing, expiry alerts and a clean daily closing. The customer gets the right advice, and a full course instead of three tablets.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/start" className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 font-semibold text-ink hover:bg-amber-300">
                <Smartphone size={18} /> Try the shop app <ArrowRight size={16} />
              </Link>
              <Link to="/radar" className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-5 py-3 font-semibold text-white ring-1 ring-white/20 hover:bg-white/15">
                <MapPinned size={18} /> AMU Radar
              </Link>
            </div>
          </div>
          <GuardPreview />
        </div>
      </section>

      {/* The 30 seconds at the counter */}
      <section className="mx-auto max-w-6xl px-5 py-14">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand">At the counter</p>
        <h2 className="mt-1 text-2xl font-bold text-ink md:text-3xl">What happens in those 30 seconds</h2>
        <ol className="mt-8 grid gap-5 md:grid-cols-4">
          <Step n="1" title="The seller types or says the name" note={'"cef 3", "সেফ থ্রি" and "cefixime" all find the same medicine on the DGDA list.'}>
            <div className="rounded-xl bg-white p-3 ring-1 ring-black/5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-ink">Cef-3 <span className="font-normal text-slate-500">200 mg</span></span>
                <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-700">ANTIBIOTIC</span>
              </div>
              <div className="text-xs text-slate-500">Cefixime · Square · ৳35</div>
            </div>
          </Step>
          <Step n="2" title="No prescription? Four questions" note="Age, days of fever, only a cold or cough, pregnancy. Ten seconds, one tap each.">
            <div className="bn flex flex-wrap gap-1.5 rounded-xl bg-white p-3 text-xs ring-1 ring-black/5">
              {['৫–৬০ বছর', '১–২ দিন জ্বর', 'শুধু সর্দি নয়', 'গর্ভবতী নয়'].map(c => <span key={c} className="rounded-full bg-brand px-2.5 py-1 text-white">{c}</span>)}
            </div>
          </Step>
          <Step n="3" title="One clear answer" note="Danger signs always mean a doctor. The rules come from WHO and national treatment guidelines.">
            <ul className="space-y-1.5 text-xs">
              <Outcome dot="bg-red-500" t="Refer to a doctor" d="child under 5, pregnant, fever over 3 days" />
              <Outcome dot="bg-emerald-500" t="Likely viral" d="only cold or cough: Napa and rest" />
              <Outcome dot="bg-amber-500" t="Needs a course" d="if given, give all of it" />
            </ul>
          </Step>
          <Step n="4" title="The full course, not three tablets" note="A card the customer can follow, also sent by SMS.">
            <div className="rounded-xl border-2 border-dashed border-amber/40 bg-amber-50/60 p-3">
              <div className="bn text-sm font-semibold text-ink">সকাল ও রাতে ১টি, ৭ দিন = ১৪টি</div>
              <div className="mt-2 grid grid-cols-7 gap-1">
                {Array.from({ length: 14 }, (_, i) => <span key={i} className="mx-auto h-3.5 w-3.5 rounded-full border-2 border-amber-500 bg-white" />)}
              </div>
            </div>
          </Step>
        </ol>
        <p className="mt-6 max-w-3xl text-sm text-slate-600">
          The seller always makes the final call. The app never blocks a sale. It writes down what happened, so the shop ends the day with a clean antibiotic register.
        </p>

        {/* What we heard on our shop visits */}
        <div className="mt-10 rounded-2xl bg-white p-6 ring-1 ring-black/5">
          <p className="text-xs font-semibold uppercase tracking-wide text-amber">Our shop visits · Rampura and Badda · December 2026</p>
          <h3 className="mt-1 text-xl font-bold text-ink">What sellers and owners told us</h3>
          <ul className="mt-4 grid gap-x-8 gap-y-3 text-sm text-slate-700 md:grid-cols-2">
            <li><b className="text-ink">Very few customers bring a prescription.</b> Most ask by name and buy a few tablets, not the full course.</li>
            <li><b className="text-ink">Some shops already refuse to sell 1 or 2 antibiotic tablets.</b> The customer has to take the full course. So the rule can work at a real counter.</li>
            <li><b className="text-ink">Chain shops have their own POS software,</b> but none of it guides the seller at the moment of an antibiotic sale or takes voice input.</li>
            <li><b className="text-ink">Small shops see expiry loss as "normal in business"</b> and order stock by guesswork, so cash gets stuck. That is why we lead with smarter reordering.</li>
          </ul>
        </div>
      </section>

      {/* Why the owner keeps using it */}
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-5 py-14">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand">For the shop owner</p>
          <h2 className="mt-1 text-2xl font-bold text-ink md:text-3xl">Why a shop opens it every day</h2>
          <p className="mt-2 max-w-3xl text-slate-600">A safety tool alone gets uninstalled. So the safety check sits inside the work the shop already does, on paper, every evening.</p>
          <div className="mt-8 grid gap-4 md:grid-cols-4">
            <Card label="Expiry" headline={`${tk(atRisk)} at risk`} sub="of stock expires in the next 45 days">
              {expiring.slice(0, 2).map(r => (
                <div key={r.batch} className="flex justify-between text-xs"><span>{r.med.brand} {r.med.strength}</span><span className="text-red-700">{r.left} days</span></div>
              ))}
            </Card>
            <Card label="Baki khata" headline={tk(bakiTotal)} sub={`owed by ${closing.baki.length} regular customers`}>
              {closing.baki.slice(0, 2).map(b => (
                <div key={b.name} className="flex justify-between text-xs"><span className="bn">{b.name}</span><span>{tk(b.amount)}</span></div>
              ))}
            </Card>
            <Card label="Daily closing" headline={tk(daySales)} sub={`${closing.sales} bills today`}>
              <div className="flex justify-between text-xs"><span>Cash</span><span>{tk(closing.totals.cash)}</span></div>
              <div className="flex justify-between text-xs"><span>bKash + Nagad</span><span>{tk(closing.totals.bkash + closing.totals.nagad)}</span></div>
            </Card>
            <Card label="Antibiotic register" headline={`${closing.antibiotics.total} sold today`} sub="ready for a Model Medicine Shop inspection">
              <div className="flex justify-between text-xs"><span>With prescription</span><span>{closing.antibiotics.withRx}</span></div>
              <div className="flex justify-between text-xs"><span>Sent to a doctor</span><span>{closing.antibiotics.referred}</span></div>
            </Card>
          </div>
          <p className="mt-4 text-xs text-slate-400">Numbers above are demo data from the mockup shop "মা ফার্মেসি", Merul Badda.</p>
        </div>
      </section>

      {/* Privacy: what leaves the shop */}
      <section className="mx-auto max-w-6xl px-5 py-14">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand">Data</p>
        <h2 className="mt-1 text-2xl font-bold text-ink md:text-3xl">What leaves the shop, and what never does</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl bg-white p-5 ring-1 ring-black/5">
            <div className="flex items-center gap-2 font-semibold text-ink"><Store size={18} className="text-brand" /> Stays on the shop's phone</div>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600">
              <li>Customer names and phone numbers</li>
              <li>Every bill, the baki khata and the shop's own sales</li>
              <li>Prescription photos</li>
            </ul>
          </div>
          <div className="rounded-2xl bg-white p-5 ring-1 ring-black/5">
            <div className="flex items-center gap-2 font-semibold text-ink"><Lock size={18} className="text-brand" /> Leaves, without names</div>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600">
              <li>Weekly area totals: antibiotics sold, share without a prescription, WHO Access and Watch share</li>
              <li>An area appears only when 5 or more shops report, so no shop can be singled out</li>
            </ul>
            <Link to="/radar" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand">See the AMU Radar <ArrowRight size={14} /></Link>
          </div>
        </div>
      </section>

      {/* Evidence */}
      <section className="border-t border-black/5 bg-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-5 py-10 md:grid-cols-4">
          <Fact v="~3×" t="Bangladesh's antibiotic use compared with the median of 26 reporting countries" s="WHO, 2022 data" />
          <Fact v="64%" t="of antibiotics in 246 Dhaka pharmacies were sold with no doctor involved" s="PMC12744235" />
          <Fact v="7.6%" t="of those pharmacies had a registered pharmacist at the counter" s="PMC12744235" />
          <Fact v="173k" t="licensed medicine shops in Bangladesh; 51,439 are Model Medicine Shops" s="DGDA figures" />
        </div>
      </section>

      <footer className="mx-auto max-w-6xl px-5 py-8 text-xs leading-relaxed text-slate-500">
        <div>Rokkha Rx · Team AM26-0549, BRAC University · {team.join(', ')}</div>
        <div>Aethermind 2026, Round 1. This is a static frontend mockup: every number in it is demo or simulated data. MIT licensed · <a href={REPO} className="underline">source on GitHub</a></div>
      </footer>
    </div>
  )
}

function GuardPreview() {
  const qs: [string, string[], number][] = [
    ['রোগীর বয়স?', ['৫ বছরের কম', '৫–৬০', '৬০+'], 1],
    ['জ্বর কত দিন?', ['জ্বর নেই', '১–২ দিন', '৩ দিনের বেশি'], 1],
    ['শুধু সর্দি-কাশি?', ['হ্যাঁ', 'না'], 1],
    ['গর্ভবতী?', ['হ্যাঁ', 'না', 'প্রযোজ্য নয়'], 1],
  ]
  return (
    <div className="mx-auto w-full max-w-[340px] rounded-[30px] bg-white p-4 text-ink shadow-2xl ring-8 ring-white/10" aria-label="Preview of the Dispense Guard screen">
      <div className="text-[11px] font-bold uppercase tracking-wide text-red-700">Dispense Guard</div>
      <div className="font-semibold">Cef-3 200 mg · Cefixime</div>
      <div className="text-[11px] text-slate-500">WHO AWaRe: Watch · <span className="bn">প্রেসক্রিপশন নেই</span></div>
      <div className="mt-3 space-y-2.5">
        {qs.map(([q, opts, pick]) => (
          <div key={q}>
            <div className="bn text-sm font-medium">{q}</div>
            <div className="mt-1 flex flex-wrap gap-1">
              {opts.map((o, i) => (
                <span key={o} className={`bn rounded-full px-2.5 py-0.5 text-xs ring-1 ${i === pick ? 'bg-brand text-white ring-brand' : 'ring-black/10'}`}>{o}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="bn mt-4 rounded-xl bg-amber-50 p-3 text-sm ring-1 ring-amber-200">
        <div className="flex items-center gap-2 font-bold"><span className="h-2.5 w-2.5 rounded-full bg-amber-500" />দিলে পুরো কোর্স দিন।</div>
        <div className="mt-0.5 text-amber-950">সকাল ও রাতে ১টি করে, ৭ দিন = <b>১৪টি</b></div>
      </div>
    </div>
  )
}

function Step({ n, title, note, children }: { n: string; title: string; note: string; children: React.ReactNode }) {
  return (
    <li className="flex flex-col">
      <div className="flex items-center gap-2">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-ink text-sm font-bold text-white">{n}</span>
        <h3 className="font-semibold leading-tight text-ink">{title}</h3>
      </div>
      <div className="mt-3">{children}</div>
      <p className="mt-2 text-sm text-slate-600">{note}</p>
    </li>
  )
}

function Outcome({ dot, t, d }: { dot: string; t: string; d: string }) {
  return (
    <li className="flex items-start gap-2 rounded-lg bg-white p-2 ring-1 ring-black/5">
      <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${dot}`} />
      <span><b className="text-ink">{t}</b><br /><span className="text-slate-500">{d}</span></span>
    </li>
  )
}

function Card({ label, headline, sub, children }: { label: string; headline: string; sub: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-paper p-4 ring-1 ring-black/5">
      <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-1 text-2xl font-extrabold text-ink">{headline}</div>
      <div className="text-xs text-slate-500">{sub}</div>
      <div className="mt-3 space-y-1 border-t border-black/5 pt-2 text-slate-700">{children}</div>
    </div>
  )
}

function Fact({ v, t, s }: { v: string; t: string; s: string }) {
  return (
    <div>
      <div className="text-3xl font-extrabold text-brand">{v}</div>
      <div className="mt-1 text-sm text-slate-600">{t}</div>
      <div className="mt-1 text-[11px] text-slate-400">{s}</div>
    </div>
  )
}
