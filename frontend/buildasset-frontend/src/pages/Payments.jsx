import { useEffect, useMemo, useState } from 'react'
import { CreditCard, Wallet, Clock3, CheckCircle2, AlertCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api, { endpoints } from '../services/api'
import Status from '../components/Status'

const rowsFrom = value => Array.isArray(value) ? value : Array.isArray(value?.content) ? value.content : Array.isArray(value?.data) ? value.data : []

export default function Payments({ rentals = [] }) {
  const { user } = useAuth()
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [rentalId, setRentalId] = useState('')
  const [method, setMethod] = useState('UPI')

  const unpaidRentals = useMemo(() => rentals.filter(r => !['COMPLETED','CANCELLED','REJECTED'].includes(String(r.status || '').toUpperCase())), [rentals])
  const selectedRental = unpaidRentals.find(r => String(r.id) === String(rentalId))

  const load = async () => {
    if (user?.id == null) { setError('Your account ID was not included in the login token. Please sign in again after the authentication service includes the userId claim.'); setLoading(false); return }
    setLoading(true)
    try {
      const response = await api.get(`${endpoints.payments}/user/${user.id}`)
      setPayments(rowsFrom(response.data))
      setError('')
    } catch (e) { setError(e.response?.data?.message || 'Could not load your payment history.') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [user?.id])

  const pay = async event => {
    event.preventDefault(); setError(''); setNotice('')
    if (!selectedRental) { setError('Choose a rental to continue.'); return }
    if (user?.id == null) { setError('Your account ID is missing. Please sign in again.'); return }
    setSaving(true)
    try {
      const payload = { userId: Number(user.id), rentalId: Number(selectedRental.id), amount: Number(selectedRental.totalAmount ?? selectedRental.totalCost ?? 0), paymentMethod: method, method, status: 'PENDING' }
      await api.post(endpoints.payments, payload)
      setNotice('Payment request recorded as PENDING. No money has been charged; connect a payment gateway to accept real payments.')
      await load()
    } catch (e) { setError(e.response?.data?.message || 'Could not create the payment request. Check the payment service fields and try again.') }
    finally { setSaving(false) }
  }

  return <div className="page-stack">
    <div className="page-heading"><div><div className="eyebrow">ACCOUNT & BILLING</div><h1>Payments</h1><p>Review rental charges and track your payment records.</p></div><span className="monitoring-indicator"><CreditCard size={14}/> Secure payment records</span></div>
    <div className="metrics-grid">
      <div className="metric-card"><div className="metric-top"><span>Payment records</span><div className="metric-icon blue"><Wallet size={19}/></div></div><div className="metric-value">{payments.length}</div><div className="metric-sub">Your recorded payments</div></div>
      <div className="metric-card"><div className="metric-top"><span>Completed</span><div className="metric-icon green"><CheckCircle2 size={19}/></div></div><div className="metric-value">{payments.filter(p=>String(p.status).toUpperCase()==='PAID'||String(p.status).toUpperCase()==='COMPLETED').length}</div><div className="metric-sub">Successful payment records</div></div>
      <div className="metric-card"><div className="metric-top"><span>Pending</span><div className="metric-icon orange"><Clock3 size={19}/></div></div><div className="metric-value">{payments.filter(p=>String(p.status).toUpperCase()==='PENDING').length}</div><div className="metric-sub">Awaiting confirmation</div></div>
      <div className="metric-card"><div className="metric-top"><span>Failed</span><div className="metric-icon purple"><AlertCircle size={19}/></div></div><div className="metric-value">{payments.filter(p=>String(p.status).toUpperCase()==='FAILED').length}</div><div className="metric-sub">Unsuccessful records</div></div>
    </div>
    <section className="panel"><div className="panel-heading" style={{padding:'19px 20px'}}><div><h3>Pay for a rental</h3><p>Create a payment request for one of your current bookings.</p></div></div>
      <form className="form-grid" onSubmit={pay}>
        <label className="field-wide">Rental<select required value={rentalId} onChange={e=>setRentalId(e.target.value)}><option value="">Choose rental</option>{unpaidRentals.map(r=><option key={r.id} value={r.id}>#RA-{r.id} · {r.equipmentName || 'Equipment'} · ₹{Number(r.totalAmount ?? r.totalCost ?? 0).toLocaleString('en-IN')}</option>)}</select></label>
        <label>Payment method<select value={method} onChange={e=>setMethod(e.target.value)}><option value="UPI">UPI</option><option value="CARD">Card</option><option value="NET_BANKING">Net banking</option><option value="CASH">Cash</option></select></label>
        <div className="estimate-box"><div><CreditCard size={17}/><span>Amount due</span></div><div className="estimate-values"><b>₹{Number(selectedRental?.totalAmount ?? selectedRental?.totalCost ?? 0).toLocaleString('en-IN')}</b></div><small>Final amount is taken from the rental record.</small></div>
        {error&&<div className="form-error field-wide" role="alert">{error}</div>}{notice&&<div className="security-note field-wide" role="status">{notice}</div>}
        <div className="modal-actions"><button className="primary-button" disabled={saving || !unpaidRentals.length}>{saving?'Submitting…':'Pay Now'}</button></div>
      </form>
    </section>
    <section className="panel"><div className="panel-toolbar"><div><b>Payment history</b><small>{payments.length} payment records</small></div><button className="secondary-button" type="button" onClick={load} disabled={loading}>{loading?'Refreshing…':'Refresh'}</button></div><div className="table-wrap"><table><thead><tr><th>PAYMENT ID</th><th>RENTAL</th><th>AMOUNT</th><th>METHOD</th><th>DATE</th><th>STATUS</th></tr></thead><tbody>{payments.map(p=><tr key={p.id}><td className="id-cell">#PY-{p.id}</td><td>#RA-{p.rentalId ?? '—'}</td><td className="money-cell">₹{Number(p.amount ?? p.totalAmount ?? 0).toLocaleString('en-IN')}</td><td>{p.paymentMethod || p.method || '—'}</td><td>{p.paymentDate || p.createdAt || '—'}</td><td><Status value={p.status || 'PENDING'}/></td></tr>)}{!payments.length&&<tr><td colSpan="6" className="empty-state">{loading?'Loading payment history…':'No payment records found.'}</td></tr>}</tbody></table></div></section>
  </div>
}
