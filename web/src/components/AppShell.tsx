import { NavLink, Outlet, Link } from 'react-router-dom'
import { Receipt, Boxes, Wallet, Map } from 'lucide-react'
import { Logo } from './Logo'
import DemoBadge from './DemoBadge'

const tabs = [
  { to: '/app', end: true, icon: Receipt, bn: 'বিল', en: 'Bill' },
  { to: '/app/stock', end: false, icon: Boxes, bn: 'স্টক', en: 'Stock' },
  { to: '/app/closing', end: false, icon: Wallet, bn: 'হিসাব', en: 'Closing' },
]

// Phone-sized frame: on desktop the app sits in a centered "phone",
// on a real phone it fills the screen.
export default function AppShell() {
  return (
    <div className="min-h-full bg-[#e7ece9] sm:py-6">
      <div className="mx-auto flex min-h-screen max-w-[430px] flex-col bg-paper shadow-xl sm:min-h-[860px] sm:rounded-[28px] sm:ring-1 sm:ring-black/5 overflow-hidden">
        <header className="flex items-center justify-between border-b border-black/5 bg-white px-4 py-3">
          <Link to="/"><Logo /></Link>
          <div className="text-right">
            <div className="bn text-sm font-semibold text-ink">মা ফার্মেসি</div>
            <div className="text-[11px] text-slate-500">Merul Badda · Online ●</div>
          </div>
        </header>
        <div className="px-4 pt-2"><DemoBadge /></div>
        <main className="flex-1 overflow-y-auto px-4 pb-24 pt-3">
          <Outlet />
        </main>
        <nav className="sticky bottom-0 grid grid-cols-4 border-t border-black/5 bg-white">
          {tabs.map(t => (
            <NavLink key={t.to} to={t.to} end={t.end}
              className={({ isActive }) => `flex flex-col items-center gap-0.5 py-2.5 text-[11px] ${isActive ? 'text-brand font-semibold' : 'text-slate-500'}`}>
              <t.icon size={20} />
              <span className="bn">{t.bn}</span>
            </NavLink>
          ))}
          <Link to="/radar" className="flex flex-col items-center gap-0.5 py-2.5 text-[11px] text-slate-500">
            <Map size={20} />
            <span>Radar</span>
          </Link>
        </nav>
      </div>
    </div>
  )
}
