import { useCallback, useEffect, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Equipment from './pages/Equipment'
import Contractors from './pages/Contractors'
import Rentals from './pages/Rentals'
import Dispatch from './pages/Dispatch'
import Maintenance from './pages/Maintenance'
import Settings from './pages/Settings'
import Landing from './pages/Landing'
import Monitoring from './pages/Monitoring'
import Profile from './pages/Profile'
import Payments from './pages/Payments'
import api, { DEMO_MODE, endpoints } from './services/api'
import { readStore, writeStore } from './data/demo'
import { getHomePath, isAdminRole, useAuth } from './context/AuthContext'

const emptyData = () => ({ equipment: [], contractors: [], rentals: [], dispatch: [], maintenance: [] })
const isClosed = status => ['COMPLETED', 'CANCELLED', 'REJECTED'].includes(String(status || '').toUpperCase())
const sameId = (left, right) => String(left) === String(right)

function listFromResponse(data) {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.content)) return data.content
  if (Array.isArray(data?.data)) return data.data
  return []
}

function fromBackend(key, record, related) {
  if (!record || typeof record !== 'object') return record
  if (key === 'equipment') {
    return { ...record, category: record.type || record.category || '', serialNumber: record.serialNumber || '' }
  }
  if (key === 'contractors') {
    return {
      ...record,
      name: record.companyName || record.name || '',
      contactPerson: record.companyName ? record.name || '' : record.contactPerson || '',
      site: record.address || record.site || ''
    }
  }
  if (key === 'rentals') {
    const contractor = related.contractors.find(item => sameId(item.id, record.contractorId))
    const equipment = related.equipment.find(item => sameId(item.id, record.equipmentId))
    return {
      ...record,
      contractorName: contractor?.name || record.contractorName || '',
      equipmentName: equipment?.name || record.equipmentName || '',
      totalCost: record.totalAmount ?? record.totalCost ?? 0
    }
  }
  if (key === 'dispatch') {
    const rental = related.rentals.find(item => sameId(item.id, record.rentalId))
    const equipment = related.equipment.find(item => sameId(item.id, record.equipmentId))
    const contractor = related.contractors.find(item => sameId(item.id, rental?.contractorId))
    return {
      ...record,
      equipmentName: equipment?.name || record.equipmentName || '',
      contractorName: contractor?.name || record.contractorName || '',
      site: record.dispatchLocation || record.site || '',
      driver: record.assignedDriver || record.driver || '',
      scheduledDate: record.dispatchTime?.slice?.(0, 10) || record.scheduledDate || ''
    }
  }
  return record
}

function toBackend(key, item) {
  if (key === 'equipment') {
    return {
      name: item.name,
      type: item.category || item.type,
      status: item.status,
      location: item.location,
      dailyRate: Number(item.dailyRate)
    }
  }
  if (key === 'contractors') {
    return {
      name: item.contactPerson || item.name,
      companyName: item.name || item.companyName,
      phone: item.phone,
      email: item.email,
      address: item.site || item.address
    }
  }
  return item
}

function withRentalAvailability(equipment, rentals) {
  const occupiedIds = new Set(
    rentals.filter(rental => !isClosed(rental.status)).map(rental => String(rental.equipmentId))
  )
  return equipment.map(item => (
    occupiedIds.has(String(item.id)) && item.status === 'AVAILABLE'
      ? { ...item, status: 'RENTED' }
      : item
  ))
}

function Workspace() {
  const [data, setData] = useState(() => {
    if (!DEMO_MODE) return emptyData()
    return {
      equipment: readStore('equipment'),
      contractors: readStore('contractors'),
      rentals: readStore('rentals'),
      dispatch: readStore('dispatch'),
      maintenance: readStore('maintenance')
    }
  })
  const { user } = useAuth()
  const isAdmin = isAdminRole(user?.role)
  const backendMode = !DEMO_MODE

  useEffect(() => {
    if (DEMO_MODE) return undefined
    let active = true

    const loadCollection = async (key, path) => {
      try {
        const response = await api.get(path)
        return listFromResponse(response.data)
      } catch (error) {
        console.error(`Could not load ${key}`, error)
        return []
      }
    }

    const load = async () => {
      const [equipmentRows, contractorRows, rentalRows, dispatchRows] = await Promise.all([
        loadCollection('equipment', endpoints.equipment),
        loadCollection('contractors', endpoints.contractors),
        loadCollection('rentals', endpoints.rentals),
        loadCollection('dispatches', endpoints.dispatches)
      ])

      const equipment = equipmentRows.map(row => fromBackend('equipment', row, emptyData()))
      const contractors = contractorRows.map(row => fromBackend('contractors', row, emptyData()))
      const related = { ...emptyData(), equipment, contractors }
      const visibleRentalRows = isAdmin ? rentalRows : rentalRows.filter(row => row.userId == null || sameId(row.userId, user?.id))
      const rentals = visibleRentalRows.map(row => fromBackend('rentals', row, related))
      related.rentals = rentals
      const dispatch = dispatchRows.map(row => fromBackend('dispatch', row, related))

      if (active) {
        setData({
          equipment: withRentalAvailability(equipment, rentals),
          contractors,
          rentals,
          dispatch,
          maintenance: []
        })
      }
    }

    load()
    return () => { active = false }
  }, [user?.username, user?.role, user?.id])

  const update = useCallback((key, values) => {
    setData(previous => {
      const next = { ...previous, [key]: values }
      if (key === 'rentals' && backendMode) next.equipment = withRentalAvailability(previous.equipment, values)
      return next
    })
    if (DEMO_MODE) writeStore(key, values)
  }, [backendMode])

  const createRecord = useCallback(async (key, form) => {
    const response = await api.post(endpoints[key], toBackend(key, form))
    const raw = response.data && typeof response.data === 'object' ? response.data : { ...form, id: Date.now() }
    const item = fromBackend(key, raw, data)
    setData(previous => ({ ...previous, [key]: [item, ...previous[key]] }))
    return item
  }, [data])

  const updateRecord = useCallback(async (key, id, form) => {
    const response = await api.put(`${endpoints[key]}/${id}`, toBackend(key, form))
    const raw = response.data && typeof response.data === 'object' ? response.data : { ...form, id }
    const item = fromBackend(key, raw, data)
    setData(previous => ({ ...previous, [key]: previous[key].map(current => sameId(current.id, id) ? item : current) }))
    return item
  }, [data])

  const deleteRecord = useCallback(async (key, id) => {
    await api.delete(`${endpoints[key]}/${id}`)
    update(key, data[key].filter(item => !sameId(item.id, id)))
  }, [data, update])

  const crudProps = key => ({
    items: data[key],
    setItems: updater => update(key, typeof updater === 'function' ? updater(data[key]) : updater),
    backendMode,
    readOnly: backendMode && key === 'maintenance',
    onCreate: backendMode ? form => createRecord(key, form) : undefined,
    onUpdate: backendMode ? (id, form) => updateRecord(key, id, form) : undefined,
    onDelete: backendMode ? id => deleteRecord(key, id) : undefined
  })

  const createRental = async form => {
    const payload = {
      ...(form.contractorId ? { contractorId: Number(form.contractorId) } : {}),
      equipmentId: Number(form.equipmentId),
      ...(user?.id != null ? { userId: Number(user.id) } : {}),
      startDate: form.startDate,
      endDate: form.endDate,
      totalAmount: Number(form.totalAmount),
      status: 'BOOKED'
    }
    const response = await api.post(endpoints.rentals, payload)
    const saved = fromBackend('rentals', response.data, data)
    setData(previous => {
      const rentals = [saved, ...previous.rentals]
      return { ...previous, rentals, equipment: withRentalAvailability(previous.equipment, rentals) }
    })
    return saved
  }

  const createDispatch = async form => {
    const payload = {
      rentalId: Number(form.rentalId),
      equipmentId: Number(form.equipmentId),
      dispatchLocation: form.site,
      assignedDriver: form.driver,
      status: 'PENDING',
      dispatchTime: form.scheduledDate ? `${form.scheduledDate}T00:00:00` : null
    }
    const response = await api.post(endpoints.dispatches, payload)
    const saved = fromBackend('dispatch', response.data, data)
    setData(previous => ({ ...previous, dispatch: [saved, ...previous.dispatch] }))
    return saved
  }

  const updateDispatchStatus = async (id, status) => {
    const action = { DISPATCHED: 'start', IN_USE: 'in-use', COMPLETED: 'complete' }[status]
    if (!action) throw new Error('The backend does not support that dispatch status change.')
    const response = await api.put(`${endpoints.dispatches}/${id}/${action}`)
    const saved = fromBackend('dispatch', response.data, data)
    setData(previous => ({ ...previous, dispatch: previous.dispatch.map(item => sameId(item.id, id) ? saved : item) }))
    return saved
  }

  return <Layout><Routes>
    <Route path="/dashboard" element={isAdmin ? <Navigate to="/monitoring" replace /> : <Dashboard data={data} />} />
    <Route path="/monitoring" element={isAdmin ? <Monitoring data={data} /> : <Navigate to="/dashboard" replace />} />
    <Route path="/equipment" element={isAdmin ? <Equipment {...crudProps('equipment')} /> : <Navigate to="/dashboard" replace />} />
    <Route path="/contractors" element={isAdmin ? <Contractors {...crudProps('contractors')} /> : <Navigate to="/dashboard" replace />} />
    <Route path="/payments" element={!isAdmin ? <Payments rentals={data.rentals} /> : <Navigate to="/monitoring" replace />} />
    <Route path="/rentals" element={<Rentals {...crudProps('rentals')} equipment={data.equipment} contractors={data.contractors} rentals={data.rentals} backendMode={backendMode} onCreate={backendMode ? createRental : undefined} setEquipment={fn => update('equipment', typeof fn === 'function' ? fn(data.equipment) : fn)} />} />
    <Route path="/dispatch" element={isAdmin ? <Dispatch {...crudProps('dispatch')} equipment={data.equipment} contractors={data.contractors} rentals={data.rentals} backendMode={backendMode} onCreate={backendMode ? createDispatch : undefined} onStatusChange={backendMode ? updateDispatchStatus : undefined} /> : <Navigate to="/dashboard" replace />} />
    <Route path="/maintenance" element={isAdmin ? <Maintenance {...crudProps('maintenance')} /> : <Navigate to="/dashboard" replace />} />
    <Route path="/settings" element={<Settings />} />
    <Route path="/profile" element={<Profile />} />
    <Route path="*" element={<Navigate to={getHomePath(user)} replace />} />
  </Routes></Layout>
}

export default function App() {
  return <Routes>
    <Route path="/" element={<Landing />} />
    <Route path="/login" element={<Login />} />
    <Route path="/signup" element={<Register />} />
    <Route path="/register" element={<Navigate to="/signup" replace />} />
    <Route path="/*" element={<ProtectedRoute><Workspace /></ProtectedRoute>} />
  </Routes>
}
