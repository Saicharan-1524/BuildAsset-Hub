import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import api, { endpoints } from '../services/api'
import { CalendarCheck, Construction, Truck, Wrench, ArrowUpRight, CircleCheck, Users } from 'lucide-react'
import MetricCard from '../components/MetricCard'

export default function Monitoring({ data }) {
  const [userCount, setUserCount] = useState(null)
  useEffect(() => {
    let active = true
    api.get(`${endpoints.auth}/users`).then(response => {
      const rows = Array.isArray(response.data) ? response.data : Array.isArray(response.data?.content) ? response.data.content : Array.isArray(response.data?.data) ? response.data.data : null
      const count = typeof response.data === 'number' ? response.data : response.data?.count ?? response.data?.totalUsers ?? rows?.length
      if (active && Number.isFinite(Number(count))) setUserCount(Number(count))
    }).catch(error => console.warn('Registered user count endpoint is not available:', error.response?.status || error.message))
    return () => { active = false }
  }, [])
  const activeRentals = data.rentals.filter(item => ['ACTIVE', 'BOOKED', 'IN_PROGRESS'].includes(String(item.status).toUpperCase())).length
  const pendingDispatch = data.dispatch.filter(item => item.status === 'PENDING').length
  const maintenance = data.maintenance.length
  const areas = [
    { name: 'Equipment inventory', detail: `${data.equipment.length} assets in the workspace`, to: '/equipment', icon: Construction },
    { name: 'Contractor directory', detail: `${data.contractors.length} registered contractors`, to: '/contractors', icon: CircleCheck },
    { name: 'Rental operations', detail: `${activeRentals} active rentals`, to: '/rentals', icon: CalendarCheck },
    { name: 'Dispatch queue', detail: `${pendingDispatch} jobs awaiting dispatch`, to: '/dispatch', icon: Truck },
    { name: 'Maintenance records', detail: `${maintenance} recorded service jobs`, to: '/maintenance', icon: Wrench }
  ]

  return <div className="page-stack">
    <div className="page-heading"><div><div className="eyebrow">ADMIN CONTROL CENTER</div><h1>Operations monitoring</h1><p>Current activity across the BuildAsset workspace.</p></div><span className="monitoring-indicator"><i /> Workspace snapshot</span></div>
    <div className="metrics-grid">
      <MetricCard label="Registered users" value={userCount == null ? '—' : userCount} sub={userCount == null ? 'User count endpoint unavailable' : 'Accounts in the system'} icon={Users} tone="purple" />
      <MetricCard label="Equipment assets" value={data.equipment.length} sub="Tracked in inventory" icon={Construction} tone="blue" />
      <MetricCard label="Active rentals" value={activeRentals} sub="Currently on hire" icon={CalendarCheck} tone="green" />
      <MetricCard label="Pending dispatch" value={pendingDispatch} sub="Awaiting dispatch" icon={Truck} tone="orange" />
      <MetricCard label="Maintenance jobs" value={maintenance} sub="Recorded service jobs" icon={Wrench} tone="purple" />
    </div>
    <section className="panel monitoring-panel">
      <div className="panel-heading"><div><h3>Service activity</h3><p>Records available in each operational area</p></div></div>
      <div className="monitoring-list">{areas.map(({ name, detail, to, icon: Icon }) => <Link className="monitoring-row" to={to} key={to}>
        <span className="monitoring-icon"><Icon size={17} /></span><span className="monitoring-copy"><b>{name}</b><small>{detail}</small></span><span className="monitoring-link">Open <ArrowUpRight size={14} /></span>
      </Link>)}</div>
    </section>
  </div>
}
