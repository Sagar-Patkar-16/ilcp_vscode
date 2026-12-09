import { daysUntil } from '@/lib/format'
import type { HistoryEntry } from '@/components/ilcp/ops/ops-shared'

export const INVENTORY_CATEGORIES = ['Chemical', 'Reagent', 'Reference standard', 'Consumable'] as const
export const STOCK_STATUSES = ['In stock', 'Low stock', 'Out of stock', 'Expiring', 'Expired', 'Quarantined'] as const
export const INVENTORY_STAGES = ['Purchase / receipt', 'Storage', 'In use', 'Reorder', 'Expiry review'] as const
export const STORAGE_CONDITIONS = ['Ambient (15–25 °C)', 'Refrigerated (2–8 °C)', 'Frozen (≤ −20 °C)', 'Flammables cabinet', 'Desiccator'] as const
export const INVENTORY_UNITS = ['L', 'mL', 'kg', 'g', 'mg', 'Pack', 'Box', 'Each'] as const
export const INVENTORY_VENDORS = [
  { id: 'VEN-0012', name: 'Merck Life Science' },
  { id: 'VEN-0018', name: 'Thermo Fisher Scientific' },
  { id: 'VEN-0021', name: 'USP Reference Standards' },
  { id: 'VEN-0027', name: 'Chromacore Separations' },
  { id: 'VEN-0034', name: 'LabServe Consumables' },
] as const

export type InventoryCategory = (typeof INVENTORY_CATEGORIES)[number]
export type StockStatus = (typeof STOCK_STATUSES)[number]
export type MovementType = 'Receipt' | 'Issue' | 'Consumption' | 'Transfer' | 'Adjustment' | 'Disposal'

export type Receipt = { id: string; date: string; poNumber: string; batch: string; quantity: number; expiryDate: string; coa: boolean; receivedBy: string; condition: 'Acceptable' | 'Damaged' | 'Rejected' }
export type Movement = { date: string; type: MovementType; quantity: number; balance: number; by: string; reference: string; remarks?: string }
export type ReorderRequest = { id: string; raisedOn: string; quantity: number; status: 'Draft' | 'Requested' | 'PO raised' | 'Delivered'; poNumber?: string; expectedOn?: string }

export type Material = {
  id: string
  name: string
  category: InventoryCategory
  grade: string
  casNumber?: string
  catalogNumber: string
  quantity: number
  unit: string
  reorderLevel: number
  reorderQuantity: number
  batch: string
  expiryDate: string
  openedOn?: string
  vendorId: string
  vendorName: string
  location: string
  storage: string
  status: StockStatus
  stage: number
  owner: string
  hazard?: string
  receipts: Receipt[]
  movements: Movement[]
  reorder?: ReorderRequest
  history: HistoryEntry[]
}

export const materials: Material[] = [
  {
    id: 'INV-CH-0104',
    name: 'Acetonitrile, HPLC gradient grade',
    category: 'Chemical',
    grade: 'HPLC gradient',
    casNumber: '75-05-8',
    catalogNumber: '1.00030.4000',
    quantity: 6,
    unit: 'L',
    reorderLevel: 8,
    reorderQuantity: 16,
    batch: 'I1187430',
    expiryDate: '2027-08-31',
    openedOn: '2026-09-28',
    vendorId: 'VEN-0012',
    vendorName: 'Merck Life Science',
    location: 'QC Lab 2 · Solvent store FC-01',
    storage: 'Flammables cabinet',
    status: 'Low stock',
    stage: 3,
    owner: 'Ravi Menon',
    hazard: 'Flammable · Harmful',
    receipts: [
      { id: 'GRN-26-0811', date: '2026-08-12', poNumber: 'PO-26-1142', batch: 'I1187430', quantity: 16, expiryDate: '2027-08-31', coa: true, receivedBy: 'Store · Anil Kumar', condition: 'Acceptable' },
    ],
    movements: [
      { date: '2026-08-12', type: 'Receipt', quantity: 16, balance: 16, by: 'Anil Kumar', reference: 'GRN-26-0811' },
      { date: '2026-08-14', type: 'Transfer', quantity: 0, balance: 16, by: 'Anil Kumar', reference: 'Main store → FC-01' },
      { date: '2026-09-02', type: 'Consumption', quantity: -4, balance: 12, by: 'Priya Nair', reference: 'MTH-HPLC-012', remarks: 'Mobile phase B, assay batch' },
      { date: '2026-09-28', type: 'Consumption', quantity: -4, balance: 8, by: 'Ravi Menon', reference: 'MTH-HPLC-019' },
      { date: '2026-10-09', type: 'Consumption', quantity: -2, balance: 6, by: 'Priya Nair', reference: 'SMP-26-0142' },
    ],
    reorder: { id: 'RQ-26-0233', raisedOn: '2026-10-09', quantity: 16, status: 'Requested', expectedOn: '2026-10-20' },
    history: [
      { at: '2026-08-12T10:20:00Z', actor: 'Anil Kumar', action: 'Material received', detail: 'GRN-26-0811 · 16 L · CoA verified' },
      { at: '2026-08-14T09:00:00Z', actor: 'Anil Kumar', action: 'Moved to storage', detail: 'Solvent store FC-01' },
      { at: '2026-10-09T15:42:00Z', actor: 'System', action: 'Low-stock alert raised', detail: 'Balance 6 L below reorder level 8 L' },
      { at: '2026-10-09T16:05:00Z', actor: 'Ravi Menon', action: 'Reorder requested', detail: 'RQ-26-0233 · 16 L' },
    ],
  },
  {
    id: 'INV-RS-0031',
    name: 'Paracetamol USP Reference Standard',
    category: 'Reference standard',
    grade: 'USP RS',
    casNumber: '103-90-2',
    catalogNumber: '1003009',
    quantity: 180,
    unit: 'mg',
    reorderLevel: 100,
    reorderQuantity: 400,
    batch: 'R11920',
    expiryDate: '2026-11-15',
    openedOn: '2026-03-02',
    vendorId: 'VEN-0021',
    vendorName: 'USP Reference Standards',
    location: 'QC Lab 1 · Reference standard fridge RF-02',
    storage: 'Refrigerated (2–8 °C)',
    status: 'Expiring',
    stage: 4,
    owner: 'Dr. Meera Iyer',
    receipts: [
      { id: 'GRN-26-0214', date: '2026-02-26', poNumber: 'PO-26-0388', batch: 'R11920', quantity: 400, expiryDate: '2026-11-15', coa: true, receivedBy: 'Store · Anil Kumar', condition: 'Acceptable' },
    ],
    movements: [
      { date: '2026-02-26', type: 'Receipt', quantity: 400, balance: 400, by: 'Anil Kumar', reference: 'GRN-26-0214' },
      { date: '2026-03-02', type: 'Issue', quantity: -100, balance: 300, by: 'Dr. Meera Iyer', reference: 'Working standard WS-26-011' },
      { date: '2026-06-18', type: 'Consumption', quantity: -60, balance: 240, by: 'Priya Nair', reference: 'MTH-HPLC-012' },
      { date: '2026-09-21', type: 'Consumption', quantity: -60, balance: 180, by: 'Priya Nair', reference: 'SMP-26-0139' },
    ],
    history: [
      { at: '2026-02-26T11:10:00Z', actor: 'Anil Kumar', action: 'Material received', detail: 'GRN-26-0214 · 400 mg' },
      { at: '2026-03-02T09:30:00Z', actor: 'Dr. Meera Iyer', action: 'Container opened', detail: 'Use-by limited to labelled expiry' },
      { at: '2026-10-01T06:00:00Z', actor: 'System', action: 'Expiry alert raised', detail: 'Expires within 45 days' },
    ],
  },
  {
    id: 'INV-RG-0217',
    name: 'Karl Fischer reagent, one-component (5 mg/mL)',
    category: 'Reagent',
    grade: 'Titrant',
    casNumber: '—',
    catalogNumber: '1.88005.1000',
    quantity: 0,
    unit: 'L',
    reorderLevel: 2,
    reorderQuantity: 4,
    batch: 'HC2311845',
    expiryDate: '2027-03-31',
    vendorId: 'VEN-0012',
    vendorName: 'Merck Life Science',
    location: 'QC Lab 1 · Wet chemistry WC-03',
    storage: 'Ambient (15–25 °C)',
    status: 'Out of stock',
    stage: 3,
    owner: 'Sunil Rao',
    hazard: 'Toxic · Flammable',
    receipts: [
      { id: 'GRN-26-0602', date: '2026-06-04', poNumber: 'PO-26-0876', batch: 'HC2311845', quantity: 4, expiryDate: '2027-03-31', coa: true, receivedBy: 'Store · Anil Kumar', condition: 'Acceptable' },
    ],
    movements: [
      { date: '2026-06-04', type: 'Receipt', quantity: 4, balance: 4, by: 'Anil Kumar', reference: 'GRN-26-0602' },
      { date: '2026-07-22', type: 'Consumption', quantity: -2, balance: 2, by: 'Sunil Rao', reference: 'MTH-KF-003' },
      { date: '2026-10-07', type: 'Consumption', quantity: -2, balance: 0, by: 'Sunil Rao', reference: 'MTH-KF-003' },
    ],
    reorder: { id: 'RQ-26-0229', raisedOn: '2026-10-07', quantity: 4, status: 'PO raised', poNumber: 'PO-26-1310', expectedOn: '2026-10-16' },
    history: [
      { at: '2026-06-04T10:00:00Z', actor: 'Anil Kumar', action: 'Material received', detail: 'GRN-26-0602 · 4 L' },
      { at: '2026-10-07T14:30:00Z', actor: 'System', action: 'Out-of-stock alert raised' },
      { at: '2026-10-08T11:15:00Z', actor: 'Procurement', action: 'Purchase order raised', detail: 'PO-26-1310' },
    ],
  },
  {
    id: 'INV-CN-0450',
    name: 'Syringe filter, PVDF 0.45 µm, 25 mm',
    category: 'Consumable',
    grade: 'Analytical',
    catalogNumber: 'SF-PVDF-4525',
    quantity: 14,
    unit: 'Box',
    reorderLevel: 5,
    reorderQuantity: 10,
    batch: 'LS-2608-118',
    expiryDate: '2029-08-01',
    vendorId: 'VEN-0034',
    vendorName: 'LabServe Consumables',
    location: 'QC Lab 2 · Consumables rack CR-04',
    storage: 'Ambient (15–25 °C)',
    status: 'In stock',
    stage: 2,
    owner: 'Ravi Menon',
    receipts: [
      { id: 'GRN-26-0930', date: '2026-09-04', poNumber: 'PO-26-1201', batch: 'LS-2608-118', quantity: 20, expiryDate: '2029-08-01', coa: false, receivedBy: 'Store · Anil Kumar', condition: 'Acceptable' },
    ],
    movements: [
      { date: '2026-09-04', type: 'Receipt', quantity: 20, balance: 20, by: 'Anil Kumar', reference: 'GRN-26-0930' },
      { date: '2026-09-15', type: 'Issue', quantity: -4, balance: 16, by: 'Priya Nair', reference: 'QC Lab 2 bench stock' },
      { date: '2026-10-06', type: 'Issue', quantity: -2, balance: 14, by: 'Ravi Menon', reference: 'QC Lab 2 bench stock' },
    ],
    history: [{ at: '2026-09-04T10:40:00Z', actor: 'Anil Kumar', action: 'Material received', detail: 'GRN-26-0930 · 20 boxes' }],
  },
  {
    id: 'INV-CH-0088',
    name: 'Potassium dihydrogen phosphate, AR',
    category: 'Chemical',
    grade: 'AR / ACS',
    casNumber: '7778-77-0',
    catalogNumber: 'P5655-500G',
    quantity: 1.5,
    unit: 'kg',
    reorderLevel: 0.5,
    reorderQuantity: 2,
    batch: 'BCCK4471',
    expiryDate: '2026-10-05',
    openedOn: '2025-11-10',
    vendorId: 'VEN-0012',
    vendorName: 'Merck Life Science',
    location: 'QC Lab 1 · Chemical store CS-02',
    storage: 'Desiccator',
    status: 'Expired',
    stage: 4,
    owner: 'Sunil Rao',
    receipts: [
      { id: 'GRN-25-1102', date: '2025-11-06', poNumber: 'PO-25-2210', batch: 'BCCK4471', quantity: 2, expiryDate: '2026-10-05', coa: true, receivedBy: 'Store · Anil Kumar', condition: 'Acceptable' },
    ],
    movements: [
      { date: '2025-11-06', type: 'Receipt', quantity: 2, balance: 2, by: 'Anil Kumar', reference: 'GRN-25-1102' },
      { date: '2026-04-11', type: 'Consumption', quantity: -0.5, balance: 1.5, by: 'Priya Nair', reference: 'Buffer prep BUF-26-044' },
    ],
    history: [
      { at: '2025-11-06T09:20:00Z', actor: 'Anil Kumar', action: 'Material received' },
      { at: '2026-10-05T06:00:00Z', actor: 'System', action: 'Material expired', detail: 'Blocked from issue pending disposal' },
    ],
  },
  {
    id: 'INV-RS-0044',
    name: 'Ibuprofen impurity B CRS',
    category: 'Reference standard',
    grade: 'EP CRS',
    casNumber: '65322-85-2',
    catalogNumber: 'Y0001159',
    quantity: 10,
    unit: 'mg',
    reorderLevel: 10,
    reorderQuantity: 20,
    batch: '3.0',
    expiryDate: '2027-05-30',
    vendorId: 'VEN-0021',
    vendorName: 'USP Reference Standards',
    location: 'QC Lab 1 · Reference standard fridge RF-02',
    storage: 'Refrigerated (2–8 °C)',
    status: 'Quarantined',
    stage: 0,
    owner: 'Dr. Meera Iyer',
    receipts: [
      { id: 'GRN-26-1007', date: '2026-10-07', poNumber: 'PO-26-1255', batch: '3.0', quantity: 10, expiryDate: '2027-05-30', coa: false, receivedBy: 'Store · Anil Kumar', condition: 'Acceptable' },
    ],
    movements: [{ date: '2026-10-07', type: 'Receipt', quantity: 10, balance: 10, by: 'Anil Kumar', reference: 'GRN-26-1007', remarks: 'Held: CoA awaited' }],
    history: [{ at: '2026-10-07T13:00:00Z', actor: 'Anil Kumar', action: 'Received into quarantine', detail: 'Certificate of analysis not supplied' }],
  },
  {
    id: 'INV-RG-0203',
    name: 'Trifluoroacetic acid, HPLC grade',
    category: 'Reagent',
    grade: 'HPLC',
    casNumber: '76-05-1',
    catalogNumber: '28904',
    quantity: 300,
    unit: 'mL',
    reorderLevel: 100,
    reorderQuantity: 500,
    batch: 'XA347221',
    expiryDate: '2028-01-31',
    openedOn: '2026-07-01',
    vendorId: 'VEN-0018',
    vendorName: 'Thermo Fisher Scientific',
    location: 'QC Lab 2 · Fume hood store FH-01',
    storage: 'Ambient (15–25 °C)',
    status: 'In stock',
    stage: 2,
    owner: 'Priya Nair',
    hazard: 'Corrosive',
    receipts: [
      { id: 'GRN-26-0618', date: '2026-06-22', poNumber: 'PO-26-0912', batch: 'XA347221', quantity: 500, expiryDate: '2028-01-31', coa: true, receivedBy: 'Store · Anil Kumar', condition: 'Acceptable' },
    ],
    movements: [
      { date: '2026-06-22', type: 'Receipt', quantity: 500, balance: 500, by: 'Anil Kumar', reference: 'GRN-26-0618' },
      { date: '2026-08-03', type: 'Consumption', quantity: -100, balance: 400, by: 'Priya Nair', reference: 'MTH-HPLC-019' },
      { date: '2026-09-30', type: 'Consumption', quantity: -100, balance: 300, by: 'Priya Nair', reference: 'MTH-HPLC-019' },
    ],
    history: [{ at: '2026-06-22T12:00:00Z', actor: 'Anil Kumar', action: 'Material received' }],
  },
  {
    id: 'INV-CN-0412',
    name: 'HPLC vials, amber 2 mL with PTFE caps',
    category: 'Consumable',
    grade: 'Certified',
    catalogNumber: 'CC-VA2-100',
    quantity: 3,
    unit: 'Pack',
    reorderLevel: 6,
    reorderQuantity: 12,
    batch: 'CC-2604-77',
    expiryDate: '2030-04-01',
    vendorId: 'VEN-0027',
    vendorName: 'Chromacore Separations',
    location: 'QC Lab 2 · Consumables rack CR-02',
    storage: 'Ambient (15–25 °C)',
    status: 'Low stock',
    stage: 3,
    owner: 'Ravi Menon',
    receipts: [
      { id: 'GRN-26-0505', date: '2026-05-08', poNumber: 'PO-26-0701', batch: 'CC-2604-77', quantity: 12, expiryDate: '2030-04-01', coa: false, receivedBy: 'Store · Anil Kumar', condition: 'Acceptable' },
    ],
    movements: [
      { date: '2026-05-08', type: 'Receipt', quantity: 12, balance: 12, by: 'Anil Kumar', reference: 'GRN-26-0505' },
      { date: '2026-07-14', type: 'Issue', quantity: -5, balance: 7, by: 'Priya Nair', reference: 'QC Lab 2 bench stock' },
      { date: '2026-09-29', type: 'Issue', quantity: -4, balance: 3, by: 'Ravi Menon', reference: 'QC Lab 2 bench stock' },
    ],
    reorder: { id: 'RQ-26-0236', raisedOn: '2026-10-12', quantity: 12, status: 'Draft' },
    history: [{ at: '2026-09-29T16:10:00Z', actor: 'System', action: 'Low-stock alert raised', detail: 'Balance 3 packs below reorder level 6' }],
  },
]

export function getMaterial(id: string) {
  return materials.find((m) => m.id === id)
}

export type InventoryAlert = { material: Material; kind: 'Out of stock' | 'Low stock' | 'Expired' | 'Expiring' | 'Quarantine'; detail: string; tone: 'danger' | 'warning' }

export function inventoryAlerts(): InventoryAlert[] {
  const out: InventoryAlert[] = []
  for (const m of materials) {
    const days = daysUntil(m.expiryDate)
    if (days < 0) out.push({ material: m, kind: 'Expired', detail: `Expired ${-days} days ago · ${m.quantity} ${m.unit} blocked from issue`, tone: 'danger' })
    else if (days <= 60) out.push({ material: m, kind: 'Expiring', detail: `Expires in ${days} days · ${m.quantity} ${m.unit} remaining`, tone: 'warning' })
    if (m.quantity === 0) out.push({ material: m, kind: 'Out of stock', detail: `No stock · reorder level ${m.reorderLevel} ${m.unit}`, tone: 'danger' })
    else if (m.quantity < m.reorderLevel) out.push({ material: m, kind: 'Low stock', detail: `${m.quantity} ${m.unit} below reorder level ${m.reorderLevel} ${m.unit}`, tone: 'warning' })
    if (m.status === 'Quarantined') out.push({ material: m, kind: 'Quarantine', detail: 'Held on receipt pending CoA / QC release', tone: 'warning' })
  }
  return out.sort((a, b) => (a.tone === b.tone ? 0 : a.tone === 'danger' ? -1 : 1))
}

export function allMovements() {
  return materials
    .flatMap((m) => m.movements.map((mv) => ({ ...mv, material: m })))
    .sort((a, b) => b.date.localeCompare(a.date))
}
