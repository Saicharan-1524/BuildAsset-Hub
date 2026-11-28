import { useMemo } from 'react'
import { CalendarDays, CalendarCheck, Clock3, CircleCheck, ArrowUpRight, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import MetricCard from '../components/MetricCard'
import Status from '../components/Status'
import { useAuth } from '../context/AuthContext'

const isClosed = status => ['COMPLETED', 'CANCELLED', 'REJECTED'].includes(String(status || '').toUpperCase())

export default function Dashboard({ data }) {
  const { user } = useAuth()
  const rentals = data.rentals
  const today = new Date().toISOString().slice(0, 10)
  const active = rentals.filter(item => ['ACTIVE', 'BOOKED', 'IN_PROGRESS'].includes(String(item.status).toUpperCase()))
  const upcoming = rentals.filter(item => item.startDate > today && !isClosed(item.status))
  const completed = rentals.filter(item => String(item.status).toUpperCase() === 'COMPLETED')
  const trend = useMemo(() => {
    const now = new Date()
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + index)
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
      return { day: date.toLocaleDateString('en-IN', { weekday: 'short' }), key, rentals: 0 }
    })
    const byDate = new Map(days.map(day => [day.key, day]))
    rentals.forEach(item => {
      const day = byDate.get(String(item.startDate || '').slice(0, 10))
      if (day) day.rentals += 1
    })
    return days
  }, [rentals])

  const greeting = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 17 ? 'Good afternoon' : 'Good evening'
  const displayName = user?.name || user?.username || 'there'
  const currentDate = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }).toUpperCase()

  return <div className="page-stack">
    <div className="welcome-row"><div><div className="eyebrow">{currentDate}</div><h1>{greeting}, {displayName} <span>✦</span></h1><p>View your rental bookings and upcoming hire periods.</p></div><Link to="/rentals" className="primary-button"><Plus size={17}/> Create rental</Link></div>
    <div className="metrics-grid">
      <MetricCard label="Total bookings" value={rentals.length} sub="Rental records" icon={CalendarDays} tone="blue" />
      <MetricCard label="Active rentals" value={active.length} sub="Currently on hire" icon={CalendarCheck} tone="green" />
      <MetricCard label="Upcoming rentals" value={upcoming.length} sub="Scheduled to start" icon={Clock3} tone="orange" />
      <MetricCard label="Completed rentals" value={completed.length} sub="Finished hire periods" icon={CircleCheck} tone="purple" />
    </div>
    <section className="panel chart-panel"><div className="panel-heading"><div><h3>Rental activity</h3><p>Bookings by start date over the last seven days</p></div><span className="chart-period">LAST 7 DAYS <ArrowUpRight size={14}/></span></div><div className="chart-area"><ResponsiveContainer width="100%" height="100%"><AreaChart data={trend} margin={{ top: 12, right: 8, left: -22, bottom: 0 }}><defs><linearGradient id="rentalFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#e58b32" stopOpacity={0.25}/><stop offset="95%" stopColor="#e58b32" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f3"/><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#8994a2', fontSize: 12 }}/><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#8994a2', fontSize: 12 }}/><Tooltip/><Area type="monotone" dataKey="rentals" stroke="#df852e" strokeWidth={2.5} fill="url(#rentalFill)"/></AreaChart></ResponsiveContainer></div></section>
    <section className="panel"><div className="panel-heading"><div><h3>Recent rentals</h3><p>Your latest booking activity</p></div><Link to="/rentals" className="text-link">View all <ArrowUpRight size={14}/></Link></div><div className="table-wrap"><table><thead><tr><th>RENTAL ID</th><th>EQUIPMENT</th><th>START DATE</th><th>END DATE</th><th>TOTAL COST</th><th>STATUS</th></tr></thead><tbody>{rentals.slice(0, 5).map(item => <tr key={item.id}><td className="id-cell">#RA-{item.id}</td><td>{item.equipmentName}</td><td>{item.startDate}</td><td>{item.endDate}</td><td className="money-cell">₹{Number(item.totalCost || 0).toLocaleString('en-IN')}</td><td><Status value={item.status}/></td></tr>)}{!rentals.length&&<tr><td colSpan="6" className="empty-state">No rentals created yet.</td></tr>}</tbody></table></div></section>
  </div>
}
