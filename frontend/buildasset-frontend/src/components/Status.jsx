export default function Status({value}) {
  const v = String(value||'UNKNOWN').toUpperCase().replaceAll('_',' ')
  const cls = v.includes('AVAILABLE')||v==='COMPLETED'||v==='DELIVERED' ? 'green' : v.includes('MAINTENANCE')||v==='CANCELLED' ? 'red' : v==='PENDING'||v==='SCHEDULED' ? 'amber' : 'blue'
  return <span className={`status ${cls}`}><i/>{v.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase())}</span>
}
