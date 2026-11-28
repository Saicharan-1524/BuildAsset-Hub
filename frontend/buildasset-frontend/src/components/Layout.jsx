import { useEffect, useState } from 'react'
import { Menu, Search, Bell, ChevronDown, UserRound, Settings, LogOut } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Sidebar from './Sidebar'
import { isAdminRole, useAuth } from '../context/AuthContext'

const titles = {
  '/dashboard': 'Dashboard', '/monitoring': 'Operations monitoring', '/equipment': 'Equipment inventory',
  '/contractors': 'Contractor directory', '/rentals': 'Rental management', '/payments': 'Payments', '/dispatch': 'Dispatch operations',
  '/maintenance': 'Maintenance', '/settings': 'Settings', '/profile': 'My profile'
}

export default function Layout({ children }) {
  const [open, setOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [profileOpen, setProfileOpen] = useState(false)
  const title = titles[location.pathname] || 'BuildAsset Hub'
  const displayName = user?.name || user?.username || user?.email || 'BuildAsset user'
  const roleLabel = isAdminRole(user?.role) ? 'Administrator' : 'User'
  useEffect(() => setProfileOpen(false), [location.pathname])

  const signOut = () => {
    setProfileOpen(false)
    logout()
    navigate('/login', { replace: true })
  }

  return <div className="app-shell">
    <Sidebar open={open} onClose={() => setOpen(false)} collapsed={collapsed} onToggle={() => setCollapsed(value => !value)} />
    <main className={`main-area ${collapsed ? 'main-area-collapsed' : ''}`}>
      <header className="topbar">
        <button className="icon-button menu-button" type="button" aria-label="Open navigation" onClick={() => setOpen(true)}><Menu size={20} /></button>
        <div className="breadcrumb">WORKSPACE <span>/</span> <b>{title}</b></div>
        <div className="top-actions"><div className="search-hint"><Search size={15} /><span>Operations dashboard</span></div><button className="icon-button notification" type="button" title="Notifications" aria-label="Notifications"><Bell size={18} /><i /></button><div className="profile-menu">
          <button className="profile-chip" type="button" aria-label="Open user menu" aria-expanded={profileOpen} onClick={() => setProfileOpen(value => !value)}><div className="avatar">{displayName.slice(0, 1).toUpperCase()}</div><div className="profile-copy"><b>{displayName}</b><small>{roleLabel}</small></div><ChevronDown size={15} /></button>
          {profileOpen && <div className="profile-dropdown"><div className="profile-dropdown-identity"><b>{displayName}</b><small>{user?.email || user?.username || roleLabel}</small><span>{roleLabel} account</span></div><Link to="/profile" onClick={() => setProfileOpen(false)}><UserRound size={16} /> My profile</Link><Link to="/settings" onClick={() => setProfileOpen(false)}><Settings size={16} /> Account settings</Link><button type="button" onClick={signOut}><LogOut size={16} /> Sign out</button></div>}
        </div></div>
      </header>
      <div className="page-content">{children}</div>
      <footer className="footer">© 2026 BuildAsset Logistics <span>Asset operations, made simple.</span></footer>
    </main>
  </div>
}
