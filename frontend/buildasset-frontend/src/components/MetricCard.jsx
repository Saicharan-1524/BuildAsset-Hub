import { ArrowUpRight } from 'lucide-react'
export default function MetricCard({label,value,sub,icon:Icon,tone='blue'}) {
  return <div className="metric-card"><div className="metric-top"><span>{label}</span><div className={`metric-icon ${tone}`}><Icon size={19}/></div></div><div className="metric-value">{value}</div><div className="metric-sub">{sub}<ArrowUpRight size={13}/></div></div>
}
