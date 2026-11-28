import { useState } from 'react'
import { Plus, Truck, MapPin } from 'lucide-react'
import Modal from '../components/Modal'
import Status from '../components/Status'

export default function Dispatch({ items, setItems, equipment, contractors, rentals = [], backendMode = false, onCreate, onStatusChange }) {
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ equipmentName: '', contractorName: '', site: '', scheduledDate: '', driver: '' })
  const steps = backendMode ? ['PENDING', 'DISPATCHED', 'IN_USE', 'COMPLETED'] : ['PENDING', 'IN_TRANSIT', 'DELIVERED']

  const create = async event => {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      if (backendMode) {
        const selectedEquipment = equipment.find(item => item.name === form.equipmentName)
        const selectedContractor = contractors.find(item => item.name === form.contractorName)
        const matches = rentals.filter(rental => (
          String(rental.equipmentId) === String(selectedEquipment?.id) &&
          String(rental.contractorId) === String(selectedContractor?.id) &&
          !['COMPLETED', 'CANCELLED', 'REJECTED'].includes(String(rental.status).toUpperCase()) &&
          rental.startDate <= form.scheduledDate && form.scheduledDate <= rental.endDate
        ))
        if (!selectedEquipment || !selectedContractor || matches.length !== 1) {
          throw new Error('Dispatch needs exactly one active rental for the selected equipment and contractor on that date.')
        }
        await onCreate({
          equipmentId: selectedEquipment.id,
          rentalId: matches[0].id,
          site: form.site,
          scheduledDate: form.scheduledDate,
          driver: form.driver
        })
      } else {
        setItems(previous => [{ id: Date.now(), ...form, status: 'PENDING' }, ...previous])
      }
      setOpen(false)
      setForm({ equipmentName: '', contractorName: '', site: '', scheduledDate: '', driver: '' })
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Could not create this dispatch.')
    } finally {
      setSaving(false)
    }
  }

  const update = async (id, status) => {
    try {
      if (backendMode) await onStatusChange(id, status)
      else setItems(previous => previous.map(item => item.id === id ? { ...item, status } : item))
    } catch (requestError) {
      window.alert(requestError.response?.data?.message || requestError.message || 'Could not update dispatch status.')
    }
  }

  return <div className="page-stack"><div className="page-heading"><div><div className="eyebrow">FIELD OPERATIONS</div><h1>Dispatch operations</h1><p>Coordinate equipment movement from depot to construction sites.</p></div><button className="primary-button" onClick={() => { setError(''); setOpen(true) }}><Plus size={17}/> Create dispatch</button></div><div className="dispatch-cards">{items.map(dispatch=><div className="panel dispatch-card" key={dispatch.id}><div className="dispatch-card-top"><div className="dispatch-symbol large"><Truck size={21}/></div><Status value={dispatch.status}/></div><div className="eyebrow">DISPATCH #{dispatch.id}</div><h3>{dispatch.equipmentName}</h3><div className="dispatch-meta"><span><MapPin size={14}/>{dispatch.site}</span><span>Contractor: {dispatch.contractorName}</span><span>Driver: {dispatch.driver||'Not assigned'}</span><span>Scheduled: {dispatch.scheduledDate||'Not scheduled'}</span></div><div className="dispatch-progress">{steps.map((step,index)=><div key={step} className={steps.indexOf(dispatch.status)>=index?'step-done':''}><i/>{step.replace('_',' ')}</div>)}</div><div className="dispatch-controls"><label>Update status<select value={dispatch.status} onChange={event=>update(dispatch.id,event.target.value)}>{(backendMode?['PENDING','DISPATCHED','IN_USE','COMPLETED']:['PENDING','IN_TRANSIT','DELIVERED','CANCELLED']).map(status=><option key={status} value={status}>{status.replaceAll('_',' ').toLowerCase().replace(/\b\w/g,letter=>letter.toUpperCase())}</option>)}</select></label></div></div>)}{!items.length&&<div className="panel empty-state">No dispatch jobs yet. Create your first dispatch.</div>}</div>
    {open&&<Modal title="Create dispatch job" onClose={()=>setOpen(false)}><form className="form-grid" onSubmit={create}><label className="field-wide">Equipment<select required value={form.equipmentName} onChange={event=>setForm({...form,equipmentName:event.target.value})}><option value="">Select equipment</option>{equipment.map(item=><option key={item.id} value={item.name}>{item.name}</option>)}</select></label><label className="field-wide">Contractor<select required value={form.contractorName} onChange={event=>setForm({...form,contractorName:event.target.value})}><option value="">Select contractor</option>{contractors.map(contractor=><option key={contractor.id} value={contractor.name}>{contractor.name}</option>)}</select></label><label className="field-wide">Construction site<input required value={form.site} onChange={event=>setForm({...form,site:event.target.value})} placeholder="Project/site location"/></label><label>Scheduled date<input type="date" required value={form.scheduledDate} onChange={event=>setForm({...form,scheduledDate:event.target.value})}/></label><label>Driver name<input required value={form.driver} onChange={event=>setForm({...form,driver:event.target.value})}/></label>{error&&<div className="form-error field-wide" role="alert">{error}</div>}<div className="modal-actions"><button type="button" className="secondary-button" onClick={()=>setOpen(false)}>Cancel</button><button className="primary-button" disabled={saving}>{saving?'Saving…':'Create dispatch'}</button></div></form></Modal>}
  </div>
}
