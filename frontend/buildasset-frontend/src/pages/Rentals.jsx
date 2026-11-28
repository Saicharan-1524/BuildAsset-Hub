import { useMemo, useState } from 'react'
import { Plus, Calculator, Trash2 } from 'lucide-react'
import Modal from '../components/Modal'
import Status from '../components/Status'
import { DEMO_MODE } from '../services/api'

export default function Rentals({ items, setItems, equipment, contractors, rentals = [], setEquipment, backendMode = false, onCreate, onDelete }) {
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ equipmentId: '', contractorId: '', startDate: '', endDate: '' })
  const selected = equipment.find(item => String(item.id) === String(form.equipmentId))
  const activeEquipmentIds = new Set(rentals.filter(item => !['COMPLETED', 'CANCELLED', 'REJECTED'].includes(String(item.status).toUpperCase())).map(item => String(item.equipmentId)))
  const availableEquipment = equipment.filter(item => item.status === 'AVAILABLE' && (!backendMode || !activeEquipmentIds.has(String(item.id))))
  const duration = useMemo(() => {
    if (!form.startDate || !form.endDate) return 0
    const days = Math.ceil((new Date(`${form.endDate}T00:00:00`) - new Date(`${form.startDate}T00:00:00`)) / 86400000)
    return Math.max(0, days + (DEMO_MODE ? 1 : 0))
  }, [form.startDate, form.endDate])
  const total = duration * (Number(selected?.dailyRate) || 0)

  const removeRental = async rental => {
    const confirmed = window.confirm(`Delete rental #RA-${rental.id}? This action cannot be undone.`)
    if (!confirmed) return
    setDeletingId(rental.id)
    try {
      if (backendMode) {
        if (!onDelete) throw new Error('Rental deletion is not available from the backend.')
        await onDelete(rental.id)
      } else {
        setItems(previous => previous.filter(item => String(item.id) !== String(rental.id)))
        setEquipment(previous => previous.map(item =>
          String(item.id) === String(rental.equipmentId) ? { ...item, status: 'AVAILABLE' } : item
        ))
      }
    } catch (requestError) {
      window.alert(requestError.response?.data?.message || requestError.message || 'Could not delete this rental.')
    } finally {
      setDeletingId(null)
    }
  }

  const save = async event => {
    event.preventDefault()
    setError('')
    if (!selected || selected.status !== 'AVAILABLE' || (backendMode && activeEquipmentIds.has(String(selected.id)))) {
      setError('Select available equipment.')
      return
    }
    if (!duration || (backendMode && form.endDate <= form.startDate)) {
      setError('End date must be after start date.')
      return
    }
    setSaving(true)
    try {
      const contractor = contractors.find(item => String(item.id) === String(form.contractorId))
      if (backendMode) {
        await onCreate({ ...form, duration, totalAmount: total })
      } else {
        setItems(previous => [{
          id: Date.now(), contractorId: contractor?.id, equipmentId: selected.id,
          contractorName: contractor?.name || 'Unknown contractor', equipmentName: selected.name,
          startDate: form.startDate, endDate: form.endDate, duration, totalCost: total, status: 'ACTIVE'
        }, ...previous])
        setEquipment(previous => previous.map(item => item.id === selected.id ? { ...item, status: 'RENTED' } : item))
      }
      setOpen(false)
      setForm({ equipmentId: '', contractorId: '', startDate: '', endDate: '' })
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Could not create this rental.')
    } finally {
      setSaving(false)
    }
  }

  return <div className="page-stack"><div className="page-heading"><div><div className="eyebrow">BOOKING & HIRE PERIODS</div><h1>Rental management</h1><p>Create equipment bookings and monitor rental periods and costs.</p></div><button className="primary-button" onClick={() => { setError(''); setOpen(true) }}><Plus size={17}/> New booking</button></div><div className="panel"><div className="panel-toolbar"><div><b>Rental bookings</b><small>{items.length} total bookings</small></div></div><div className="table-wrap"><table><thead><tr><th>RENTAL ID</th><th>CONTRACTOR</th><th>EQUIPMENT</th><th>START DATE</th><th>END DATE</th><th>DURATION</th><th>TOTAL COST</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{items.map(rental=><tr key={rental.id}><td className="id-cell">#RA-{rental.id}</td><td>{rental.contractorName}</td><td>{rental.equipmentName}</td><td>{rental.startDate}</td><td>{rental.endDate}</td><td>{rental.duration} days</td><td className="money-cell">₹{Number(rental.totalCost).toLocaleString('en-IN')}</td><td><Status value={rental.status}/></td><td><div className="row-actions"><button type="button" title="Delete rental" aria-label={`Delete rental ${rental.id}`} className="danger-action" disabled={deletingId === rental.id} onClick={() => removeRental(rental)}><Trash2 size={15}/></button></div></td></tr>)}{!items.length&&<tr><td colSpan="9" className="empty-state">No rentals created yet.</td></tr>}</tbody></table></div></div>
    {open&&<Modal title="Create rental booking" onClose={()=>setOpen(false)}><form className="form-grid" onSubmit={save}><label className="field-wide">Contractor<select required={!backendMode} value={form.contractorId} onChange={event=>setForm({...form,contractorId:event.target.value})}><option value="">Choose contractor</option>{contractors.map(contractor=><option value={contractor.id} key={contractor.id}>{contractor.name}</option>)}</select>{backendMode&&<small className="field-hint">Select a contractor if the booking is being made on their behalf.</small>}</label><label className="field-wide">Available equipment<select required value={form.equipmentId} onChange={event=>setForm({...form,equipmentId:event.target.value})}><option value="">Choose equipment</option>{availableEquipment.map(item=><option value={item.id} key={item.id}>{item.name} · ₹{Number(item.dailyRate).toLocaleString('en-IN')}/day</option>)}</select></label><label>Start date<input type="date" required value={form.startDate} onChange={event=>setForm({...form,startDate:event.target.value})}/></label><label>End date<input type="date" min={form.startDate} required value={form.endDate} onChange={event=>setForm({...form,endDate:event.target.value})}/></label><div className="estimate-box field-wide"><div><Calculator size={18}/><span>Rental estimate</span></div><div className="estimate-values"><span>{duration} days</span><b>₹{total.toLocaleString('en-IN')}</b></div><small>{backendMode ? 'Days between the booking dates × equipment daily rate.' : 'Inclusive calendar days × equipment daily rate.'} Final price is confirmed by the backend.</small></div>{error&&<div className="form-error field-wide" role="alert">{error}</div>}<div className="modal-actions"><button type="button" className="secondary-button" onClick={()=>setOpen(false)}>Cancel</button><button className="primary-button" disabled={saving}>{saving?'Saving…':'Confirm booking'}</button></div></form></Modal>}
  </div>
}
