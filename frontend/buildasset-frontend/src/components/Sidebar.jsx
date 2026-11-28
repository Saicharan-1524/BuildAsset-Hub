import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Activity, Users, Construction, CalendarDays, Truck, Wrench, Settings, LogOut, HardHat, X, ChevronLeft, ChevronRight, CreditCard } from 'lucide-react'
import { isAdminRole, useAuth } from '../context/AuthContext'

const serviceLinks = [
  { to: '/equipment', label: 'Equipment', icon: Construction },
  { to: '/contractors', label: 'Contractors', icon: Users },
  { to: '/rentals', label: 'Rentals', icon: CalendarDays },
  { to: '/payments', label: 'Payments', icon: CreditCard },
  { to: '/dispatch', label: 'Dispatch', icon: Truck },
  { to: '/maintenance', label: 'Maintenance', icon: Wrench },
  { to: '/settings', label: 'Settings', icon: Settings }
]

export default function Sidebar({ open, onClose, collapsed, onToggle }) {
  const { user, logout } = useAuth()
  const isAdmin = isAdminRole(user?.role)
  const home = isAdmin
    ? { to: '/monitoring', label: 'Monitoring', icon: Activity }
    : { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }
  const links = isAdmin
    ? [home, ...serviceLinks]
    : [home, serviceLinks.find(link => link.to === '/rentals'), serviceLinks.find(link => link.to === '/payments')]

  return <>
    {open && <div className="mobile-scrim" onClick={onClose} />}
    <aside className={`sidebar ${open ? 'sidebar-open' : ''} ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <div className="brand">
        <div className="brand-mark"><HardHat size={23} /></div>
        <div className="brand-copy"><b>BuildAsset</b><small>HUB · OPERATIONS</small></div>
        <button className="collapse-toggle" type="button" onClick={onToggle} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>{collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}</button>
        <button className="mobile-close" type="button" onClick={onClose} aria-label="Close navigation"><X size={18} /></button>
      </div>
      <div className="nav-caption">WORKSPACE</div>
      <nav>{links.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={onClose} title={collapsed ? label : undefined}>
        <Icon size={18} /><span>{label}</span>
      </NavLink>)}</nav>
      <div className="sidebar-bottom">
        <div className="support-card"><div className="support-icon"><HardHat size={17} /></div><b>Build smarter.</b><p>Keep every asset moving and every project on schedule.</p></div>
        <button className="nav-link logout-link" type="button" onClick={logout} title={collapsed ? 'Sign out' : undefined}><LogOut size={18} /><span>Sign out</span></button>
      </div>
    </aside>
  </>
}
