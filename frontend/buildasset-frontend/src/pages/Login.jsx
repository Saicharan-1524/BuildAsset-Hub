import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { HardHat, LockKeyhole, ArrowRight, ShieldCheck, UserRound } from 'lucide-react'
import { useAuth, getHomePath } from '../context/AuthContext'
import { DEMO_MODE } from '../services/api'

export default function Login() {
  const { user, login, loginAdmin, logout } = useAuth()
  const nav = useNavigate()
  const [mode, setMode] = useState('user')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async event => {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      if (user) logout()
      const profile = mode === 'admin'
        ? await loginAdmin(username, password)
        : await login(username, password)
      nav(getHomePath(profile), { replace: true })
    } catch (err) {
      const responseData = err.response?.data
      const serverMessage = typeof responseData === 'string' ? responseData : responseData?.message || responseData?.error || responseData?.detail || ''
      if (err.message === 'Invalid password. Please try again.' || err.response?.status === 401 || err.response?.status === 403 || /bad credentials|invalid credentials|invalid password|incorrect password/i.test(serverMessage)) {
        setError('Invalid password. Please check your username and password.')
      } else if (/user(name)? not found|account not found/i.test(serverMessage)) {
        setError('Account not found. Please sign up before signing in.')
      } else {
        setError(serverMessage || err.message || 'Unable to sign in.')
      }
    } finally {
      setBusy(false)
    }
  }

  return <div className="auth-page">
    <div className="auth-visual">
      <div className="auth-brand"><div className="brand-mark"><HardHat /></div><b>BuildAsset <span>Hub</span></b></div>
      <div className="auth-visual-copy"><div className="eyebrow light">BUILDASSET LOGISTICS</div><h1>Every asset.<br />Every site.<br /><em>In sync.</em></h1><p>One connected workspace to manage equipment, rentals and dispatch operations with confidence.</p><div className="auth-feature"><ShieldCheck size={18} /> Secure operations workspace</div></div>
      <div className="auth-visual-footer">BUILT FOR THE WORK THAT BUILDS EVERYTHING.</div>
    </div>
    <div className="auth-form-side"><div className="auth-form">
      <div className="mobile-auth-brand"><HardHat /> BUILDASSET HUB</div>
      <div className="eyebrow">WELCOME BACK</div><h2>Sign in to your workspace</h2><p className="muted">Choose an account type to continue.</p>
      {user && <div className="signed-in-note">Currently signed in as <b>{user.name || user.username || user.email}</b>. Signing in here will switch accounts.</div>}
      <div className="login-tabs" role="tablist" aria-label="Login type">
        <button type="button" role="tab" aria-selected={mode === 'user'} className={mode === 'user' ? 'selected' : ''} onClick={() => { setMode('user'); setError('') }}><UserRound size={16} /> User Login</button>
        <button type="button" role="tab" aria-selected={mode === 'admin'} className={mode === 'admin' ? 'selected' : ''} onClick={() => { setMode('admin'); setError('') }}><ShieldCheck size={16} /> Admin Login</button>
      </div>
      <form onSubmit={submit}>
        <label>{mode === 'admin' ? 'Admin username' : DEMO_MODE ? 'Username or email' : 'Username'}<div className="input-icon"><UserRound size={17} /><input type="text" autoComplete="username" required value={username} onChange={event => setUsername(event.target.value)} placeholder={DEMO_MODE ? 'Enter your signup email' : 'Enter username'} /></div></label>
        <label>Password<div className="input-icon"><LockKeyhole size={17} /><input type="password" autoComplete={mode === 'admin' ? 'current-password' : 'current-password'} required value={password} onChange={event => setPassword(event.target.value)} placeholder="Enter password" /></div></label>
        {error && <div className="form-error" role="alert">{error}</div>}
        <button className="primary-button auth-submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} <ArrowRight size={17} /></button>
      </form>
      {DEMO_MODE && <div className="demo-note"><b>Demo access</b><span>Sign up in this browser first, then use the same email and password.</span></div>}
      <div className="auth-switch">New to BuildAsset? <Link to="/signup">Create an account</Link></div>
    </div><div className="auth-legal">© 2026 BuildAsset Logistics · Secure access</div></div>
  </div>
}
