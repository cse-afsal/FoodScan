import { Activity, Clock3, Leaf, ScanLine, UserRound, Download } from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'

const tabs = [
  { to: '/', label: 'Scan', icon: ScanLine },
  { to: '/history', label: 'History', icon: Clock3 },
  { to: '/insights', label: 'Insights', icon: Activity },
  { to: '/profile', label: 'Profile', icon: UserRound },
]
export function AppShell({ children, onInstall }: { children: React.ReactNode; onInstall?: () => void }) {
  const location = useLocation()
  const scanner = location.pathname === '/scanner'
  return <div className="app-frame">
    {!scanner && <header className="topbar"><NavLink to="/" className="brand"><span className="brand-mark"><Leaf size={19} /></span><span>food<span className="brand-light">scan</span></span></NavLink><div className="topbar-right">{onInstall && <button className="install-button" onClick={onInstall}><Download size={16} /> Install</button>}<span className="status-dot" aria-label="Ready" /></div></header>}
    <main className={scanner ? 'main-content scanner-main' : 'main-content'}>{children}</main>
    {!scanner && <nav className="bottom-nav" aria-label="Main navigation">{tabs.map(({ to, label, icon: Icon }) => <NavLink key={label} to={to} end={to === '/'} className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}><span className="nav-icon"><Icon size={20} strokeWidth={1.8} /></span><span>{label}</span></NavLink>)}</nav>}
  </div>
}
