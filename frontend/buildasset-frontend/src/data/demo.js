export const seed = {
  equipment: [
    { id: 1, name: 'CAT 320D Excavator', category: 'Excavator', serialNumber: 'CAT-320-001', location: 'Vijayawada Site', dailyRate: 12500, status: 'AVAILABLE' },
    { id: 2, name: 'JCB 3DX Backhoe Loader', category: 'Backhoe Loader', serialNumber: 'JCB-3DX-014', location: 'Guntur Yard', dailyRate: 8500, status: 'RENTED' },
    { id: 3, name: 'Tata Hitachi ZAXIS 140', category: 'Excavator', serialNumber: 'TH-ZX-140-08', location: 'Amaravati Site', dailyRate: 11000, status: 'AVAILABLE' },
    { id: 4, name: 'ACE Hydra Crane 14XW', category: 'Crane', serialNumber: 'ACE-HY-022', location: 'Central Depot', dailyRate: 15000, status: 'MAINTENANCE' },
    { id: 5, name: 'Volvo FMX Tipper', category: 'Tipper', serialNumber: 'VOL-FMX-032', location: 'Vijayawada Site', dailyRate: 9500, status: 'AVAILABLE' },
    { id: 6, name: 'Komatsu PC210 Excavator', category: 'Excavator', serialNumber: 'KOM-PC-210', location: 'Tenali Yard', dailyRate: 13500, status: 'DISPATCHED' }
  ],
  contractors: [
    { id: 1, name: 'Ramesh Infra Projects', contactPerson: 'Ramesh Kumar', email: 'ramesh@infra.example', phone: '+91 98765 43210', site: 'Amaravati' },
    { id: 2, name: 'Sri Lakshmi Constructions', contactPerson: 'S. Prasad', email: 'prasad@slc.example', phone: '+91 98765 12340', site: 'Vijayawada' },
    { id: 3, name: 'MetroBuild Engineering', contactPerson: 'Anil Varma', email: 'anil@metrobuild.example', phone: '+91 91234 56780', site: 'Guntur' }
  ],
  rentals: [
    { id: 1001, contractorName: 'Ramesh Infra Projects', equipmentName: 'CAT 320D Excavator', startDate: '2026-11-25', endDate: '2026-11-30', duration: 6, totalCost: 75000, status: 'ACTIVE' },
    { id: 1002, contractorName: 'Sri Lakshmi Constructions', equipmentName: 'JCB 3DX Backhoe Loader', startDate: '2026-11-20', endDate: '2026-11-27', duration: 8, totalCost: 68000, status: 'COMPLETED' }
  ],
  dispatch: [
    { id: 501, equipmentName: 'Komatsu PC210 Excavator', contractorName: 'MetroBuild Engineering', site: 'Tenali Highway Project', scheduledDate: '2026-11-29', status: 'IN_TRANSIT', driver: 'Suresh' },
    { id: 502, equipmentName: 'CAT 320D Excavator', contractorName: 'Ramesh Infra Projects', site: 'Amaravati Phase 2', scheduledDate: '2026-11-30', status: 'PENDING', driver: 'Not assigned' }
  ],
  maintenance: [
    { id: 701, equipmentName: 'ACE Hydra Crane 14XW', type: 'Hydraulic inspection', dueDate: '2026-11-30', status: 'SCHEDULED' },
    { id: 702, equipmentName: 'JCB 3DX Backhoe Loader', type: 'Engine oil service', dueDate: '2026-12-04', status: 'SCHEDULED' }
  ]
}

export function readStore(key) {
  const saved = localStorage.getItem(`buildasset_${key}`)
  if (saved) {
    try { return JSON.parse(saved) } catch { /* use seed */ }
  }
  return structuredClone(seed[key] || [])
}
export function writeStore(key, value) {
  localStorage.setItem(`buildasset_${key}`, JSON.stringify(value))
}
