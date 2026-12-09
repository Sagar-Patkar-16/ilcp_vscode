import { daysUntil } from '@/lib/format'
import type { HistoryEntry } from '@/components/ilcp/ops/ops-shared'

export const COLUMN_STAGES = ['Registered', 'Qualification', 'In use', 'Maintenance / expiry review', 'Retired'] as const
export const COLUMN_STATUSES = ['Registered', 'Under qualification', 'In use', 'Maintenance', 'Quarantined', 'Retired'] as const
export const QUALIFICATION_STATUSES = ['Pending', 'Qualified', 'Requalification due', 'Failed'] as const
export const COLUMN_TYPES = ['HPLC', 'UPLC', 'GC'] as const
export const COLUMN_MANUFACTURERS = ['Chromacore Separations', 'Waters', 'Agilent', 'Phenomenex', 'Restek'] as const

export type ColumnStatus = (typeof COLUMN_STATUSES)[number]
export type QualificationStatus = (typeof QUALIFICATION_STATUSES)[number]
export type PerfResult = 'Pass' | 'Marginal' | 'Fail'

export type MethodLink = { id: string; title: string; product: string; linkedOn: string; primary: boolean }
export type UsageEntry = { date: string; analyst: string; method: string; reference: string; injections: number; hours: number; pressure: number; remarks?: string }
export type PerformanceCheck = { date: string; plates: number; tailing: number; resolution: number; pressure: number; result: PerfResult; by: string }
export type MaintenanceEntry = { date: string; type: 'Flushing' | 'Regeneration' | 'Frit replacement' | 'Storage solvent change' | 'Inspection'; by: string; description: string; outcome: string }
export type QualificationEntry = { date: string; type: 'Initial' | 'Periodic' | 'Post-maintenance'; protocol: string; result: 'Pass' | 'Fail'; approvedBy: string }
export type Retirement = { date: string; reason: string; requestedBy: string; approvedBy: string; disposal: string; finalInjections: number }

export type Column = {
  id: string
  serialNumber: string
  type: (typeof COLUMN_TYPES)[number]
  chemistry: string
  manufacturer: string
  partNumber: string
  dimensions: string
  particleSize: string
  purchaseDate: string
  installDate?: string
  expiryDate: string
  injectionCount: number
  injectionLimit: number
  usageHours: number
  qualificationStatus: QualificationStatus
  status: ColumnStatus
  stage: number
  instrumentId?: string
  location: string
  custodian: string
  methods: MethodLink[]
  usage: UsageEntry[]
  performance: PerformanceCheck[]
  maintenance: MaintenanceEntry[]
  qualifications: QualificationEntry[]
  retirement?: Retirement
  history: HistoryEntry[]
}

export const METHODS = [
  { id: 'MTH-ASY-012', title: 'Assay of Paracetamol Tablets by HPLC', product: 'Paracetamol 500 mg Tablets' },
  { id: 'MTH-RS-018', title: 'Related substances in Metformin HCl', product: 'Metformin HCl 850 mg Tablets' },
  { id: 'MTH-DIS-004', title: 'Dissolution assay of Amlodipine Besylate', product: 'Amlodipine 5 mg Tablets' },
  { id: 'MTH-RSV-002', title: 'Residual solvents by GC-HS (ICH Q3C)', product: 'Multiple APIs' },
  { id: 'MTH-ASY-027', title: 'Assay of Atorvastatin Calcium by UPLC', product: 'Atorvastatin 20 mg Tablets' },
] as const

export const columns: Column[] = [
  {
    id: 'COL-HP-0118',
    serialNumber: 'CC18-2309-55172',
    type: 'HPLC',
    chemistry: 'C18 (end-capped)',
    manufacturer: 'Chromacore Separations',
    partNumber: 'CC-C18-4615-5',
    dimensions: '150 × 4.6 mm',
    particleSize: '5 µm',
    purchaseDate: '2026-02-18',
    installDate: '2026-03-04',
    expiryDate: '2027-03-03',
    injectionCount: 1642,
    injectionLimit: 2500,
    usageHours: 486,
    qualificationStatus: 'Qualified',
    status: 'In use',
    stage: 2,
    instrumentId: 'EQ-HPLC-007',
    location: 'QC Lab 2 · Column cabinet B, slot 4',
    custodian: 'Priya Nair',
    methods: [
      { id: 'MTH-ASY-012', title: 'Assay of Paracetamol Tablets by HPLC', product: 'Paracetamol 500 mg Tablets', linkedOn: '2026-03-06', primary: true },
      { id: 'MTH-DIS-004', title: 'Dissolution assay of Amlodipine Besylate', product: 'Amlodipine 5 mg Tablets', linkedOn: '2026-05-20', primary: false },
    ],
    usage: [
      { date: '2026-10-12', analyst: 'Priya Nair', method: 'MTH-ASY-012', reference: 'SMP-26-0142', injections: 24, hours: 6.5, pressure: 182, remarks: 'System suitability passed' },
      { date: '2026-10-09', analyst: 'Rahul Verma', method: 'MTH-DIS-004', reference: 'SMP-26-0137', injections: 36, hours: 9, pressure: 179 },
      { date: '2026-10-06', analyst: 'Priya Nair', method: 'MTH-ASY-012', reference: 'SMP-26-0131', injections: 18, hours: 4.5, pressure: 181 },
      { date: '2026-10-01', analyst: 'Anita Desai', method: 'MTH-ASY-012', reference: 'SMP-26-0125', injections: 22, hours: 5.5, pressure: 184, remarks: 'Slight pressure rise, flushed after run' },
    ],
    performance: [
      { date: '2026-03-05', plates: 12850, tailing: 1.08, resolution: 3.4, pressure: 168, result: 'Pass', by: 'Priya Nair' },
      { date: '2026-06-10', plates: 12210, tailing: 1.12, resolution: 3.2, pressure: 174, result: 'Pass', by: 'Rahul Verma' },
      { date: '2026-09-08', plates: 11480, tailing: 1.18, resolution: 3.0, pressure: 180, result: 'Pass', by: 'Priya Nair' },
    ],
    maintenance: [
      { date: '2026-07-14', type: 'Flushing', by: 'Rahul Verma', description: 'Flushed 30 CV 90% acetonitrile after buffer runs', outcome: 'Back-pressure returned to 172 bar' },
      { date: '2026-10-01', type: 'Flushing', by: 'Anita Desai', description: 'Flushed 20 CV water then 20 CV methanol', outcome: 'Back-pressure 179 bar' },
    ],
    qualifications: [{ date: '2026-03-05', type: 'Initial', protocol: 'QP-COL-001 rev 3', result: 'Pass', approvedBy: 'Dr. Meera Iyer' }],
    history: [
      { at: '2026-02-18T10:20:00Z', actor: 'Sanjay Kulkarni', action: 'Column received and registered', detail: 'GRN-26-0211 · CoA verified' },
      { at: '2026-03-05T15:00:00Z', actor: 'Dr. Meera Iyer', action: 'Initial qualification approved', detail: 'Plates 12,850 · Tailing 1.08' },
      { at: '2026-03-06T09:00:00Z', actor: 'Priya Nair', action: 'Linked to MTH-ASY-012 (primary)' },
      { at: '2026-09-08T11:30:00Z', actor: 'Priya Nair', action: 'Periodic performance check passed' },
    ],
  },
  {
    id: 'COL-HP-0124',
    serialNumber: 'PX-C8-2211-08341',
    type: 'HPLC',
    chemistry: 'C8',
    manufacturer: 'Phenomenex',
    partNumber: '00G-4249-E0',
    dimensions: '250 × 4.6 mm',
    particleSize: '5 µm',
    purchaseDate: '2025-10-22',
    installDate: '2025-11-03',
    expiryDate: '2026-11-02',
    injectionCount: 2310,
    injectionLimit: 2500,
    usageHours: 812,
    qualificationStatus: 'Requalification due',
    status: 'In use',
    stage: 3,
    instrumentId: 'EQ-HPLC-011',
    location: 'QC Lab 2 · On instrument EQ-HPLC-011',
    custodian: 'Rahul Verma',
    methods: [{ id: 'MTH-RS-018', title: 'Related substances in Metformin HCl', product: 'Metformin HCl 850 mg Tablets', linkedOn: '2025-11-05', primary: true }],
    usage: [
      { date: '2026-10-10', analyst: 'Rahul Verma', method: 'MTH-RS-018', reference: 'SMP-26-0139', injections: 42, hours: 14, pressure: 214, remarks: 'Resolution between imp. B and C at 1.9' },
      { date: '2026-10-03', analyst: 'Rahul Verma', method: 'MTH-RS-018', reference: 'SMP-26-0128', injections: 40, hours: 13.5, pressure: 211 },
    ],
    performance: [
      { date: '2025-11-04', plates: 15400, tailing: 1.05, resolution: 2.8, pressure: 188, result: 'Pass', by: 'Rahul Verma' },
      { date: '2026-05-12', plates: 13920, tailing: 1.21, resolution: 2.3, pressure: 201, result: 'Pass', by: 'Rahul Verma' },
      { date: '2026-10-08', plates: 11760, tailing: 1.42, resolution: 1.9, pressure: 213, result: 'Marginal', by: 'Anita Desai' },
    ],
    maintenance: [{ date: '2026-08-02', type: 'Regeneration', by: 'Rahul Verma', description: 'Reverse-flushed per manufacturer guide', outcome: 'Partial recovery of plate count' }],
    qualifications: [{ date: '2025-11-04', type: 'Initial', protocol: 'QP-COL-001 rev 3', result: 'Pass', approvedBy: 'Dr. Meera Iyer' }],
    history: [
      { at: '2025-10-22T09:00:00Z', actor: 'Sanjay Kulkarni', action: 'Column registered' },
      { at: '2025-11-04T16:00:00Z', actor: 'Dr. Meera Iyer', action: 'Initial qualification approved' },
      { at: '2026-10-08T12:10:00Z', actor: 'Anita Desai', action: 'Performance check marginal', detail: 'Resolution 1.9 against limit ≥ 2.0 for imp. B/C' },
      { at: '2026-10-08T12:30:00Z', actor: 'System', action: 'Expiry and injection-limit alert raised' },
    ],
  },
  {
    id: 'COL-UP-0042',
    serialNumber: 'WT-BEH-2608-11902',
    type: 'UPLC',
    chemistry: 'BEH C18',
    manufacturer: 'Waters',
    partNumber: '186002350',
    dimensions: '100 × 2.1 mm',
    particleSize: '1.7 µm',
    purchaseDate: '2026-09-29',
    expiryDate: '2027-10-05',
    injectionCount: 12,
    injectionLimit: 3000,
    usageHours: 3,
    qualificationStatus: 'Pending',
    status: 'Under qualification',
    stage: 1,
    instrumentId: 'EQ-UPLC-002',
    location: 'QC Lab 3 · On instrument EQ-UPLC-002',
    custodian: 'Anita Desai',
    methods: [{ id: 'MTH-ASY-027', title: 'Assay of Atorvastatin Calcium by UPLC', product: 'Atorvastatin 20 mg Tablets', linkedOn: '2026-10-06', primary: true }],
    usage: [{ date: '2026-10-07', analyst: 'Anita Desai', method: 'MTH-ASY-027', reference: 'QP-COL-001 run 1', injections: 12, hours: 3, pressure: 612, remarks: 'Qualification injections' }],
    performance: [{ date: '2026-10-07', plates: 18900, tailing: 1.04, resolution: 4.1, pressure: 612, result: 'Pass', by: 'Anita Desai' }],
    maintenance: [],
    qualifications: [],
    history: [
      { at: '2026-09-29T10:00:00Z', actor: 'Sanjay Kulkarni', action: 'Column registered' },
      { at: '2026-10-07T14:00:00Z', actor: 'Anita Desai', action: 'Qualification injections recorded', detail: 'Awaiting QA approval of QP-COL-001 report' },
    ],
  },
  {
    id: 'COL-GC-0007',
    serialNumber: 'RX-5MS-2401-30551',
    type: 'GC',
    chemistry: 'DB-624 (6% cyanopropylphenyl)',
    manufacturer: 'Restek',
    partNumber: '10969',
    dimensions: '30 m × 0.32 mm',
    particleSize: '1.8 µm film',
    purchaseDate: '2026-01-11',
    installDate: '2026-01-20',
    expiryDate: '2027-01-19',
    injectionCount: 940,
    injectionLimit: 2000,
    usageHours: 610,
    qualificationStatus: 'Qualified',
    status: 'In use',
    stage: 2,
    instrumentId: 'EQ-GC-004',
    location: 'QC Lab 1 · On instrument EQ-GC-004',
    custodian: 'Vikram Singh',
    methods: [{ id: 'MTH-RSV-002', title: 'Residual solvents by GC-HS (ICH Q3C)', product: 'Multiple APIs', linkedOn: '2026-01-22', primary: true }],
    usage: [
      { date: '2026-10-11', analyst: 'Vikram Singh', method: 'MTH-RSV-002', reference: 'SMP-26-0140', injections: 16, hours: 11, pressure: 9 },
      { date: '2026-10-04', analyst: 'Vikram Singh', method: 'MTH-RSV-002', reference: 'SMP-26-0129', injections: 14, hours: 10, pressure: 9 },
    ],
    performance: [{ date: '2026-07-20', plates: 98000, tailing: 1.1, resolution: 2.6, pressure: 9, result: 'Pass', by: 'Vikram Singh' }],
    maintenance: [{ date: '2026-06-15', type: 'Inspection', by: 'Vikram Singh', description: 'Trimmed 30 cm from inlet end, replaced liner', outcome: 'Peak shape restored' }],
    qualifications: [{ date: '2026-01-21', type: 'Initial', protocol: 'QP-COL-002 rev 1', result: 'Pass', approvedBy: 'Dr. Meera Iyer' }],
    history: [
      { at: '2026-01-11T10:00:00Z', actor: 'Sanjay Kulkarni', action: 'Column registered' },
      { at: '2026-01-21T15:00:00Z', actor: 'Dr. Meera Iyer', action: 'Initial qualification approved' },
    ],
  },
  {
    id: 'COL-HP-0097',
    serialNumber: 'AG-ZX-2412-77310',
    type: 'HPLC',
    chemistry: 'Phenyl-Hexyl',
    manufacturer: 'Agilent',
    partNumber: '959990-912',
    dimensions: '150 × 4.6 mm',
    particleSize: '3.5 µm',
    purchaseDate: '2025-12-02',
    installDate: '2025-12-10',
    expiryDate: '2026-12-09',
    injectionCount: 1180,
    injectionLimit: 2000,
    usageHours: 402,
    qualificationStatus: 'Requalification due',
    status: 'Maintenance',
    stage: 3,
    location: 'QC Lab 2 · Column cabinet A, slot 1',
    custodian: 'Priya Nair',
    methods: [{ id: 'MTH-DIS-004', title: 'Dissolution assay of Amlodipine Besylate', product: 'Amlodipine 5 mg Tablets', linkedOn: '2025-12-12', primary: false }],
    usage: [{ date: '2026-09-28', analyst: 'Priya Nair', method: 'MTH-DIS-004', reference: 'SMP-26-0119', injections: 30, hours: 8, pressure: 246, remarks: 'High back-pressure, run aborted after 30 injections' }],
    performance: [{ date: '2026-09-28', plates: 8900, tailing: 1.65, resolution: 1.6, pressure: 246, result: 'Fail', by: 'Priya Nair' }],
    maintenance: [{ date: '2026-09-30', type: 'Frit replacement', by: 'Rahul Verma', description: 'Inlet frit replaced, column back-flushed', outcome: 'Pending post-maintenance requalification' }],
    qualifications: [{ date: '2025-12-11', type: 'Initial', protocol: 'QP-COL-001 rev 3', result: 'Pass', approvedBy: 'Dr. Meera Iyer' }],
    history: [
      { at: '2025-12-02T10:00:00Z', actor: 'Sanjay Kulkarni', action: 'Column registered' },
      { at: '2026-09-28T16:00:00Z', actor: 'Priya Nair', action: 'Performance check failed', detail: 'Moved to maintenance, removed from routine use' },
      { at: '2026-09-30T11:00:00Z', actor: 'Rahul Verma', action: 'Frit replaced' },
    ],
  },
  {
    id: 'COL-HP-0063',
    serialNumber: 'CC18-2402-40118',
    type: 'HPLC',
    chemistry: 'C18 (end-capped)',
    manufacturer: 'Chromacore Separations',
    partNumber: 'CC-C18-2546-5',
    dimensions: '250 × 4.6 mm',
    particleSize: '5 µm',
    purchaseDate: '2024-11-05',
    installDate: '2024-11-12',
    expiryDate: '2025-11-11',
    injectionCount: 2496,
    injectionLimit: 2500,
    usageHours: 930,
    qualificationStatus: 'Failed',
    status: 'Retired',
    stage: 4,
    location: 'Retired — disposed',
    custodian: 'Rahul Verma',
    methods: [{ id: 'MTH-ASY-012', title: 'Assay of Paracetamol Tablets by HPLC', product: 'Paracetamol 500 mg Tablets', linkedOn: '2024-11-14', primary: true }],
    usage: [],
    performance: [{ date: '2025-08-19', plates: 7400, tailing: 1.9, resolution: 1.4, pressure: 262, result: 'Fail', by: 'Rahul Verma' }],
    maintenance: [{ date: '2025-08-20', type: 'Regeneration', by: 'Rahul Verma', description: 'Regeneration attempted per vendor protocol', outcome: 'No recovery' }],
    qualifications: [
      { date: '2024-11-13', type: 'Initial', protocol: 'QP-COL-001 rev 2', result: 'Pass', approvedBy: 'Dr. Meera Iyer' },
      { date: '2025-08-21', type: 'Post-maintenance', protocol: 'QP-COL-001 rev 3', result: 'Fail', approvedBy: 'Dr. Meera Iyer' },
    ],
    retirement: { date: '2025-08-25', reason: 'Failed post-maintenance requalification; injection count near limit', requestedBy: 'Rahul Verma', approvedBy: 'Dr. Meera Iyer', disposal: 'Disposed as chemical-contaminated lab waste (WD-25-0412)', finalInjections: 2496 },
    history: [
      { at: '2024-11-05T10:00:00Z', actor: 'Sanjay Kulkarni', action: 'Column registered' },
      { at: '2025-08-21T15:00:00Z', actor: 'Dr. Meera Iyer', action: 'Requalification failed' },
      { at: '2025-08-25T12:00:00Z', actor: 'Dr. Meera Iyer', action: 'Retirement approved', detail: 'Disposed under WD-25-0412' },
    ],
  },
]

export function getColumn(id: string) {
  return columns.find((c) => c.id === id)
}

export type ColumnAlert = { column: Column; kind: 'Expired' | 'Expiring' | 'Injection limit' | 'Requalification due' | 'Performance'; detail: string; tone: 'danger' | 'warning' }

export function columnAlerts(): ColumnAlert[] {
  const out: ColumnAlert[] = []
  for (const c of columns) {
    if (c.status === 'Retired') continue
    const days = daysUntil(c.expiryDate)
    if (days < 0) out.push({ column: c, kind: 'Expired', detail: `Expired ${-days} days ago`, tone: 'danger' })
    else if (days <= 60) out.push({ column: c, kind: 'Expiring', detail: `Expires in ${days} days`, tone: 'warning' })
    if (c.injectionCount / c.injectionLimit >= 0.9) out.push({ column: c, kind: 'Injection limit', detail: `${c.injectionCount} of ${c.injectionLimit} injections`, tone: 'danger' })
    if (c.qualificationStatus === 'Requalification due') out.push({ column: c, kind: 'Requalification due', detail: 'Requalification required before further use', tone: 'warning' })
    const last = c.performance.at(-1)
    if (last && last.result !== 'Pass') out.push({ column: c, kind: 'Performance', detail: `Last check ${last.result.toLowerCase()} · Rs ${last.resolution}`, tone: last.result === 'Fail' ? 'danger' : 'warning' })
  }
  return out
}
