import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { HardHat, ArrowLeft } from 'lucide-react'
import { useAuth, getHomePath } from '../context/AuthContext'
import { DEMO_MODE } from '../services/api'

export default function Register() {
  const { register } = useAuth()
  const nav = useNavigate()
  const [form, setForm] = useState({ username: '', name: '', email: '', password: '', phone: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const change = event => setForm(current => ({ ...current, [event.target.name]: event.target.value }))
  const submit = async event => {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      const profile = await register(form)
      nav(getHomePath(profile), { replace: true })
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unable to create account.')
    } finally {
      setBusy(false)
    }
  }
  return <div className="auth-page register-page">
    <div className="auth-form-side"><div className="auth-form">
      <Link className="back-link" to="/"><ArrowLeft size={16} /> Back to home</Link>
      <div className="eyebrow">GET STARTED</div><h2>Create your workspace account</h2><p className="muted">Register to access BuildAsset operations.</p>
      <form onSubmit={submit}>
        {DEMO_MODE ? <>
          <label>Full name<input name="name" autoComplete="name" required value={form.name} onChange={change} placeholder="Your full name" /></label>
          <label>Email address<input name="email" type="email" autoComplete="email" required value={form.email} onChange={change} placeholder="you@company.com" /></label>
          <label>Phone number<input name="phone" type="tel" autoComplete="tel" required value={form.phone} onChange={change} placeholder="+91" /></label>
        </> : <label>Username<input name="username" autoComplete="username" required value={form.username} onChange={change} placeholder="Choose a username" /></label>}
        <label>Password<input name="password" type="password" autoComplete="new-password" minLength="6" required value={form.password} onChange={change} placeholder="At least 6 characters" /></label>
        {error && <div className="form-error" role="alert">{error}</div>}
        <button className="primary-button auth-submit" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
      </form>
      {DEMO_MODE && <p className="muted tiny">Demo mode: new accounts are stored in this browser.</p>}
      <div className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></div>
    </div></div>
    <div className="auth-register-art"><div className="brand-mark"><HardHat size={26} /></div><h1>Move projects<br />forward.</h1><p>One place for your contractors, fleet and field operations.</p></div>
  </div>
}
