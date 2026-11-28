import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Mail, Phone, ShieldCheck, UserRound, LogOut } from 'lucide-react'
import { useAuth, getHomePath, isAdminRole } from '../context/AuthContext'

export default function Profile() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const details = [
    { label: 'Full name', value: user?.name || 'Not provided', icon: UserRound },
    { label: 'Email address', value: user?.email || 'Not provided', icon: Mail },
    { label: 'Phone number', value: user?.phone || 'Not provided', icon: Phone },
    { label: 'Account type', value: isAdminRole(user?.role) ? 'Administrator' : 'User', icon: ShieldCheck }
  ]

  const signOut = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return <div className="page-stack">
    <div className="page-heading"><div><div className="eyebrow">YOUR ACCOUNT</div><h1>My profile</h1><p>Review the details associated with your BuildAsset account.</p></div><Link to={getHomePath(user)} className="secondary-button">Back to workspace <ArrowRight size={15} /></Link></div>
    <section className="panel profile-panel">
      <div className="profile-card-heading"><div className="profile-large-avatar">{(user?.name || user?.username || user?.email || 'U').slice(0, 1).toUpperCase()}</div><div><h2>{user?.name || user?.username || 'BuildAsset user'}</h2><p>{user?.email || user?.username || 'BuildAsset account'}</p></div></div>
      <div className="profile-details">{details.map(({ label, value, icon: Icon }) => <div className="profile-detail" key={label}><span className="profile-detail-icon"><Icon size={16} /></span><span><small>{label}</small><b>{value}</b></span></div>)}</div>
      <div className="profile-actions"><Link className="secondary-button" to="/settings">Account settings</Link><button className="profile-signout" type="button" onClick={signOut}><LogOut size={16} /> Sign out</button></div>
    </section>
  </div>
}
