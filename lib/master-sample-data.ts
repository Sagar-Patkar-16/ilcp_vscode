import { DEMO_TODAY, addDays } from '@/lib/format'
import { samples, type Sample } from '@/lib/sample-data'
import {
  coaTemplates,
  contacts,
  costings,
  groupName,
  productMaterials,
  purchaseOrders,
  quotations,
  taxes,
  testPlans,
  worksheets,
  type TestCategory,
  type TestPlanStatus,
} from '@/lib/lims-data'

export const CURRENT_USER = 'Meera Iyer'

export type MasterSampleStatus = 'Draft' | 'Submitted'

export interface MasterTestPlan {
  id: string
  name: string
  category: TestCategory | ''
  wosTest: string
  specificationId: string
  comments: string
  status: TestPlanStatus
  tests: string[]
}

export interface MasterCommercial {
  costingId: string
  quotationNumber: string
  poNumber: string
  contact: string
  currency: string
  taxName: string
}

export interface MasterSample {
  id: string
  name: string
  revision: number
  productMaterial: string
  sampleType: string
  specificationId: string
  groupId: string
  businessAssociate: string
  serviceProvider: string
  description: string
  status: MasterSampleStatus
  createdBy: string
  createdAt: string
  submittedBy?: string
  submittedAt?: string
  requires: { worksheets: boolean; coa: boolean; commercial: boolean }
  testPlan: MasterTestPlan | null
  worksheetIds: string[]
  coaTemplateId: string
  commercial: MasterCommercial
}

const d = (days: number, hour = 10) => addDays(DEMO_TODAY, days).replace(/T\d\d:/, `T${String(hour).padStart(2, '0')}:`)

const noCommercial: MasterCommercial = { costingId: '', quotationNumber: '', poNumber: '', contact: '', currency: '', taxName: '' }

function planFrom(id: string, overrides: Partial<MasterTestPlan> = {}): MasterTestPlan {
  const p = testPlans.find((t) => t.id === id)
  return {
    id,
    name: p?.name ?? '',
    category: p?.category ?? '',
    wosTest: p?.wosTest ?? '',
    specificationId: p?.specificationId ?? '',
    comments: p?.comments ?? '',
    status: p?.status === 'Draft' ? 'Draft' : 'Approved',
    tests: p?.tests ?? [],
    ...overrides,
  }
}

function base(id: string, name: string, materialCode: string, rest: Partial<MasterSample> & Pick<MasterSample, 'businessAssociate' | 'description' | 'requires'>): MasterSample {
  const m = productMaterials.find((p) => p.code === materialCode)
  return {
    id,
    name,
    revision: 2,
    productMaterial: materialCode,
    sampleType: m?.defaultSampleType ?? '',
    specificationId: m?.specificationId ?? '',
    groupId: m?.groupId ?? '',
    serviceProvider: 'None (in-house)',
    status: 'Draft',
    createdBy: CURRENT_USER,
    createdAt: d(-30),
    testPlan: null,
    worksheetIds: [],
    coaTemplateId: '',
    commercial: noCommercial,
    ...rest,
  }
}

export const initialMasterSamples: MasterSample[] = [
  base('MS-26-001', 'Paracetamol Tablets 500 mg — batch release', 'FG-1022', {
    businessAssociate: 'Sunrise Healthcare',
    serviceProvider: 'BioSure Microbiology',
    description: 'Release testing of packed PCM-500 batches for Sunrise Healthcare. Microbial limits outsourced.',
    createdAt: d(-62),
    requires: { worksheets: true, coa: true, commercial: true },
    testPlan: planFrom('TP-26-0054', { status: 'Approved' }),
    worksheetIds: ['WS-HPLC-ASSAY', 'WS-RS', 'WS-DISSO', 'WS-MICRO'],
    coaTemplateId: 'COA-T-01',
    commercial: { costingId: 'CST-26-0074', quotationNumber: 'QTN-26-0044', poNumber: '', contact: 'Ravi Teja', currency: 'INR', taxName: 'GST 18% (intra-state)' },
  }),
  base('MS-26-002', 'Purified water loop — weekly monitoring', 'UT-PW', {
    businessAssociate: 'Internal · Pune Plant 1',
    serviceProvider: 'BioSure Microbiology',
    description: 'Weekly user-point sampling of PW loop 2.',
    createdAt: d(-90),
    requires: { worksheets: true, coa: true, commercial: false },
    testPlan: planFrom('TP-26-0057'),
    coaTemplateId: 'COA-T-03',
  }),
  base('MS-26-003', 'Paracetamol API — incoming acceptance', 'RM-0041', {
    businessAssociate: 'Aurex Chemicals',
    description: 'Goods-receipt testing of Paracetamol API lots from Aurex Chemicals.',
    createdAt: d(-75),
    requires: { worksheets: true, coa: true, commercial: false },
    testPlan: planFrom('TP-26-0058', { status: 'Approved' }),
    worksheetIds: ['WS-KF', 'WS-HPLC-ASSAY'],
    coaTemplateId: 'COA-T-02',
  }),
  base('MS-26-004', 'Amoxicillin Capsules 250 mg — 6M stability', 'FG-0870', {
    revision: 3,
    businessAssociate: 'Meditrade Inc.',
    description: 'Customer-funded ICH stability programme, 6-month pull.',
    createdAt: d(-120),
    requires: { worksheets: true, coa: true, commercial: true },
    testPlan: planFrom('TP-26-0052'),
    worksheetIds: ['WS-HPLC-ASSAY', 'WS-DISSO', 'WS-KF'],
    coaTemplateId: 'COA-T-04',
    commercial: { costingId: 'CST-26-0071', quotationNumber: 'QTN-26-0042', poNumber: 'PO-26-0318', contact: 'Laura Chen', currency: 'USD', taxName: 'Export (zero-rated)' },
  }),
  base('MS-26-005', 'Metformin Tablets 500 mg — final blend', 'FG-0455', {
    businessAssociate: 'Internal · Pune Plant 1',
    description: 'In-process blend uniformity and moisture before compression.',
    createdAt: d(-80),
    requires: { worksheets: true, coa: false, commercial: false },
    testPlan: planFrom('TP-26-0049'),
    worksheetIds: ['WS-HPLC-ASSAY', 'WS-KF'],
  }),
  base('MS-26-006', 'Alu foil printed PCM-500 — incoming inspection', 'PM-2210', {
    businessAssociate: 'Internal · Pune Plant 1',
    description: 'Visual and identity checks of printed foil rolls.',
    createdAt: d(-70),
    requires: { worksheets: false, coa: false, commercial: false },
    testPlan: planFrom('TP-26-0046'),
  }),
  base('MS-26-007', 'Microcrystalline cellulose PH-102 — incoming', 'RM-0112', {
    businessAssociate: '',
    description: 'Vendor under requalification. Business associate and test plan to be confirmed.',
    createdAt: d(-3),
    requires: { worksheets: true, coa: true, commercial: false },
  }),
  base('MS-26-008', 'Ibuprofen Tablets 400 mg — contract release', 'FG-0610', {
    businessAssociate: 'Nordic Pharma Partners',
    serviceProvider: 'Analytica Labs',
    description: 'Contract release testing for Nordic Pharma Partners.',
    createdAt: d(-40),
    requires: { worksheets: true, coa: true, commercial: true },
    testPlan: { id: 'TP-26-0060', name: 'IBU-400 contract release', category: 'Instrumental', wosTest: 'WOS-HPLC-01', specificationId: 'SPEC/FP/IBU-400 v3', comments: '', status: 'Draft', tests: ['Assay (HPLC)', 'Dissolution', 'Appearance'] },
    worksheetIds: ['WS-HPLC-ASSAY', 'WS-DISSO'],
    coaTemplateId: 'COA-T-01',
    commercial: { ...noCommercial, contact: 'Elin Lindqvist', currency: 'EUR' },
  }),
  base('MS-26-009', 'Grade B aseptic area — environmental monitoring', 'EM-GRB', {
    businessAssociate: 'Internal · Pune Plant 1',
    serviceProvider: 'BioSure Microbiology',
    description: 'Settle, contact and active air plates for Grade B.',
    createdAt: d(-100),
    requires: { worksheets: true, coa: false, commercial: false },
    testPlan: { id: 'TP-26-0035', name: 'Grade B routine EM', category: 'Microbiological', wosTest: 'WOS-MB-01', specificationId: 'SPEC/MB/GEN v2', comments: 'Plates incubated 5 days at 20–25 °C then 30–35 °C.', status: 'Approved', tests: ['Microbial limits'] },
    worksheetIds: ['WS-MICRO'],
  }),
]

/** Existing samples were registered against the previous (submitted) revision of their master sample. */
export const initialSampleMasters: Record<string, { masterId: string; revision: number }> = {
  'SMP-26-0148': { masterId: 'MS-26-003', revision: 1 },
  'SMP-26-0147': { masterId: 'MS-26-002', revision: 1 },
  'SMP-26-0142': { masterId: 'MS-26-001', revision: 1 },
  'SMP-26-0139': { masterId: 'MS-26-004', revision: 2 },
  'SMP-26-0135': { masterId: 'MS-26-005', revision: 1 },
  'SMP-26-0131': { masterId: 'MS-26-006', revision: 1 },
  'SMP-26-0124': { masterId: 'MS-26-001', revision: 1 },
  'SMP-26-0098': { masterId: 'MS-26-007', revision: 1 },
  'SMP-25-0611': { masterId: 'MS-26-008', revision: 1 },
  'SMP-25-0587': { masterId: 'MS-26-009', revision: 1 },
}

export const WORKSHEET_DESCRIPTIONS: Record<string, string> = {
  'WS-HPLC-ASSAY': 'Weighing, system suitability and % label claim calculation for HPLC assay.',
  'WS-DISSO': 'Six-vessel dissolution with stage S1/S2 evaluation.',
  'WS-MICRO': 'TAMC/TYMC plate counts with dilution factor.',
  'WS-KF': 'Volumetric Karl Fischer titration with factor check.',
  'WS-RS': 'Known and unknown impurity profile by HPLC.',
}

export const COA_DESCRIPTIONS: Record<string, string> = {
  'COA-T-01': 'Release certificate for finished oral solid dosage batches.',
  'COA-T-02': 'Acceptance certificate for incoming raw materials.',
  'COA-T-03': 'Analysis report for purified water sampling points.',
  'COA-T-04': 'Customer-facing certificate for contract and stability testing.',
}

/* ---------- Validation ---------- */

export type SectionKey = 'basic' | 'tests' | 'worksheets' | 'coa' | 'commercial'

export interface SectionCheck {
  key: SectionKey
  label: string
  required: boolean
  ok: boolean
  messages: string[]
}

export function validateMaster(m: MasterSample): SectionCheck[] {
  const basic: string[] = []
  if (!m.name.trim()) basic.push('Enter a master sample name.')
  if (!m.productMaterial) basic.push('Select a product material.')
  if (!m.sampleType) basic.push('Select a sample type.')
  if (!m.specificationId) basic.push('Select a specification ID.')
  if (!m.groupId) basic.push('Select a group name.')
  if (!m.businessAssociate) basic.push('Select a business associate.')

  const tests: string[] = []
  if (!m.testPlan) tests.push('Configure a test plan.')
  else {
    if (!m.testPlan.id.trim() || !m.testPlan.name.trim()) tests.push('Enter the test plan ID and name.')
    if (!m.testPlan.tests.length) tests.push('Add at least one test to the test plan.')
  }

  const ws: string[] = []
  if (m.requires.worksheets) {
    if (!m.worksheetIds.length) ws.push('Associate at least one worksheet.')
    const missing = (m.testPlan?.tests ?? []).filter((t) => worksheets.some((w) => w.test === t) && !m.worksheetIds.some((id) => worksheets.find((w) => w.id === id)?.test === t))
    if (m.worksheetIds.length && missing.length) ws.push(`Worksheet available but not associated for: ${missing.join(', ')}.`)
  }

  const coa: string[] = []
  if (m.requires.coa) {
    const t = coaTemplates.find((c) => c.id === m.coaTemplateId)
    if (!t) coa.push('Select a COA template.')
    else if (t.status !== 'Active') coa.push(`${t.id} is inactive. Select an active COA template.`)
  }

  const com: string[] = []
  if (m.requires.commercial) {
    const c = m.commercial
    if (!c.costingId) com.push('Select a test costing.')
    if (!c.quotationNumber) com.push('Select a test quotation.')
    if (!c.contact) com.push('Select a contact person.')
    if (!c.currency) com.push('Select a currency.')
    if (!c.taxName) com.push('Select a tax registration.')
  }

  return [
    { key: 'basic', label: 'Basic master sample details', required: true, ok: !basic.length, messages: basic },
    { key: 'tests', label: 'Test planning', required: true, ok: !tests.length, messages: tests },
    { key: 'worksheets', label: 'Worksheet management', required: m.requires.worksheets, ok: !ws.length, messages: ws },
    { key: 'coa', label: 'COA template', required: m.requires.coa, ok: !coa.length, messages: coa },
    { key: 'commercial', label: 'Commercial master', required: m.requires.commercial, ok: !com.length, messages: com },
  ]
}

export const canSubmit = (m: MasterSample) => validateMaster(m).every((c) => c.ok)

/* ---------- Registered samples ---------- */

export interface RegistrationInput {
  id: string
  batchNumber: string
  receivedFrom: string
  quantity: number
  unit: string
  storageCondition: Sample['storageCondition']
  dueDate: string
  description?: string
  priority?: Sample['priority']
  department?: string
  site?: string
  requestedBy?: string
  remarks?: string
  containerCount?: number
  samplingDate?: string
  receiptDateTime?: string
}

export function buildRegisteredSample(master: MasterSample, input: RegistrationInput): Sample {
  const template = samples.find((s) => s.status === 'Received') ?? samples[0]
  const material = productMaterials.find((p) => p.code === master.productMaterial)
  const registeredAt = DEMO_TODAY
  return {
    ...template,
    id: input.id,
    sampleType: (master.sampleType || template.sampleType) as Sample['sampleType'],
    batchNumber: input.batchNumber,
    receivedFrom: input.receivedFrom,
    receivedDate: registeredAt,
    quantity: input.quantity,
    unit: input.unit,
    storageCondition: input.storageCondition,
    assignedAnalyst: undefined,
    allocation: undefined,
    dueDate: input.dueDate.length === 10 ? `${input.dueDate}T17:00:00.000Z` : input.dueDate,
    status: 'Received',
    description: input.description || master.description,
    product: material ? `${material.name} (${material.code})` : master.name,
    samplingDate: input.samplingDate ? `${input.samplingDate}T09:00:00.000Z` : registeredAt,
    receiptDateTime: input.receiptDateTime ? `${input.receiptDateTime}:00.000Z` : registeredAt,
    containerCount: input.containerCount ?? 1,
    priority: input.priority ?? 'Routine',
    requestedTests: master.testPlan?.tests ?? [],
    department: input.department ?? template.department,
    site: input.site ?? template.site,
    requestedBy: input.requestedBy || CURRENT_USER,
    acceptance: 'Pending',
    remarks: input.remarks ?? '',
    receipt: { ...template.receipt, confirmedAt: undefined, receivedQuantity: `${input.quantity} ${input.unit}`, discrepancyNotes: '' },
    custody: [],
    tests: [],
    resultSummary: '',
    stageDates: { Received: registeredAt },
    attachments: [],
    history: [{ at: registeredAt, actor: CURRENT_USER, action: 'Sample registered', detail: `From master sample ${master.id} rev ${master.revision}` }],
  }
}

/* ---------- Lookups ---------- */

export function masterRefs(m: MasterSample) {
  const costing = costings.find((c) => c.id === m.commercial.costingId)
  return {
    material: productMaterials.find((p) => p.code === m.productMaterial),
    groupName: m.groupId ? groupName(m.groupId) : '',
    worksheets: m.worksheetIds.map((id) => worksheets.find((w) => w.id === id)).filter((w) => w !== undefined),
    coa: coaTemplates.find((c) => c.id === m.coaTemplateId),
    costing,
    quotation: quotations.find((q) => q.number === m.commercial.quotationNumber),
    po: purchaseOrders.find((p) => p.number === m.commercial.poNumber),
    tax: taxes.find((t) => t.name === m.commercial.taxName),
    contact: contacts.find((c) => c.name === m.commercial.contact),
  }
}
