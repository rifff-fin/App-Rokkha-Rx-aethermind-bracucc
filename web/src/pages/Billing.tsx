import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mic, Search, Plus, Minus, Trash2, ShieldAlert, ShieldCheck, Camera, X, CheckCircle2, MessageSquare } from 'lucide-react'
import medicinesData from '../data/medicines.json'
import type { Medicine, BillLine, GuardOutcome } from '../types'

const medicines = medicinesData as Medicine[]

// Round 1 mockup: simple text filter over the static demo list.
// The real fuzzy Drug Matcher (DGDA registry + alias table) is built after Dec 11.
function filterDemo(q: string) {
  const s = q.trim().toLowerCase()
  if (!s) return []
  return medicines.filter(m =>
    m.brand.toLowerCase().includes(s) || m.generic.toLowerCase().includes(s) || m.aliases.some(a => a.includes(s))
  ).slice(0, 5)
}

const questions = [
  { id: 'age', bn: 'রোগীর বয়স?', en: 'Patient age?', options: ['৫ বছরের কম', '৫–৬০', '৬০+'] },
  { id: 'days', bn: 'জ্বর কত দিন?', en: 'Fever for how many days?', options: ['জ্বর নেই', '১–২ দিন', '৩ দিনের বেশি'] },
  { id: 'cold', bn: 'শুধু সর্দি-কাশি / গলা ব্যথা?', en: 'Only cold, cough or sore throat?', options: ['হ্যাঁ', 'না'] },
  { id: 'preg', bn: 'গর্ভবতী?', en: 'Pregnant?', options: ['হ্যাঁ', 'না', 'প্রযোজ্য নয়'] },
] as const

type Answers = Partial<Record<(typeof questions)[number]['id'], string>>

// Scripted demo result so judges can see all three outcomes.
function demoOutcome(a: Answers): GuardOutcome {
  if (a.age === '৫ বছরের কম' || a.preg === 'হ্যাঁ' || a.days === '৩ দিনের বেশি') return 'refer'
  if (a.cold === 'হ্যাঁ') return 'viral'
  return 'course'
}

// Which answers led to the result, so the seller can see the reason.
function reasons(a: Answers): string[] {
  const danger: string[] = []
  if (a.age === '৫ বছরের কম') danger.push('৫ বছরের কম বয়সী শিশু')
  if (a.preg === 'হ্যাঁ') danger.push('গর্ভবতী')
  if (a.days === '৩ দিনের বেশি') danger.push('৩ দিনের বেশি জ্বর')
  if (danger.length) return danger
  if (a.cold === 'হ্যাঁ') return ['শুধু সর্দি-কাশি বা গলা ব্যথা', a.days === 'জ্বর নেই' ? 'জ্বর নেই' : 'জ্বর ৩ দিনের কম']
  return ['কোনো বিপদ চিহ্ন নেই', 'শুধু সর্দি-কাশি নয়']
}

const bnDigits = '০১২৩৪৫৬৭৮৯'
const bn = (n: number) => String(n).replace(/\d/g, d => bnDigits[+d])
const doseTimes: Record<number, string[]> = { 1: ['রাত'], 2: ['সকাল', 'রাত'], 3: ['সকাল', 'দুপুর', 'রাত'] }
const doseText: Record<number, string> = { 1: 'দিনে ১টি', 2: 'সকাল ও রাতে ১টি করে', 3: 'সকাল, দুপুর ও রাতে ১টি করে' }

const outcomeUi: Record<Exclude<GuardOutcome, 'withRx'>, { tone: string; dot: string; title: string; body: string }> = {
  viral: { tone: 'bg-emerald-50 ring-emerald-200 text-emerald-950', dot: 'bg-emerald-500', title: 'সম্ভবত ভাইরাস জ্বর। অ্যান্টিবায়োটিক দরকার নেই।', body: 'Napa, বিশ্রাম আর বেশি পানি। ৩ দিনে না কমলে ডাক্তার দেখাতে বলুন।' },
  refer: { tone: 'bg-red-50 ring-red-200 text-red-950', dot: 'bg-red-500', title: 'বিপদ চিহ্ন আছে। ডাক্তার দেখাতে বলুন।', body: 'নিজে থেকে অ্যান্টিবায়োটিক দেবেন না। আজই ডাক্তার বা কাছের হাসপাতালে পাঠান।' },
  course: { tone: 'bg-amber-50 ring-amber-200 text-amber-950', dot: 'bg-amber-500', title: 'দিলে পুরো কোর্স দিন।', body: '২-৩টা দিলে জীবাণু মরে না, উল্টো শক্ত হয়ে যায়। কোর্স কার্ডটা কাস্টমারকে দেখান।' },
}

export default function Billing() {
  const [q, setQ] = useState('')
  const [listening, setListening] = useState(false)
  const [bill, setBill] = useState<BillLine[]>([])
  const [guardFor, setGuardFor] = useState<Medicine | null>(null)
  const [step, setStep] = useState<'rx' | 'questions' | 'result'>('rx')
  const [answers, setAnswers] = useState<Answers>({})
  const [outcome, setOutcome] = useState<GuardOutcome | null>(null)
  const [pay, setPay] = useState<'cash' | 'bkash' | 'nagad' | 'baki'>('cash')
  const [done, setDone] = useState(false)
  const [scanOpen, setScanOpen] = useState(false)
  const [smsOpen, setSmsOpen] = useState(false)
  // Optional for a normal sale; needed for baki (khata) and for the course SMS.
  // Stays on the shop's phone and never goes into area data.
  const [custName, setCustName] = useState('')
  const [custPhone, setCustPhone] = useState('')
  const nav = useNavigate()
  const phoneOk = /^01\d{9}$/.test(custPhone.replace(/[\s-]/g, ''))
  const needsName = pay === 'baki' && !custName.trim()

  const results = useMemo(() => filterDemo(q), [q])
  const total = bill.reduce((s, l) => s + l.qty * l.medicine.price, 0)

  function fakeVoice() {
    setListening(true)
    setTimeout(() => { setQ('cef 3'); setListening(false) }, 1200)
  }

  function add(m: Medicine) {
    setQ('')
    if (m.antibiotic) {
      setGuardFor(m); setStep('rx'); setAnswers({}); setOutcome(null); setSmsOpen(false)
      return
    }
    pushLine(m, 10)
  }

  function pushLine(m: Medicine, qty: number, extra: Partial<BillLine> = {}) {
    setBill(b => {
      const i = b.findIndex(l => l.medicine.id === m.id)
      if (i >= 0) { const c = [...b]; c[i] = { ...c[i], qty: c[i].qty + qty, ...extra }; return c }
      return [...b, { medicine: m, qty, ...extra }]
    })
  }

  function finishGuard(o: GuardOutcome) {
    if (!guardFor) return
    if (o === 'withRx') { pushLine(guardFor, guardFor.course ? guardFor.course.perDay * guardFor.course.days : 10, { rx: true, guard: o }); setGuardFor(null); return }
    setOutcome(o); setStep('result')
  }

  function sellAfterResult(sell: boolean) {
    if (guardFor && sell && outcome) {
      const full = guardFor.course ? guardFor.course.perDay * guardFor.course.days : 10
      pushLine(guardFor, full, { rx: false, guard: outcome })
    }
    if (!sell && outcome === 'viral') {
      const napa = medicines.find(m => m.id === 1)!
      pushLine(napa, 10)
    }
    setGuardFor(null)
  }

  const course = guardFor?.course

  return (
    <div className="space-y-4">
      {/* Search */}
      <div>
        <div className="flex items-center gap-2 rounded-2xl bg-white px-3 py-2.5 ring-1 ring-black/10 focus-within:ring-2 focus-within:ring-brand">
          <Search size={18} className="text-slate-400" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="ওষুধের নাম লিখুন বা বলুন… (napa, cef 3)"
            className="bn flex-1 bg-transparent py-1 outline-none" />
          <button onClick={fakeVoice} aria-label="Voice search"
            className={`rounded-full p-2 ${listening ? 'animate-pulse bg-red-500 text-white' : 'bg-brand-50 text-brand'}`}>
            <Mic size={18} />
          </button>
          <button onClick={() => setScanOpen(true)} aria-label="Scan prescription" className="rounded-full bg-brand-50 p-2 text-brand"><Camera size={18} /></button>
        </div>
        {listening && <p className="bn mt-1 text-xs text-red-600">শুনছি… (demo)</p>}
        {results.length > 0 && (
          <ul className="mt-2 overflow-hidden rounded-2xl bg-white ring-1 ring-black/10">
            {results.map(m => (
              <li key={m.id}>
                <button onClick={() => add(m)} className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-brand-50">
                  <div>
                    <div className="font-semibold text-ink">{m.brand} <span className="font-normal text-slate-500">{m.strength} · {m.form}</span></div>
                    <div className="text-xs text-slate-500">{m.generic} · {m.company} · <span className="text-emerald-700">DGDA registered ✓</span></div>
                  </div>
                  <div className="text-right">
                    {m.antibiotic && <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-700">ANTIBIOTIC · {m.aware}</span>}
                    <div className="text-sm text-slate-600">৳{m.price}</div>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
        {!q && bill.length === 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="bn text-xs text-slate-500">চেষ্টা করুন:</span>
            {['napa', 'cef 3', 'seclo', 'zimax'].map(s => (
              <button key={s} onClick={() => setQ(s)} className="rounded-full bg-white px-3 py-1 text-xs ring-1 ring-black/10">{s}</button>
            ))}
          </div>
        )}
      </div>

      {/* Bill */}
      <section className="rounded-2xl bg-white p-4 ring-1 ring-black/5">
        <div className="flex items-center justify-between">
          <h2 className="bn font-semibold text-ink">বর্তমান বিল</h2>
          <span className="bn text-xs text-slate-500">{bn(bill.length)}টি ওষুধ</span>
        </div>
        {bill.length === 0 && <p className="bn py-6 text-center text-sm text-slate-400">এখনো কিছু যোগ হয়নি</p>}
        <ul className="mt-2 divide-y divide-black/5">
          {bill.map((l, i) => (
            <li key={l.medicine.id} className="py-3">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-medium text-ink">{l.medicine.brand} <span className="text-sm text-slate-500">{l.medicine.strength}</span></div>
                  {l.medicine.antibiotic && (
                    <div className="mt-0.5 flex items-center gap-1 text-[11px]">
                      {l.rx ? <><ShieldCheck size={13} className="text-emerald-600" /><span className="bn text-emerald-700">প্রেসক্রিপশনসহ</span></>
                        : <><ShieldAlert size={13} className="text-amber" /><span className="bn text-amber">Rx ছাড়া · গার্ড: {l.guard === 'viral' ? 'ভাইরাস বলেছিল, তবুও বিক্রি' : 'পুরো কোর্স'}</span></>}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <button onClick={() => setBill(b => b.map((x, j) => j === i ? { ...x, qty: Math.max(1, x.qty - 1) } : x))} className="rounded-lg bg-slate-100 p-1"><Minus size={14} /></button>
                  <span className="w-7 text-center text-sm font-semibold">{l.qty}</span>
                  <button onClick={() => setBill(b => b.map((x, j) => j === i ? { ...x, qty: x.qty + 1 } : x))} className="rounded-lg bg-slate-100 p-1"><Plus size={14} /></button>
                  <span className="w-14 text-right text-sm">৳{(l.qty * l.medicine.price).toFixed(0)}</span>
                  <button onClick={() => setBill(b => b.filter((_, j) => j !== i))} className="p-1 text-slate-400"><Trash2 size={14} /></button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        {bill.length > 0 && (
          <>
            <div className="mt-3 flex items-center justify-between border-t border-black/5 pt-3">
              <span className="bn font-semibold">মোট</span>
              <span className="text-xl font-extrabold text-ink">৳{total.toFixed(0)}</span>
            </div>
            <div className="mt-3 rounded-xl bg-paper p-3 ring-1 ring-black/5">
              <div className="bn text-xs font-semibold text-slate-600">কাস্টমার <span className="font-normal text-slate-400">(বাকি বা SMS-এর জন্য)</span></div>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                <input value={custName} onChange={e => setCustName(e.target.value)} placeholder="নাম" aria-label="Customer name"
                  className={`bn rounded-lg bg-white px-2.5 py-2 text-sm outline-none ring-1 focus:ring-2 focus:ring-brand ${needsName ? 'ring-red-300' : 'ring-black/10'}`} />
                <input value={custPhone} onChange={e => setCustPhone(e.target.value)} placeholder="01XXXXXXXXX" inputMode="tel" aria-label="Customer mobile"
                  className="rounded-lg bg-white px-2.5 py-2 text-sm outline-none ring-1 ring-black/10 focus:ring-2 focus:ring-brand" />
              </div>
              {needsName && <p className="bn mt-1.5 text-xs text-red-600">বাকি খাতায় তুলতে কাস্টমারের নাম লাগবে।</p>}
            </div>
            <div className="mt-3 grid grid-cols-4 gap-1.5">
              {([['cash', 'ক্যাশ'], ['bkash', 'bKash'], ['nagad', 'Nagad'], ['baki', 'বাকি']] as const).map(([k, label]) => (
                <button key={k} onClick={() => setPay(k)} className={`bn rounded-xl py-2 text-sm font-semibold ring-1 ${pay === k ? 'bg-brand text-white ring-brand' : 'bg-white ring-black/10'}`}>{label}</button>
              ))}
            </div>
            <button disabled={needsName} onClick={() => setDone(true)} className="bn mt-3 w-full rounded-xl bg-ink py-3 font-semibold text-white disabled:opacity-40">বিক্রি সম্পন্ন · Complete sale</button>
          </>
        )}
      </section>

      {/* Guard modal */}
      {guardFor && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center">
          <div className="max-h-[92vh] w-full max-w-[430px] overflow-y-auto rounded-t-3xl bg-white p-5 sm:rounded-3xl">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <ShieldAlert className="text-red-600" />
                <div>
                  <div className="text-xs font-bold uppercase tracking-wide text-red-700">Dispense Guard</div>
                  <div className="font-semibold text-ink">{guardFor.brand} {guardFor.strength} · {guardFor.generic}</div>
                </div>
              </div>
              <button onClick={() => setGuardFor(null)} className="p-1 text-slate-400"><X /></button>
            </div>
            <div className="mt-1 text-xs text-slate-500">WHO AWaRe group: <b>{guardFor.aware}</b></div>

            {step === 'rx' && (
              <div className="mt-5">
                <p className="bn text-lg font-semibold text-ink">এটা অ্যান্টিবায়োটিক। প্রেসক্রিপশন আছে?</p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button onClick={() => finishGuard('withRx')} className="bn rounded-xl bg-emerald-600 py-3 font-semibold text-white">হ্যাঁ, আছে</button>
                  <button onClick={() => setStep('questions')} className="bn rounded-xl bg-slate-900 py-3 font-semibold text-white">না, নেই</button>
                </div>
                <p className="bn mt-3 text-xs text-slate-500">প্রেসক্রিপশন থাকলে ছবি তুলে রাখুন। রেজিস্টারে "প্রেসক্রিপশনসহ" হিসেবে উঠবে।</p>
              </div>
            )}

            {step === 'questions' && (
              <div className="mt-4 space-y-4">
                {questions.map(qq => (
                  <div key={qq.id}>
                    <div className="bn font-medium text-ink">{qq.bn} <span className="text-xs font-normal text-slate-400">{qq.en}</span></div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {qq.options.map(o => (
                        <button key={o} onClick={() => setAnswers(a => ({ ...a, [qq.id]: o }))}
                          className={`bn rounded-full px-3.5 py-1.5 text-sm ring-1 ${answers[qq.id] === o ? 'bg-brand text-white ring-brand' : 'bg-white ring-black/10'}`}>{o}</button>
                      ))}
                    </div>
                  </div>
                ))}
                <button disabled={Object.keys(answers).length < questions.length}
                  onClick={() => finishGuard(demoOutcome(answers))}
                  className="bn w-full rounded-xl bg-ink py-3 font-semibold text-white disabled:opacity-40">ফলাফল দেখুন</button>
                <p className="text-[11px] text-slate-400">Round 1: scripted demo flow. The real rules engine (DGDA OTC list, WHO AWaRe, Bangladesh STG red flags) is built after Dec 11.</p>
              </div>
            )}

            {step === 'result' && outcome && outcome !== 'withRx' && (
              <div className="mt-4 space-y-3">
                <div className={`bn rounded-2xl p-4 ring-1 ${outcomeUi[outcome].tone}`}>
                  <div className="flex items-center gap-2 font-bold"><span className={`h-2.5 w-2.5 shrink-0 rounded-full ${outcomeUi[outcome].dot}`} />{outcomeUi[outcome].title}</div>
                  <div className="mt-1 text-sm">{outcomeUi[outcome].body}</div>
                  <div className="mt-2 text-xs opacity-80">কারণ: {reasons(answers).join(' · ')}</div>
                </div>

                {outcome === 'course' && course && (
                  <div className="rounded-2xl border-2 border-dashed border-amber/40 bg-amber-50/50 p-4">
                    <div className="text-xs font-bold uppercase tracking-wide text-amber">Full-course card</div>
                    <div className="bn mt-1 text-lg font-bold text-ink">{guardFor.brand} {guardFor.strength}</div>
                    <div className="bn mt-0.5 text-ink">{doseText[course.perDay]}, {bn(course.days)} দিন = <b className="text-2xl">{bn(course.perDay * course.days)}টি</b></div>
                    <div className="mt-3 grid gap-1" style={{ gridTemplateColumns: `auto repeat(${course.days}, 1fr)` }}>
                      <span />
                      {Array.from({ length: course.days }, (_, d) => <span key={d} className="bn text-center text-[10px] text-slate-500">দিন {bn(d + 1)}</span>)}
                      {doseTimes[course.perDay].map(t => (
                        <div key={t} className="contents">
                          <span className="bn pr-1 text-[11px] text-slate-600">{t}</span>
                          {Array.from({ length: course.days }, (_, d) => <span key={d} className="mx-auto h-4 w-4 rounded-full border-2 border-amber-500 bg-white" />)}
                        </div>
                      ))}
                    </div>
                    <div className="bn mt-3 text-sm text-slate-700">ভালো লাগলেও শেষ দিন পর্যন্ত খাবেন। মাঝপথে বন্ধ করবেন না।</div>
                    <button onClick={() => setSmsOpen(s => !s)} className="bn mt-3 inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-sm ring-1 ring-black/10"><MessageSquare size={14} /> কাস্টমারকে SMS-এ পাঠান</button>
                    {smsOpen && (
                      <div className="mt-2 rounded-xl bg-white p-3 text-sm ring-1 ring-black/10">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-slate-400">To:</span>
                          <input value={custPhone} onChange={e => setCustPhone(e.target.value)} placeholder="01XXXXXXXXX" inputMode="tel" aria-label="Customer mobile for SMS"
                            className="w-36 rounded-md bg-paper px-2 py-1 text-sm outline-none ring-1 ring-black/10 focus:ring-2 focus:ring-brand" />
                          {phoneOk && <span className="text-[11px] text-emerald-700">✓</span>}
                        </div>
                        <div className="mt-1 text-[10px] text-slate-400">SMS preview. Sending is built after Dec 11.</div>
                        <p className="bn mt-1 text-ink">{guardFor.brand} {guardFor.strength}: {doseText[course.perDay]}, {bn(course.days)} দিন (মোট {bn(course.perDay * course.days)}টি)। ভালো লাগলেও পুরো কোর্স শেষ করুন। মা ফার্মেসি, মেরুল বাড্ডা</p>
                      </div>
                    )}
                  </div>
                )}

                <div className="grid gap-2">
                  {outcome === 'course' && <button onClick={() => sellAfterResult(true)} className="bn rounded-xl bg-amber-500 py-3 font-semibold text-white">পুরো কোর্স বিলে যোগ করুন ({bn(course ? course.perDay * course.days : 10)}টি)</button>}
                  {outcome === 'viral' && <button onClick={() => sellAfterResult(false)} className="bn rounded-xl bg-emerald-600 py-3 font-semibold text-white">Napa যোগ করুন (অ্যান্টিবায়োটিক ছাড়া)</button>}
                  {outcome === 'refer' && <button onClick={() => setGuardFor(null)} className="bn rounded-xl bg-red-600 py-3 font-semibold text-white">ঠিক আছে, ডাক্তারের কাছে পাঠালাম</button>}
                  {outcome === 'viral' && <button onClick={() => sellAfterResult(true)} className="bn rounded-xl bg-white py-2.5 text-sm text-slate-600 ring-1 ring-black/10">তবুও বিক্রি করুন (রেকর্ড থাকবে, পুরো কোর্স)</button>}
                </div>
                <p className="bn text-center text-xs text-slate-500">সিদ্ধান্ত আপনার। Rokkha Rx শুধু পরামর্শ দেয়।</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Prescription scan (mock) */}
      {scanOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center">
          <div className="w-full max-w-[430px] rounded-t-3xl bg-white p-5 sm:rounded-3xl">
            <div className="flex items-center justify-between"><div className="font-semibold">Scan prescription (demo)</div><button onClick={() => setScanOpen(false)}><X /></button></div>
            <div className="mt-4 grid h-40 place-items-center rounded-2xl bg-slate-900 text-slate-400"><Camera size={36} /></div>
            <p className="bn mt-3 text-sm text-slate-600">ডেমো ফলাফল, মিলে যাওয়া ওষুধ:</p>
            <ul className="mt-2 space-y-1.5 text-sm">
              <li className="flex justify-between rounded-lg bg-emerald-50 px-3 py-2"><span>Moxacil 500 mg Capsule</span><span className="text-emerald-700">96% ✓</span></li>
              <li className="flex justify-between rounded-lg bg-amber-50 px-3 py-2"><span>Seclo 20 mg <span className="text-xs text-amber">(check)</span></span><span className="text-amber">71%</span></li>
            </ul>
            <button onClick={() => {
              const mox = medicines.find(m => m.id === 5)!, sec = medicines.find(m => m.id === 6)!
              pushLine(mox, 15, { rx: true, guard: 'withRx' }); pushLine(sec, 14); setScanOpen(false)
            }} className="bn mt-4 w-full rounded-xl bg-ink py-3 font-semibold text-white">নিশ্চিত করে বিলে যোগ করুন</button>
            <p className="mt-2 text-[11px] text-slate-400">Round 1: fixed demo result. Real reading + DGDA matching after Dec 11.</p>
          </div>
        </div>
      )}

      {/* Sale done */}
      {done && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-6">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center">
            <CheckCircle2 size={48} className="mx-auto text-emerald-600" />
            <div className="bn mt-3 text-xl font-bold">বিক্রি সম্পন্ন</div>
            <div className="mt-1 text-slate-600">৳{total.toFixed(0)} · {pay === 'baki' ? 'বাকি' : pay === 'cash' ? 'ক্যাশ' : pay === 'bkash' ? 'bKash' : 'Nagad'}</div>
            {pay === 'baki' && <div className="bn mt-2 text-sm text-amber">{custName}-এর বাকি খাতায় ৳{total.toFixed(0)} যোগ হলো</div>}
            {phoneOk && bill.some(l => l.medicine.antibiotic) && <div className="bn mt-1 text-xs text-slate-500">কোর্স মনে করিয়ে দিতে {custPhone}-এ SMS যাবে (demo)</div>}
            <div className="bn mt-2 text-xs text-slate-500">স্টক আপডেট হয়েছে · ইন্টারনেট এলে সিঙ্ক হবে</div>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <button onClick={() => { setBill([]); setDone(false); setCustName(''); setCustPhone(''); setPay('cash') }} className="bn rounded-xl bg-ink py-2.5 font-semibold text-white">নতুন বিল</button>
              <button onClick={() => nav('/app/closing')} className="bn rounded-xl bg-white py-2.5 ring-1 ring-black/10">আজকের হিসাব</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
