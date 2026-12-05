import { Routes, Route, Navigate } from 'react-router-dom'
import Landing from './pages/Landing'
import Onboarding from './pages/Onboarding'
import Billing from './pages/Billing'
import Stock from './pages/Stock'
import Closing from './pages/Closing'
import Radar from './pages/Radar'
import AppShell from './components/AppShell'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/start" element={<Onboarding />} />
      <Route path="/app" element={<AppShell />}>
        <Route index element={<Billing />} />
        <Route path="stock" element={<Stock />} />
        <Route path="closing" element={<Closing />} />
      </Route>
      <Route path="/radar" element={<Radar />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
