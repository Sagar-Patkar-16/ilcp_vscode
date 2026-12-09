import { DEMO_TODAY, addDays, daysUntil } from '@/lib/format'

export const SAMPLE_LIFECYCLE = ['Received', 'Under Testing', 'Review', 'Approved', 'Completed', 'Disposed'] as const
export type SampleStatus = (typeof SAMPLE_LIFECYCLE)[number]

export const SAMPLE_TYPES = ['Raw material', 'In-process', 'Finished product', 'Stability', 'Packaging material', 'Water', 'Environmental monitoring'] as const
export const STORAGE_CONDITIONS = ['Ambient (15–25 °C)', 'Refrigerated (2–8 °C)', 'Frozen (−20 °C)', 'Deep frozen (−70 °C)', 'Controlled humidity (25 °C / 60% RH)'] as const
export const SAMPLE_PRIORITIES = ['Routine', 'Urgent', 'Critical'] as const
export const ACCEPTANCE_STATUSES = ['Pending', 'Accepted', 'Accepted with deviation', 'Rejected'] as const
export const SAMPLE_DEPARTMENTS = ['Quality Control', 'Microbiology', 'Stability', 'Production', 'Warehouse'] as const
export const SAMPLE_SITES = ['Pune Plant 1', 'Pune Plant 2', 'Hyderabad R&D'] as const
export const ANALYSTS = ['Anika Rao', 'Vikram Shah', 'Neha Kulkarni', 'Rohan Mehta', 'Farah Siddiqui'] as const
export const SAMPLE_UNITS = ['g', 'kg', 'mL', 'L', 'units', 'swabs', 'plates'] as const
export const TEST_CATALOG = ['Assay (HPLC)', 'Related substances', 'Dissolution', 'Water content (KF)', 'Identification (IR)', 'Microbial limits', 'Bacterial endotoxins', 'pH', 'Conductivity', 'Total organic carbon', 'Appearance'] as const

export type SamplePriority = (typeof SAMPLE_PRIORITIES)[number]
export type AcceptanceStatus = (typeof ACCEPTANCE_STATUSES)[number]
export type CheckResult = 'Pass' | 'Fail' | 'N/A'
export type TestStatus = 'Not started' | 'In progress' | 'Completed'
export type ReviewDecision = 'Pending' | 'Approved' | 'Rejected' | 'Changes requested'

export interface SampleTest {
  name: string
  method: string
  specification: string
  limit: string
  result?: string
  unit: string
  analyst: string
  testDate?: string
  remarks: string
  status: TestStatus
  instrument?: string
}

export interface CustodyEvent {
  at: string
  from: string
  to: string
  fromLocation: string
  toLocation: string
  reason: string
  quantity: string
  condition: string
}

export interface ReviewEntry {
  stage: 'Technical review' | 'QA review'
  reviewer: string
  decision: ReviewDecision
  comments: string
  at?: string
}

export interface SampleAttachment {
  name: string
  kind: string
  sizeKb: number
  uploadedBy: string
  uploadedAt: string
}

export interface HistoryEntry {
  at: string
  actor: string
  action: string
  detail?: string
}

export interface Sample {
  id: string
  sampleType: (typeof SAMPLE_TYPES)[number]
  batchNumber: string
  receivedFrom: string
  receivedDate: string
  quantity: number
  unit: string
  storageCondition: (typeof STORAGE_CONDITIONS)[number]
  assignedAnalyst?: string
  dueDate: string
  status: SampleStatus
  description: string
  product: string
  samplingDate: string
  receiptDateTime: string
  containerCount: number
  priority: SamplePriority
  requestedTests: string[]
  department: string
  site: string
  requestedBy: string
  acceptance: AcceptanceStatus
  remarks: string
  receipt: {
    checklist: { item: string; result: CheckResult }[]
    packagingCondition: string
    sampleCondition: string
    receivedQuantity: string
    discrepancyNotes: string
    receiver: string
    confirmedAt?: string
  }
  storageLocation: string
  custodian: string
  custody: CustodyEvent[]
  allocation?: { assignedBy: string; assignedAt: string; notes: string }
  tests: SampleTest[]
  resultSummary: string
  reviews: ReviewEntry[]
  approval: { approver: string; decision: ReviewDecision; at?: string; comments: string }
  retention: { location: string; periodMonths: number; retainedUntil: string; quantity: string }
  disposal: { method?: string; date?: string; authorizedBy?: string; recordNo?: string; witness?: string; notes?: string }
  stageDates: Partial<Record<SampleStatus, string>>
  attachments: SampleAttachment[]
  history: HistoryEntry[]
}

const d = (days: number, hour = 9) => {
  const iso = addDays(DEMO_TODAY, days)
  return iso.replace(/T\d\d:/, `T${String(hour).padStart(2, '0')}:`)
}

const standardChecklist = (overrides: Partial<Record<string, CheckResult>> = {}) =>
  [
    'Sample label matches request form',
    'Container seal intact',
    'Storage condition maintained in transit',
    'Quantity sufficient for requested tests',
    'Chain-of-custody form signed',
    'Certificate of analysis received',
  ].map((item) => ({ item, result: overrides[item] ?? ('Pass' as CheckResult) }))

const tests = {
  assay: (analyst: string, extra: Partial<SampleTest> = {}): SampleTest => ({
    name: 'Assay (HPLC)',
    method: 'STP/QC/HPLC/112 v3',
    specification: 'SPEC/FP/PCM-500 v5',
    limit: '95.0 – 105.0',
    unit: '% label claim',
    analyst,
    remarks: '',
    status: 'Not started',
    instrument: 'HPLC-07',
    ...extra,
  }),
  related: (analyst: string, extra: Partial<SampleTest> = {}): SampleTest => ({
    name: 'Related substances',
    method: 'STP/QC/HPLC/113 v2',
    specification: 'SPEC/FP/PCM-500 v5',
    limit: 'Any unknown ≤ 0.10; total ≤ 0.50',
    unit: '% w/w',
    analyst,
    remarks: '',
    status: 'Not started',
    instrument: 'HPLC-04',
    ...extra,
  }),
  dissolution: (analyst: string, extra: Partial<SampleTest> = {}): SampleTest => ({
    name: 'Dissolution',
    method: 'STP/QC/DIS/021 v4',
    specification: 'SPEC/FP/PCM-500 v5',
    limit: 'Q ≥ 80% in 30 min',
    unit: '% dissolved',
    analyst,
    remarks: '',
    status: 'Not started',
    instrument: 'DISSO-02',
    ...extra,
  }),
  water: (analyst: string, extra: Partial<SampleTest> = {}): SampleTest => ({
    name: 'Water content (KF)',
    method: 'STP/QC/KF/004 v2',
    specification: 'SPEC/RM/API-PCM v3',
    limit: '≤ 0.5',
    unit: '% w/w',
    analyst,
    remarks: '',
    status: 'Not started',
    instrument: 'KF-01',
    ...extra,
  }),
  identification: (analyst: string, extra: Partial<SampleTest> = {}): SampleTest => ({
    name: 'Identification (IR)',
    method: 'STP/QC/IR/002 v1',
    specification: 'SPEC/RM/API-PCM v3',
    limit: 'Concordant with reference spectrum',
    unit: '—',
    analyst,
    remarks: '',
    status: 'Not started',
    instrument: 'FTIR-01',
    ...extra,
  }),
  micro: (analyst: string, extra: Partial<SampleTest> = {}): SampleTest => ({
    name: 'Microbial limits',
    method: 'STP/MB/TAMC/010 v3',
    specification: 'SPEC/MB/GEN v2',
    limit: 'TAMC ≤ 10³; TYMC ≤ 10²',
    unit: 'CFU/g',
    analyst,
    remarks: '',
    status: 'Not started',
    instrument: 'INC-03',
    ...extra,
  }),
  toc: (analyst: string, extra: Partial<SampleTest> = {}): SampleTest => ({
    name: 'Total organic carbon',
    method: 'STP/QC/TOC/006 v2',
    specification: 'SPEC/WTR/PW v4',
    limit: '≤ 500',
    unit: 'ppb',
    analyst,
    remarks: '',
    status: 'Not started',
    instrument: 'TOC-01',
    ...extra,
  }),
  conductivity: (analyst: string, extra: Partial<SampleTest> = {}): SampleTest => ({
    name: 'Conductivity',
    method: 'STP/QC/CON/003 v2',
    specification: 'SPEC/WTR/PW v4',
    limit: '≤ 1.3 at 25 °C',
    unit: 'µS/cm',
    analyst,
    remarks: '',
    status: 'Not started',
    instrument: 'CON-02',
    ...extra,
  }),
}

const pendingReviews = (tech = 'Meera Iyer', qa = 'Dr. Arjun Menon'): ReviewEntry[] => [
  { stage: 'Technical review', reviewer: tech, decision: 'Pending', comments: '' },
  { stage: 'QA review', reviewer: qa, decision: 'Pending', comments: '' },
]

const receiptHistory = (id: string, receivedAt: string, receiver: string, from: string): HistoryEntry[] => [
  { at: receivedAt, actor: receiver, action: 'Sample registered', detail: `${id} logged from ${from}` },
  { at: receivedAt, actor: receiver, action: 'Receipt verified', detail: 'Receipt checklist completed' },
  { at: receivedAt, actor: 'System', action: 'Label generated', detail: 'Barcode / QR label queued for printing' },
]

export const samples: Sample[] = [
  {
    id: 'SMP-26-0148',
    sampleType: 'Raw material',
    batchNumber: 'RM-API-26-0912',
    receivedFrom: 'Warehouse · Goods receipt',
    receivedDate: d(0, 8),
    quantity: 250,
    unit: 'g',
    storageCondition: 'Ambient (15–25 °C)',
    dueDate: d(5),
    status: 'Received',
    description: 'Paracetamol API, incoming lot from approved vendor Aurex Chemicals.',
    product: 'Paracetamol API (RM-0041)',
    samplingDate: d(-1, 15),
    receiptDateTime: d(0, 8),
    containerCount: 2,
    priority: 'Routine',
    requestedTests: ['Identification (IR)', 'Water content (KF)', 'Assay (HPLC)'],
    department: 'Quality Control',
    site: 'Pune Plant 1',
    requestedBy: 'Sanjay Patil',
    acceptance: 'Pending',
    remarks: 'Vendor CoA attached. Sampled under LAF in sampling booth 2.',
    receipt: {
      checklist: standardChecklist({ 'Certificate of analysis received': 'Pass' }),
      packagingCondition: 'Double polybag in HDPE container, sealed',
      sampleCondition: 'White crystalline powder, free flowing',
      receivedQuantity: '250 g (2 × 125 g)',
      discrepancyNotes: '',
      receiver: 'Priya Desai',
    },
    storageLocation: 'Sample room A · Rack 2 · Shelf B',
    custodian: 'Priya Desai',
    custody: [
      { at: d(-1, 16), from: 'Sanjay Patil', to: 'Courier (internal)', fromLocation: 'Warehouse sampling booth 2', toLocation: 'In transit', reason: 'Transfer to QC', quantity: '250 g', condition: 'Sealed, ambient' },
      { at: d(0, 8), from: 'Courier (internal)', to: 'Priya Desai', fromLocation: 'In transit', toLocation: 'QC sample inward desk', reason: 'Sample receipt', quantity: '250 g', condition: 'Sealed, ambient' },
    ],
    tests: [],
    resultSummary: '',
    reviews: pendingReviews(),
    approval: { approver: 'Dr. Arjun Menon', decision: 'Pending', comments: '' },
    retention: { location: 'Retention room · Cabinet R3', periodMonths: 12, retainedUntil: d(365), quantity: '50 g' },
    disposal: {},
    stageDates: { Received: d(0, 8) },
    attachments: [
      { name: 'Vendor-CoA-RM-API-26-0912.pdf', kind: 'Certificate of analysis', sizeKb: 412, uploadedBy: 'Priya Desai', uploadedAt: d(0, 8) },
      { name: 'Sampling-record-GRN-55102.pdf', kind: 'Sampling record', sizeKb: 186, uploadedBy: 'Sanjay Patil', uploadedAt: d(-1, 16) },
    ],
    history: [{ at: d(0, 8), actor: 'Priya Desai', action: 'Sample registered', detail: 'SMP-26-0148 logged from Warehouse · Goods receipt' }],
  },
  {
    id: 'SMP-26-0147',
    sampleType: 'Water',
    batchNumber: 'PW-LOOP2-261012',
    receivedFrom: 'Engineering · Purified water loop 2',
    receivedDate: d(-1, 10),
    quantity: 1,
    unit: 'L',
    storageCondition: 'Refrigerated (2–8 °C)',
    dueDate: d(1),
    status: 'Received',
    description: 'Purified water, user point UP-07, routine weekly monitoring.',
    product: 'Purified water (PW)',
    samplingDate: d(-1, 7),
    receiptDateTime: d(-1, 10),
    containerCount: 3,
    priority: 'Urgent',
    requestedTests: ['Total organic carbon', 'Conductivity', 'Microbial limits'],
    department: 'Microbiology',
    site: 'Pune Plant 1',
    requestedBy: 'Kiran Joshi',
    acceptance: 'Accepted with deviation',
    remarks: 'Received 3 hours after sampling; within 24 h hold time.',
    receipt: {
      checklist: standardChecklist({ 'Storage condition maintained in transit': 'Fail', 'Certificate of analysis received': 'N/A' }),
      packagingCondition: 'Sterile bottles in cool box',
      sampleCondition: 'Clear, colourless',
      receivedQuantity: '1 L (3 bottles)',
      discrepancyNotes: 'Cool box temperature logger read 9.4 °C on arrival (limit 2–8 °C). Excursion of 40 min recorded; accepted with deviation DEV-2026-0219.',
      receiver: 'Priya Desai',
      confirmedAt: d(-1, 10),
    },
    storageLocation: 'Micro cold room · Fridge F2 · Shelf 1',
    custodian: 'Priya Desai',
    custody: [
      { at: d(-1, 7), from: 'Kiran Joshi', to: 'Courier (internal)', fromLocation: 'User point UP-07', toLocation: 'In transit', reason: 'Transfer to microbiology', quantity: '1 L', condition: 'Cool box, logger attached' },
      { at: d(-1, 10), from: 'Courier (internal)', to: 'Priya Desai', fromLocation: 'In transit', toLocation: 'Micro cold room · Fridge F2', reason: 'Sample receipt', quantity: '1 L', condition: '9.4 °C on arrival' },
    ],
    tests: [],
    resultSummary: '',
    reviews: pendingReviews('Farah Siddiqui'),
    approval: { approver: 'Dr. Arjun Menon', decision: 'Pending', comments: '' },
    retention: { location: 'Not retained (water sample)', periodMonths: 0, retainedUntil: d(14), quantity: '—' },
    disposal: {},
    stageDates: { Received: d(-1, 10) },
    attachments: [{ name: 'Logger-printout-CB-14.pdf', kind: 'Temperature record', sizeKb: 96, uploadedBy: 'Priya Desai', uploadedAt: d(-1, 10) }],
    history: [
      ...receiptHistory('SMP-26-0147', d(-1, 10), 'Priya Desai', 'Engineering · Purified water loop 2'),
      { at: d(-1, 11), actor: 'Priya Desai', action: 'Discrepancy recorded', detail: 'Temperature excursion in transit, linked to DEV-2026-0219' },
    ],
  },
  {
    id: 'SMP-26-0142',
    sampleType: 'Finished product',
    batchNumber: 'PCM500-26-0387',
    receivedFrom: 'Production · Compression block B',
    receivedDate: d(-4, 11),
    quantity: 120,
    unit: 'units',
    storageCondition: 'Ambient (15–25 °C)',
    assignedAnalyst: 'Anika Rao',
    dueDate: d(2),
    status: 'Under Testing',
    description: 'Paracetamol 500 mg tablets, release sample from blister line 3.',
    product: 'Paracetamol Tablets 500 mg (FG-1022)',
    samplingDate: d(-4, 9),
    receiptDateTime: d(-4, 11),
    containerCount: 4,
    priority: 'Urgent',
    requestedTests: ['Assay (HPLC)', 'Related substances', 'Dissolution', 'Microbial limits'],
    department: 'Quality Control',
    site: 'Pune Plant 2',
    requestedBy: 'Deepak Nair',
    acceptance: 'Accepted',
    remarks: 'Market release priority for export order EX-8812.',
    receipt: {
      checklist: standardChecklist({ 'Certificate of analysis received': 'N/A' }),
      packagingCondition: 'Blister strips in sealed polybag, labelled',
      sampleCondition: 'White, round, biconvex tablets; no visible defects',
      receivedQuantity: '120 tablets (4 × 30)',
      discrepancyNotes: '',
      receiver: 'Priya Desai',
      confirmedAt: d(-4, 11),
    },
    storageLocation: 'Sample room A · Rack 4 · Shelf A',
    custodian: 'Anika Rao',
    custody: [
      { at: d(-4, 9), from: 'Deepak Nair', to: 'Priya Desai', fromLocation: 'Compression block B', toLocation: 'QC sample inward desk', reason: 'Sample receipt', quantity: '120 tablets', condition: 'Sealed' },
      { at: d(-4, 12), from: 'Priya Desai', to: 'QC sample store', fromLocation: 'QC sample inward desk', toLocation: 'Sample room A · Rack 4', reason: 'Storage pending allocation', quantity: '120 tablets', condition: 'Sealed' },
      { at: d(-3, 9), from: 'QC sample store', to: 'Anika Rao', fromLocation: 'Sample room A · Rack 4', toLocation: 'HPLC lab bench 3', reason: 'Issued for testing', quantity: '60 tablets', condition: 'Intact' },
      { at: d(-3, 10), from: 'Anika Rao', to: 'Farah Siddiqui', fromLocation: 'HPLC lab bench 3', toLocation: 'Microbiology lab', reason: 'Sub-sample for microbial limits', quantity: '20 tablets', condition: 'Aseptically transferred' },
    ],
    allocation: { assignedBy: 'Meera Iyer', assignedAt: d(-3, 9), notes: 'Prioritise assay and dissolution for release. Micro by Farah Siddiqui.' },
    tests: [
      tests.assay('Anika Rao', { status: 'Completed', result: '99.4', testDate: d(-2), remarks: 'System suitability passed (RSD 0.4%).' }),
      tests.related('Anika Rao', { status: 'Completed', result: 'Unknown max 0.04; total 0.11', testDate: d(-2) }),
      tests.dissolution('Anika Rao', { status: 'In progress', testDate: d(0), remarks: 'Stage 1 running; 6 units.' }),
      tests.micro('Farah Siddiqui', { status: 'In progress', testDate: d(-2), remarks: 'Incubation ends ' + d(1).slice(0, 10) }),
    ],
    resultSummary: '',
    reviews: pendingReviews(),
    approval: { approver: 'Dr. Arjun Menon', decision: 'Pending', comments: '' },
    retention: { location: 'Retention room · Cabinet R1', periodMonths: 36, retainedUntil: d(1095), quantity: '40 tablets' },
    disposal: {},
    stageDates: { Received: d(-4, 11), 'Under Testing': d(-3, 9) },
    attachments: [
      { name: 'BMR-extract-PCM500-26-0387.pdf', kind: 'Batch record extract', sizeKb: 640, uploadedBy: 'Deepak Nair', uploadedAt: d(-4, 9) },
      { name: 'HPLC-07-sequence-2610.pdf', kind: 'Raw data', sizeKb: 2210, uploadedBy: 'Anika Rao', uploadedAt: d(-2, 17) },
    ],
    history: [
      ...receiptHistory('SMP-26-0142', d(-4, 11), 'Priya Desai', 'Production · Compression block B'),
      { at: d(-3, 9), actor: 'Meera Iyer', action: 'Analyst allocated', detail: 'Assigned to Anika Rao; micro to Farah Siddiqui' },
      { at: d(-2, 17), actor: 'Anika Rao', action: 'Result entered', detail: 'Assay (HPLC) and related substances' },
    ],
  },
  {
    id: 'SMP-26-0139',
    sampleType: 'Stability',
    batchNumber: 'AMX250-25-0144',
    receivedFrom: 'Stability chamber SC-02 · 6M pull',
    receivedDate: d(-12, 10),
    quantity: 60,
    unit: 'units',
    storageCondition: 'Controlled humidity (25 °C / 60% RH)',
    assignedAnalyst: 'Vikram Shah',
    dueDate: d(-3),
    status: 'Under Testing',
    description: 'Amoxicillin 250 mg capsules, long-term stability 6-month pull.',
    product: 'Amoxicillin Capsules 250 mg (FG-0870)',
    samplingDate: d(-12, 9),
    receiptDateTime: d(-12, 10),
    containerCount: 2,
    priority: 'Routine',
    requestedTests: ['Assay (HPLC)', 'Dissolution', 'Water content (KF)'],
    department: 'Stability',
    site: 'Hyderabad R&D',
    requestedBy: 'Lata Krishnan',
    acceptance: 'Accepted',
    remarks: 'Protocol STB-PRT-0091, station T6.',
    receipt: {
      checklist: standardChecklist({ 'Certificate of analysis received': 'N/A' }),
      packagingCondition: 'HDPE bottles, induction sealed',
      sampleCondition: 'Capsules intact, no discolouration',
      receivedQuantity: '60 capsules (2 bottles)',
      discrepancyNotes: '',
      receiver: 'Rohan Mehta',
      confirmedAt: d(-12, 10),
    },
    storageLocation: 'Stability store · Chamber SC-02 hold shelf',
    custodian: 'Vikram Shah',
    custody: [
      { at: d(-12, 10), from: 'Lata Krishnan', to: 'Rohan Mehta', fromLocation: 'Chamber SC-02', toLocation: 'Stability sample desk', reason: 'Stability pull', quantity: '60 capsules', condition: 'Sealed' },
      { at: d(-10, 9), from: 'Rohan Mehta', to: 'Vikram Shah', fromLocation: 'Stability sample desk', toLocation: 'HPLC lab bench 1', reason: 'Issued for testing', quantity: '40 capsules', condition: 'Intact' },
    ],
    allocation: { assignedBy: 'Meera Iyer', assignedAt: d(-10, 9), notes: 'HPLC-04 under maintenance until Oct 12; may delay assay.' },
    tests: [
      tests.assay('Vikram Shah', { method: 'STP/QC/HPLC/140 v2', specification: 'SPEC/STB/AMX-250 v2', limit: '90.0 – 110.0', status: 'In progress', testDate: d(-1), remarks: 'Rerun after column change.' }),
      tests.dissolution('Vikram Shah', { method: 'STP/QC/DIS/030 v1', specification: 'SPEC/STB/AMX-250 v2', limit: 'Q ≥ 75% in 45 min', status: 'Completed', result: '88 (min 84)', testDate: d(-6) }),
      tests.water('Vikram Shah', { specification: 'SPEC/STB/AMX-250 v2', limit: '≤ 14.5', status: 'Not started' }),
    ],
    resultSummary: '',
    reviews: pendingReviews(),
    approval: { approver: 'Dr. Arjun Menon', decision: 'Pending', comments: '' },
    retention: { location: 'Stability retention · Cabinet S4', periodMonths: 24, retainedUntil: d(718), quantity: '20 capsules' },
    disposal: {},
    stageDates: { Received: d(-12, 10), 'Under Testing': d(-10, 9) },
    attachments: [{ name: 'STB-PRT-0091-pull-sheet-T6.pdf', kind: 'Pull record', sizeKb: 152, uploadedBy: 'Lata Krishnan', uploadedAt: d(-12, 10) }],
    history: [
      ...receiptHistory('SMP-26-0139', d(-12, 10), 'Rohan Mehta', 'Stability chamber SC-02'),
      { at: d(-10, 9), actor: 'Meera Iyer', action: 'Analyst allocated', detail: 'Assigned to Vikram Shah' },
      { at: d(-6, 15), actor: 'Vikram Shah', action: 'Result entered', detail: 'Dissolution' },
      { at: d(-3, 9), actor: 'System', action: 'Due date passed', detail: 'Testing overdue' },
    ],
  },
  {
    id: 'SMP-26-0135',
    sampleType: 'In-process',
    batchNumber: 'MTF500-26-0211',
    receivedFrom: 'Production · Granulation suite 1',
    receivedDate: d(-6, 14),
    quantity: 50,
    unit: 'g',
    storageCondition: 'Ambient (15–25 °C)',
    assignedAnalyst: 'Neha Kulkarni',
    dueDate: d(-1),
    status: 'Review',
    description: 'Metformin 500 mg blend, post-lubrication blend uniformity sample.',
    product: 'Metformin Tablets 500 mg (FG-0455) · final blend',
    samplingDate: d(-6, 12),
    receiptDateTime: d(-6, 14),
    containerCount: 10,
    priority: 'Urgent',
    requestedTests: ['Assay (HPLC)', 'Water content (KF)'],
    department: 'Production',
    site: 'Pune Plant 2',
    requestedBy: 'Deepak Nair',
    acceptance: 'Accepted',
    remarks: 'Ten-location thief sampling as per BMR step 14.',
    receipt: {
      checklist: standardChecklist({ 'Certificate of analysis received': 'N/A' }),
      packagingCondition: '10 labelled sample vials in tray',
      sampleCondition: 'Off-white powder blend',
      receivedQuantity: '50 g (10 × 5 g)',
      discrepancyNotes: '',
      receiver: 'Priya Desai',
      confirmedAt: d(-6, 14),
    },
    storageLocation: 'IPQC lab · Cabinet C1',
    custodian: 'Neha Kulkarni',
    custody: [
      { at: d(-6, 14), from: 'Deepak Nair', to: 'Priya Desai', fromLocation: 'Granulation suite 1', toLocation: 'QC sample inward desk', reason: 'Sample receipt', quantity: '50 g', condition: 'Sealed vials' },
      { at: d(-5, 9), from: 'Priya Desai', to: 'Neha Kulkarni', fromLocation: 'QC sample inward desk', toLocation: 'IPQC lab · Cabinet C1', reason: 'Issued for testing', quantity: '50 g', condition: 'Sealed vials' },
    ],
    allocation: { assignedBy: 'Meera Iyer', assignedAt: d(-5, 9), notes: 'Blend uniformity — report individual and mean values.' },
    tests: [
      tests.assay('Neha Kulkarni', { name: 'Blend uniformity (HPLC)', method: 'STP/IP/HPLC/051 v1', specification: 'SPEC/IP/MTF-500 v3', limit: 'Mean 90.0–110.0; RSD ≤ 5.0', result: 'Mean 99.1; RSD 1.8', status: 'Completed', testDate: d(-4), remarks: 'All 10 locations within 96.2–101.9.' }),
      tests.water('Neha Kulkarni', { specification: 'SPEC/IP/MTF-500 v3', limit: '≤ 2.0', result: '1.42', status: 'Completed', testDate: d(-4) }),
    ],
    resultSummary: 'Blend uniform: mean 99.1% with RSD 1.8% across 10 locations. Water content 1.42% w/w. Both within specification; blend suitable for compression.',
    reviews: [
      { stage: 'Technical review', reviewer: 'Meera Iyer', decision: 'Approved', comments: 'Chromatograms, integration and calculations verified. System suitability met.', at: d(-2, 16) },
      { stage: 'QA review', reviewer: 'Dr. Arjun Menon', decision: 'Pending', comments: '' },
    ],
    approval: { approver: 'Dr. Arjun Menon', decision: 'Pending', comments: '' },
    retention: { location: 'Not retained (in-process)', periodMonths: 0, retainedUntil: d(30), quantity: '—' },
    disposal: {},
    stageDates: { Received: d(-6, 14), 'Under Testing': d(-5, 9), Review: d(-3, 11) },
    attachments: [
      { name: 'BU-raw-data-MTF500-26-0211.pdf', kind: 'Raw data', sizeKb: 1830, uploadedBy: 'Neha Kulkarni', uploadedAt: d(-4, 18) },
      { name: 'KF-printout-0211.pdf', kind: 'Instrument printout', sizeKb: 74, uploadedBy: 'Neha Kulkarni', uploadedAt: d(-4, 18) },
    ],
    history: [
      ...receiptHistory('SMP-26-0135', d(-6, 14), 'Priya Desai', 'Production · Granulation suite 1'),
      { at: d(-5, 9), actor: 'Meera Iyer', action: 'Analyst allocated', detail: 'Assigned to Neha Kulkarni' },
      { at: d(-4, 18), actor: 'Neha Kulkarni', action: 'Results entered', detail: 'All tests completed' },
      { at: d(-3, 11), actor: 'Neha Kulkarni', action: 'Submitted for review' },
      { at: d(-2, 16), actor: 'Meera Iyer', action: 'Technical review approved' },
    ],
  },
  {
    id: 'SMP-26-0131',
    sampleType: 'Packaging material',
    batchNumber: 'PM-ALU-26-0078',
    receivedFrom: 'Warehouse · Packaging stores',
    receivedDate: d(-8, 10),
    quantity: 20,
    unit: 'units',
    storageCondition: 'Ambient (15–25 °C)',
    assignedAnalyst: 'Rohan Mehta',
    dueDate: d(-2),
    status: 'Review',
    description: 'Printed aluminium foil, 0.025 mm, for blister line 3.',
    product: 'Alu foil printed PCM-500 (PM-2210)',
    samplingDate: d(-8, 9),
    receiptDateTime: d(-8, 10),
    containerCount: 1,
    priority: 'Routine',
    requestedTests: ['Appearance', 'Identification (IR)'],
    department: 'Quality Control',
    site: 'Pune Plant 2',
    requestedBy: 'Sanjay Patil',
    acceptance: 'Accepted',
    remarks: 'Artwork version AW-PCM-500-07 to be verified.',
    receipt: {
      checklist: standardChecklist(),
      packagingCondition: 'Roll sample in polybag',
      sampleCondition: 'Print legible, no smudging',
      receivedQuantity: '20 m (1 roll offcut)',
      discrepancyNotes: '',
      receiver: 'Priya Desai',
      confirmedAt: d(-8, 10),
    },
    storageLocation: 'PM sample cabinet · Drawer 3',
    custodian: 'Rohan Mehta',
    custody: [
      { at: d(-8, 10), from: 'Sanjay Patil', to: 'Priya Desai', fromLocation: 'Packaging stores', toLocation: 'QC sample inward desk', reason: 'Sample receipt', quantity: '20 m', condition: 'Intact' },
      { at: d(-7, 9), from: 'Priya Desai', to: 'Rohan Mehta', fromLocation: 'QC sample inward desk', toLocation: 'PM testing bench', reason: 'Issued for testing', quantity: '20 m', condition: 'Intact' },
    ],
    allocation: { assignedBy: 'Meera Iyer', assignedAt: d(-7, 9), notes: '' },
    tests: [
      { name: 'Appearance and artwork', method: 'STP/PM/GEN/001 v4', specification: 'SPEC/PM/2210 v2', limit: 'Matches approved artwork AW-PCM-500-07', result: 'Text shift 1.2 mm on lot code panel', unit: '—', analyst: 'Rohan Mehta', testDate: d(-5), remarks: 'Within tolerance of 1.5 mm; flagged for review.', status: 'Completed', instrument: 'Vision gauge VG-1' },
      tests.identification('Rohan Mehta', { name: 'Identification of lacquer (IR)', specification: 'SPEC/PM/2210 v2', limit: 'Concordant with reference', result: 'Concordant', status: 'Completed', testDate: d(-5) }),
    ],
    resultSummary: 'Foil identity confirmed. Artwork matches AW-PCM-500-07 with a 1.2 mm print shift on the lot code panel, within the 1.5 mm tolerance.',
    reviews: [
      { stage: 'Technical review', reviewer: 'Meera Iyer', decision: 'Changes requested', comments: 'Attach vision gauge image and state the tolerance clause in remarks.', at: d(-4, 12) },
      { stage: 'Technical review', reviewer: 'Meera Iyer', decision: 'Approved', comments: 'Image attached; acceptable.', at: d(-3, 15) },
      { stage: 'QA review', reviewer: 'Dr. Arjun Menon', decision: 'Pending', comments: '' },
    ],
    approval: { approver: 'Dr. Arjun Menon', decision: 'Pending', comments: '' },
    retention: { location: 'PM retention · Drawer 9', periodMonths: 12, retainedUntil: d(357), quantity: '2 m' },
    disposal: {},
    stageDates: { Received: d(-8, 10), 'Under Testing': d(-7, 9), Review: d(-5, 16) },
    attachments: [{ name: 'VG-1-image-lotcode.png', kind: 'Image', sizeKb: 880, uploadedBy: 'Rohan Mehta', uploadedAt: d(-3, 14) }],
    history: [
      ...receiptHistory('SMP-26-0131', d(-8, 10), 'Priya Desai', 'Warehouse · Packaging stores'),
      { at: d(-5, 16), actor: 'Rohan Mehta', action: 'Submitted for review' },
      { at: d(-4, 12), actor: 'Meera Iyer', action: 'Changes requested', detail: 'Attach vision gauge image' },
      { at: d(-3, 15), actor: 'Meera Iyer', action: 'Technical review approved' },
    ],
  },
  {
    id: 'SMP-26-0124',
    sampleType: 'Finished product',
    batchNumber: 'PCM500-26-0372',
    receivedFrom: 'Production · Compression block B',
    receivedDate: d(-15, 11),
    quantity: 120,
    unit: 'units',
    storageCondition: 'Ambient (15–25 °C)',
    assignedAnalyst: 'Anika Rao',
    dueDate: d(-9),
    status: 'Approved',
    description: 'Paracetamol 500 mg tablets, release sample.',
    product: 'Paracetamol Tablets 500 mg (FG-1022)',
    samplingDate: d(-15, 9),
    receiptDateTime: d(-15, 11),
    containerCount: 4,
    priority: 'Routine',
    requestedTests: ['Assay (HPLC)', 'Related substances', 'Dissolution'],
    department: 'Quality Control',
    site: 'Pune Plant 2',
    requestedBy: 'Deepak Nair',
    acceptance: 'Accepted',
    remarks: '',
    receipt: {
      checklist: standardChecklist({ 'Certificate of analysis received': 'N/A' }),
      packagingCondition: 'Blister strips in sealed polybag',
      sampleCondition: 'Tablets intact',
      receivedQuantity: '120 tablets',
      discrepancyNotes: '',
      receiver: 'Priya Desai',
      confirmedAt: d(-15, 11),
    },
    storageLocation: 'Retention room · Cabinet R1',
    custodian: 'QC sample store',
    custody: [
      { at: d(-15, 11), from: 'Deepak Nair', to: 'Priya Desai', fromLocation: 'Compression block B', toLocation: 'QC sample inward desk', reason: 'Sample receipt', quantity: '120 tablets', condition: 'Sealed' },
      { at: d(-14, 9), from: 'Priya Desai', to: 'Anika Rao', fromLocation: 'QC sample inward desk', toLocation: 'HPLC lab bench 3', reason: 'Issued for testing', quantity: '80 tablets', condition: 'Intact' },
      { at: d(-7, 16), from: 'Anika Rao', to: 'QC sample store', fromLocation: 'HPLC lab bench 3', toLocation: 'Retention room · Cabinet R1', reason: 'Return of balance after testing', quantity: '40 tablets', condition: 'Intact' },
    ],
    allocation: { assignedBy: 'Meera Iyer', assignedAt: d(-14, 9), notes: '' },
    tests: [
      tests.assay('Anika Rao', { status: 'Completed', result: '100.8', testDate: d(-12) }),
      tests.related('Anika Rao', { status: 'Completed', result: 'Unknown max 0.03; total 0.09', testDate: d(-12) }),
      tests.dissolution('Anika Rao', { status: 'Completed', result: '94 (min 91)', testDate: d(-11) }),
    ],
    resultSummary: 'All results within specification. Assay 100.8%, total impurities 0.09%, dissolution 94% at 30 minutes.',
    reviews: [
      { stage: 'Technical review', reviewer: 'Meera Iyer', decision: 'Approved', comments: 'Data verified.', at: d(-9, 12) },
      { stage: 'QA review', reviewer: 'Dr. Arjun Menon', decision: 'Approved', comments: 'Batch suitable for release.', at: d(-8, 15) },
    ],
    approval: { approver: 'Dr. Arjun Menon', decision: 'Approved', at: d(-8, 15), comments: 'Certificate of analysis CoA-26-0372 issued.' },
    retention: { location: 'Retention room · Cabinet R1', periodMonths: 36, retainedUntil: d(1080), quantity: '40 tablets' },
    disposal: {},
    stageDates: { Received: d(-15, 11), 'Under Testing': d(-14, 9), Review: d(-10, 10), Approved: d(-8, 15) },
    attachments: [
      { name: 'CoA-26-0372.pdf', kind: 'Certificate of analysis', sizeKb: 220, uploadedBy: 'Dr. Arjun Menon', uploadedAt: d(-8, 15) },
      { name: 'HPLC-07-sequence-2598.pdf', kind: 'Raw data', sizeKb: 2040, uploadedBy: 'Anika Rao', uploadedAt: d(-12, 17) },
    ],
    history: [
      ...receiptHistory('SMP-26-0124', d(-15, 11), 'Priya Desai', 'Production · Compression block B'),
      { at: d(-14, 9), actor: 'Meera Iyer', action: 'Analyst allocated', detail: 'Assigned to Anika Rao' },
      { at: d(-10, 10), actor: 'Anika Rao', action: 'Submitted for review' },
      { at: d(-9, 12), actor: 'Meera Iyer', action: 'Technical review approved' },
      { at: d(-8, 15), actor: 'Dr. Arjun Menon', action: 'QA approved', detail: 'Electronic signature applied' },
    ],
  },
  {
    id: 'SMP-26-0098',
    sampleType: 'Raw material',
    batchNumber: 'RM-MCC-26-0440',
    receivedFrom: 'Warehouse · Goods receipt',
    receivedDate: d(-40, 10),
    quantity: 500,
    unit: 'g',
    storageCondition: 'Ambient (15–25 °C)',
    assignedAnalyst: 'Neha Kulkarni',
    dueDate: d(-33),
    status: 'Completed',
    description: 'Microcrystalline cellulose PH-102, excipient.',
    product: 'Microcrystalline cellulose PH-102 (RM-0112)',
    samplingDate: d(-41, 15),
    receiptDateTime: d(-40, 10),
    containerCount: 2,
    priority: 'Routine',
    requestedTests: ['Identification (IR)', 'Water content (KF)', 'Microbial limits'],
    department: 'Quality Control',
    site: 'Pune Plant 1',
    requestedBy: 'Sanjay Patil',
    acceptance: 'Accepted',
    remarks: '',
    receipt: {
      checklist: standardChecklist(),
      packagingCondition: 'Double polybag, sealed',
      sampleCondition: 'White powder',
      receivedQuantity: '500 g',
      discrepancyNotes: '',
      receiver: 'Priya Desai',
      confirmedAt: d(-40, 10),
    },
    storageLocation: 'Retention room · Cabinet R2',
    custodian: 'QC sample store',
    custody: [
      { at: d(-40, 10), from: 'Sanjay Patil', to: 'Priya Desai', fromLocation: 'Warehouse sampling booth 1', toLocation: 'QC sample inward desk', reason: 'Sample receipt', quantity: '500 g', condition: 'Sealed' },
      { at: d(-39, 9), from: 'Priya Desai', to: 'Neha Kulkarni', fromLocation: 'QC sample inward desk', toLocation: 'Wet chemistry lab', reason: 'Issued for testing', quantity: '400 g', condition: 'Intact' },
      { at: d(-30, 16), from: 'Neha Kulkarni', to: 'QC sample store', fromLocation: 'Wet chemistry lab', toLocation: 'Retention room · Cabinet R2', reason: 'Retention after completion', quantity: '100 g', condition: 'Resealed, labelled' },
    ],
    allocation: { assignedBy: 'Meera Iyer', assignedAt: d(-39, 9), notes: '' },
    tests: [
      tests.identification('Neha Kulkarni', { specification: 'SPEC/RM/MCC v4', result: 'Concordant', status: 'Completed', testDate: d(-37) }),
      tests.water('Neha Kulkarni', { specification: 'SPEC/RM/MCC v4', limit: '≤ 5.0', result: '3.6', status: 'Completed', testDate: d(-37) }),
      tests.micro('Farah Siddiqui', { specification: 'SPEC/RM/MCC v4', result: 'TAMC 40; TYMC < 10', status: 'Completed', testDate: d(-34) }),
    ],
    resultSummary: 'Complies with SPEC/RM/MCC v4. Material released to production.',
    reviews: [
      { stage: 'Technical review', reviewer: 'Meera Iyer', decision: 'Approved', comments: 'Verified.', at: d(-33, 11) },
      { stage: 'QA review', reviewer: 'Dr. Arjun Menon', decision: 'Approved', comments: 'Released.', at: d(-32, 14) },
    ],
    approval: { approver: 'Dr. Arjun Menon', decision: 'Approved', at: d(-32, 14), comments: 'Status changed to Released in ERP.' },
    retention: { location: 'Retention room · Cabinet R2', periodMonths: 12, retainedUntil: d(14), quantity: '100 g' },
    disposal: {},
    stageDates: { Received: d(-40, 10), 'Under Testing': d(-39, 9), Review: d(-34, 16), Approved: d(-32, 14), Completed: d(-30, 16) },
    attachments: [{ name: 'CoA-RM-MCC-26-0440.pdf', kind: 'Certificate of analysis', sizeKb: 198, uploadedBy: 'Dr. Arjun Menon', uploadedAt: d(-32, 14) }],
    history: [
      ...receiptHistory('SMP-26-0098', d(-40, 10), 'Priya Desai', 'Warehouse · Goods receipt'),
      { at: d(-34, 16), actor: 'Neha Kulkarni', action: 'Submitted for review' },
      { at: d(-32, 14), actor: 'Dr. Arjun Menon', action: 'QA approved', detail: 'Electronic signature applied' },
      { at: d(-30, 16), actor: 'Neha Kulkarni', action: 'Moved to retention', detail: '100 g to Cabinet R2' },
    ],
  },
  {
    id: 'SMP-25-0611',
    sampleType: 'Finished product',
    batchNumber: 'IBU400-24-1180',
    receivedFrom: 'Production · Compression block A',
    receivedDate: d(-390, 10),
    quantity: 120,
    unit: 'units',
    storageCondition: 'Ambient (15–25 °C)',
    assignedAnalyst: 'Vikram Shah',
    dueDate: d(-384),
    status: 'Completed',
    description: 'Ibuprofen 400 mg tablets, release sample. Retention period elapsed.',
    product: 'Ibuprofen Tablets 400 mg (FG-0610)',
    samplingDate: d(-390, 9),
    receiptDateTime: d(-390, 10),
    containerCount: 4,
    priority: 'Routine',
    requestedTests: ['Assay (HPLC)', 'Dissolution'],
    department: 'Quality Control',
    site: 'Pune Plant 2',
    requestedBy: 'Deepak Nair',
    acceptance: 'Accepted',
    remarks: '',
    receipt: {
      checklist: standardChecklist({ 'Certificate of analysis received': 'N/A' }),
      packagingCondition: 'Blister strips in polybag',
      sampleCondition: 'Tablets intact',
      receivedQuantity: '120 tablets',
      discrepancyNotes: '',
      receiver: 'Priya Desai',
      confirmedAt: d(-390, 10),
    },
    storageLocation: 'Retention room · Cabinet R1',
    custodian: 'QC sample store',
    custody: [
      { at: d(-390, 10), from: 'Deepak Nair', to: 'Priya Desai', fromLocation: 'Compression block A', toLocation: 'QC sample inward desk', reason: 'Sample receipt', quantity: '120 tablets', condition: 'Sealed' },
      { at: d(-380, 15), from: 'Vikram Shah', to: 'QC sample store', fromLocation: 'HPLC lab bench 1', toLocation: 'Retention room · Cabinet R1', reason: 'Retention after completion', quantity: '40 tablets', condition: 'Intact' },
    ],
    allocation: { assignedBy: 'Meera Iyer', assignedAt: d(-389, 9), notes: '' },
    tests: [
      tests.assay('Vikram Shah', { specification: 'SPEC/FP/IBU-400 v3', result: '99.9', status: 'Completed', testDate: d(-387) }),
      tests.dissolution('Vikram Shah', { specification: 'SPEC/FP/IBU-400 v3', result: '92 (min 88)', status: 'Completed', testDate: d(-386) }),
    ],
    resultSummary: 'Complies. Batch released.',
    reviews: [
      { stage: 'Technical review', reviewer: 'Meera Iyer', decision: 'Approved', comments: 'Verified.', at: d(-384, 11) },
      { stage: 'QA review', reviewer: 'Dr. Arjun Menon', decision: 'Approved', comments: 'Released.', at: d(-383, 14) },
    ],
    approval: { approver: 'Dr. Arjun Menon', decision: 'Approved', at: d(-383, 14), comments: '' },
    retention: { location: 'Retention room · Cabinet R1', periodMonths: 12, retainedUntil: d(-15), quantity: '40 tablets' },
    disposal: {},
    stageDates: { Received: d(-390, 10), 'Under Testing': d(-389, 9), Review: d(-385, 10), Approved: d(-383, 14), Completed: d(-380, 15) },
    attachments: [{ name: 'CoA-24-1180.pdf', kind: 'Certificate of analysis', sizeKb: 210, uploadedBy: 'Dr. Arjun Menon', uploadedAt: d(-383, 14) }],
    history: [
      ...receiptHistory('SMP-25-0611', d(-390, 10), 'Priya Desai', 'Production · Compression block A'),
      { at: d(-383, 14), actor: 'Dr. Arjun Menon', action: 'QA approved' },
      { at: d(-380, 15), actor: 'Vikram Shah', action: 'Moved to retention' },
      { at: d(-15, 0), actor: 'System', action: 'Retention period elapsed', detail: 'Eligible for disposal' },
    ],
  },
  {
    id: 'SMP-25-0587',
    sampleType: 'Environmental monitoring',
    batchNumber: 'EM-GRADE-B-251020',
    receivedFrom: 'Microbiology · Aseptic area Grade B',
    receivedDate: d(-360, 15),
    quantity: 12,
    unit: 'plates',
    storageCondition: 'Ambient (15–25 °C)',
    assignedAnalyst: 'Farah Siddiqui',
    dueDate: d(-353),
    status: 'Disposed',
    description: 'Settle plates and contact plates from filling room FR-1, shift A.',
    product: 'Environmental monitoring · FR-1',
    samplingDate: d(-360, 7),
    receiptDateTime: d(-360, 15),
    containerCount: 12,
    priority: 'Routine',
    requestedTests: ['Microbial limits'],
    department: 'Microbiology',
    site: 'Pune Plant 1',
    requestedBy: 'Kiran Joshi',
    acceptance: 'Accepted',
    remarks: '',
    receipt: {
      checklist: standardChecklist({ 'Certificate of analysis received': 'N/A' }),
      packagingCondition: 'Plates in sealed transport bag',
      sampleCondition: 'Media intact, no cracks',
      receivedQuantity: '12 plates',
      discrepancyNotes: '',
      receiver: 'Farah Siddiqui',
      confirmedAt: d(-360, 15),
    },
    storageLocation: 'Disposed',
    custodian: '—',
    custody: [
      { at: d(-360, 15), from: 'Kiran Joshi', to: 'Farah Siddiqui', fromLocation: 'Filling room FR-1', toLocation: 'Micro incubator INC-03', reason: 'Sample receipt and incubation', quantity: '12 plates', condition: 'Intact' },
      { at: d(-345, 11), from: 'Farah Siddiqui', to: 'Housekeeping (bio-waste)', fromLocation: 'Micro lab', toLocation: 'Autoclave AC-02', reason: 'Disposal', quantity: '12 plates', condition: 'Sealed bio-hazard bag' },
    ],
    allocation: { assignedBy: 'Meera Iyer', assignedAt: d(-360, 15), notes: '' },
    tests: [{ name: 'Microbial count (settle / contact)', method: 'STP/MB/EM/014 v5', specification: 'SPEC/EM/GRADE-B v3', limit: '< 5 CFU/plate', result: '0 – 1', unit: 'CFU/plate', analyst: 'Farah Siddiqui', testDate: d(-355), remarks: '', status: 'Completed', instrument: 'INC-03' }],
    resultSummary: 'All 12 plates within Grade B action limits.',
    reviews: [
      { stage: 'Technical review', reviewer: 'Meera Iyer', decision: 'Approved', comments: '', at: d(-353, 11) },
      { stage: 'QA review', reviewer: 'Dr. Arjun Menon', decision: 'Approved', comments: '', at: d(-352, 14) },
    ],
    approval: { approver: 'Dr. Arjun Menon', decision: 'Approved', at: d(-352, 14), comments: '' },
    retention: { location: 'Not retained', periodMonths: 0, retainedUntil: d(-352), quantity: '—' },
    disposal: { method: 'Autoclave decontamination then bio-waste incineration', date: d(-345, 11), authorizedBy: 'Dr. Arjun Menon', recordNo: 'DSP-25-0233', witness: 'Kiran Joshi', notes: 'Autoclave cycle AC-02-25-1142 passed.' },
    stageDates: { Received: d(-360, 15), 'Under Testing': d(-360, 15), Review: d(-354, 10), Approved: d(-352, 14), Completed: d(-352, 15), Disposed: d(-345, 11) },
    attachments: [{ name: 'Autoclave-cycle-AC-02-25-1142.pdf', kind: 'Disposal evidence', sizeKb: 64, uploadedBy: 'Farah Siddiqui', uploadedAt: d(-345, 11) }],
    history: [
      { at: d(-360, 15), actor: 'Farah Siddiqui', action: 'Sample registered' },
      { at: d(-352, 14), actor: 'Dr. Arjun Menon', action: 'QA approved' },
      { at: d(-345, 11), actor: 'Farah Siddiqui', action: 'Disposed', detail: 'Record DSP-25-0233, authorised by Dr. Arjun Menon' },
    ],
  },
]

export function getSample(id: string) {
  return samples.find((s) => s.id.toLowerCase() === id.toLowerCase())
}

const closed: SampleStatus[] = ['Approved', 'Completed', 'Disposed']

export function isOverdue(s: Sample) {
  return !closed.includes(s.status) && daysUntil(s.dueDate) < 0
}

export function isDisposalDue(s: Sample) {
  return s.status === 'Completed' && daysUntil(s.retention.retainedUntil) <= 30
}

export function isPendingReview(s: Sample) {
  return s.status === 'Review'
}

export function sampleMetrics() {
  return {
    total: samples.length,
    received: samples.filter((s) => s.status === 'Received').length,
    underTesting: samples.filter((s) => s.status === 'Under Testing').length,
    pendingReview: samples.filter(isPendingReview).length,
    approved: samples.filter((s) => s.status === 'Approved').length,
    overdue: samples.filter(isOverdue).length,
    completed: samples.filter((s) => s.status === 'Completed').length,
    disposalDue: samples.filter(isDisposalDue).length,
  }
}

export function testProgress(s: Sample) {
  const done = s.tests.filter((t) => t.status === 'Completed').length
  return { done, total: s.tests.length || s.requestedTests.length }
}
