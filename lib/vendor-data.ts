import { daysUntil } from '@/lib/format'
import type { HistoryEntry } from '@/components/ilcp/ops/ops-shared'

export const VENDOR_CATEGORIES = ['Chemicals & reagents', 'Reference standards', 'Chromatography consumables', 'Lab consumables', 'Calibration services', 'Equipment & AMC'] as const
export const APPROVAL_STATUSES = ['Approved', 'Conditionally approved', 'Pending approval', 'Under assessment', 'Suspended', 'Disqualified'] as const
export const QUALIFICATION_STATUSES = ['Qualified', 'In qualification', 'Requalification due', 'Not qualified'] as const
export const ASSESSMENT_STATUSES = ['Not started', 'In progress', 'Completed', 'Rejected'] as const
export const RISK_LEVELS = ['Low', 'Medium', 'High'] as const
export const VENDOR_STAGES = ['Vendor request', 'Assessment', 'Qualification', 'Approved (AVL)', 'Vendor audit', 'Requalification / review'] as const
export const CRITICALITY = ['Critical (GMP impact)', 'Major', 'Minor'] as const

export const ASSESSMENT_AREAS = [
  { area: 'Quality management system', guidance: 'ISO 9001 / ISO 17025 / ISO 17034 certification and scope', proposed: false },
  { area: 'Regulatory compliance', guidance: 'Licences, GMP status, regulatory inspection history', proposed: false },
  { area: 'Documentation & CoA', guidance: 'Certificate of analysis content, traceability, retention', proposed: false },
  { area: 'Supply reliability', guidance: 'Lead time, capacity, on-time delivery history', proposed: false },
  { area: 'Change notification', guidance: 'Commitment to notify process, site or specification changes', proposed: true },
  { area: 'Data integrity', guidance: 'ALCOA+ controls for supplied data and certificates', proposed: true },
  { area: 'Commercial terms', guidance: 'Pricing stability, payment terms, contract coverage', proposed: true },
] as const

export const CHECKLIST_ITEMS = [
  'Vendor questionnaire received and reviewed',
  'Quality certificate (ISO) verified and in date',
  'Regulatory licences / registrations verified',
  'Sample or trial lot evaluated by QC',
  'CoA format reviewed against specification',
  'Quality agreement signed',
  'Vendor audit completed (critical vendors)',
  'QA approval and AVL entry signed',
] as const

export type VendorCategory = (typeof VENDOR_CATEGORIES)[number]
export type ApprovalStatus = (typeof APPROVAL_STATUSES)[number]
export type QualificationStatus = (typeof QUALIFICATION_STATUSES)[number]
export type AssessmentStatus = (typeof ASSESSMENT_STATUSES)[number]
export type RiskLevel = (typeof RISK_LEVELS)[number]
export type ChecklistState = 'Complete' | 'Pending' | 'Not applicable'

export type AssessmentScore = { area: string; score?: number; remark?: string }
export type ChecklistEntry = { item: string; state: ChecklistState; evidence?: string; by?: string; date?: string }
export type VendorAudit = { id: string; date: string; type: 'On-site' | 'Remote' | 'Questionnaire'; auditor: string; status: 'Planned' | 'Completed' | 'Report pending'; outcome?: 'Satisfactory' | 'Satisfactory with observations' | 'Unsatisfactory'; findings: number; capa?: string }
export type RiskFactor = { factor: string; level: RiskLevel; note: string }
export type ReviewRecord = { date: string; type: 'Initial approval' | 'Periodic review' | 'Requalification' | 'For-cause review'; reviewer: string; outcome: string }

export type Vendor = {
  id: string
  name: string
  category: VendorCategory
  contactName: string
  email: string
  phone: string
  address: string
  supplies: string[]
  criticality: (typeof CRITICALITY)[number]
  approvalStatus: ApprovalStatus
  qualificationStatus: QualificationStatus
  assessmentStatus: AssessmentStatus
  riskScore: number
  riskLevel: RiskLevel
  lastReview?: string
  nextReview?: string
  approvedUntil?: string
  stage: number
  requestedBy: string
  requestedOn: string
  justification: string
  certifications: string[]
  taxId?: string
  website?: string
  performance?: { onTimeDelivery: number; rejectionRate: number; complaints: number }
  assessment: { assessor?: string; date?: string; scores: AssessmentScore[]; summary?: string }
  checklist: ChecklistEntry[]
  audits: VendorAudit[]
  riskFactors: RiskFactor[]
  reviews: ReviewRecord[]
  materialIds: string[]
  history: HistoryEntry[]
}

function scores(values: (number | undefined)[], remarks: Record<number, string> = {}): AssessmentScore[] {
  return ASSESSMENT_AREAS.map((a, i) => ({ area: a.area, score: values[i], remark: remarks[i] }))
}

function checklist(states: ChecklistState[], by = 'Priya Raman', date = '2024-03-12'): ChecklistEntry[] {
  return CHECKLIST_ITEMS.map((item, i) => {
    const state = states[i] ?? 'Pending'
    return { item, state, by: state === 'Complete' ? by : undefined, date: state === 'Complete' ? date : undefined, evidence: state === 'Complete' ? `QA-VQ-${String(i + 1).padStart(2, '0')}` : undefined }
  })
}

const C: ChecklistState = 'Complete'
const P: ChecklistState = 'Pending'
const NA: ChecklistState = 'Not applicable'

export const vendors: Vendor[] = [
  {
    id: 'VEN-0012',
    name: 'Merck Life Science',
    category: 'Chemicals & reagents',
    contactName: 'Anika Shah',
    email: 'qa.supplier@merck-ls.example',
    phone: '+91 22 4000 1200',
    address: 'Godrej One, Vikhroli East, Mumbai 400079, India',
    supplies: ['HPLC & LC-MS grade solvents', 'Analytical reagents', 'Buffer salts', 'Volumetric solutions'],
    criticality: 'Critical (GMP impact)',
    approvalStatus: 'Approved',
    qualificationStatus: 'Qualified',
    assessmentStatus: 'Completed',
    riskScore: 18,
    riskLevel: 'Low',
    lastReview: '2026-03-18',
    nextReview: '2027-03-18',
    approvedUntil: '2027-03-31',
    stage: 3,
    requestedBy: 'Daniel Okafor',
    requestedOn: '2021-01-11',
    justification: 'Primary supplier of chromatography solvents and analytical reagents for QC.',
    certifications: ['ISO 9001:2015', 'ISO 14001:2015'],
    taxId: '27AAACM1234F1Z5',
    website: 'merck-ls.example',
    performance: { onTimeDelivery: 97, rejectionRate: 0.4, complaints: 1 },
    assessment: { assessor: 'Priya Raman', date: '2026-03-10', scores: scores([5, 5, 5, 4, 4, 5, 4]), summary: 'Mature QMS, complete CoAs, consistent supply. Approved for continued use.' },
    checklist: checklist([C, C, C, C, C, C, C, C], 'Priya Raman', '2021-02-26'),
    audits: [
      { id: 'VA-26-004', date: '2026-02-24', type: 'Remote', auditor: 'Priya Raman', status: 'Completed', outcome: 'Satisfactory', findings: 0 },
      { id: 'VA-23-011', date: '2023-05-16', type: 'On-site', auditor: 'Marcus Lee', status: 'Completed', outcome: 'Satisfactory with observations', findings: 2 },
    ],
    riskFactors: [
      { factor: 'Quality history', level: 'Low', note: '1 minor complaint in 12 months' },
      { factor: 'Supply continuity', level: 'Low', note: 'Local warehouse, 3-day lead time' },
      { factor: 'Regulatory', level: 'Low', note: 'No adverse inspection outcomes' },
      { factor: 'Single source', level: 'Medium', note: 'Sole source for LC-MS grade acetonitrile' },
    ],
    reviews: [
      { date: '2026-03-18', type: 'Periodic review', reviewer: 'Priya Raman', outcome: 'Approval continued for 12 months' },
      { date: '2025-03-20', type: 'Periodic review', reviewer: 'Priya Raman', outcome: 'Approval continued' },
      { date: '2021-03-01', type: 'Initial approval', reviewer: 'Marcus Lee', outcome: 'Approved and added to AVL' },
    ],
    materialIds: ['INV-CH-0104', 'INV-CH-0088'],
    history: [
      { at: '2026-03-18T10:20:00.000Z', actor: 'Priya Raman', action: 'Periodic review completed', detail: 'Approval continued until 31 Mar 2027' },
      { at: '2026-02-24T14:00:00.000Z', actor: 'Priya Raman', action: 'Remote audit closed', detail: 'VA-26-004 · Satisfactory, no findings' },
      { at: '2021-03-01T09:00:00.000Z', actor: 'Marcus Lee', action: 'Added to Approved Vendor List' },
    ],
  },
  {
    id: 'VEN-0018',
    name: 'Thermo Fisher Scientific',
    category: 'Chemicals & reagents',
    contactName: 'Rahul Menon',
    email: 'supplier.quality@thermofisher.example',
    phone: '+91 80 4120 7700',
    address: 'Whitefield Industrial Area, Bengaluru 560066, India',
    supplies: ['Reagents', 'Karl Fischer reagents', 'Sample preparation kits'],
    criticality: 'Major',
    approvalStatus: 'Approved',
    qualificationStatus: 'Requalification due',
    assessmentStatus: 'Completed',
    riskScore: 32,
    riskLevel: 'Medium',
    lastReview: '2025-10-28',
    nextReview: '2026-10-28',
    approvedUntil: '2026-11-15',
    stage: 5,
    requestedBy: 'Sofia Alvarez',
    requestedOn: '2022-06-02',
    justification: 'Second source for reagents and Karl Fischer consumables.',
    certifications: ['ISO 9001:2015'],
    website: 'thermofisher.example',
    performance: { onTimeDelivery: 88, rejectionRate: 1.2, complaints: 3 },
    assessment: { assessor: 'Priya Raman', date: '2025-10-20', scores: scores([5, 4, 4, 3, 4, 4, 3], { 3: 'Two delayed deliveries in Q3' }), summary: 'Acceptable. Monitor delivery performance.' },
    checklist: checklist([C, C, C, C, C, C, NA, C], 'Priya Raman', '2022-07-14'),
    audits: [{ id: 'VA-22-019', date: '2022-07-05', type: 'Questionnaire', auditor: 'Priya Raman', status: 'Completed', outcome: 'Satisfactory', findings: 0 }],
    riskFactors: [
      { factor: 'Quality history', level: 'Medium', note: '3 complaints in 12 months (labelling, damaged pack)' },
      { factor: 'Supply continuity', level: 'Medium', note: 'On-time delivery 88% (target ≥ 95%)' },
      { factor: 'Regulatory', level: 'Low', note: 'No adverse findings' },
      { factor: 'Single source', level: 'Low', note: 'Alternative vendor approved' },
    ],
    reviews: [
      { date: '2025-10-28', type: 'Periodic review', reviewer: 'Priya Raman', outcome: 'Approval continued with delivery monitoring' },
      { date: '2022-07-20', type: 'Initial approval', reviewer: 'Priya Raman', outcome: 'Approved and added to AVL' },
    ],
    materialIds: ['INV-RG-0203'],
    history: [
      { at: '2026-09-28T08:00:00.000Z', actor: 'System', action: 'Requalification reminder', detail: 'Annual review due 28 Oct 2026' },
      { at: '2025-10-28T11:00:00.000Z', actor: 'Priya Raman', action: 'Periodic review completed' },
    ],
  },
  {
    id: 'VEN-0021',
    name: 'USP Reference Standards',
    category: 'Reference standards',
    contactName: 'Customer Quality Desk',
    email: 'rs.quality@usp.example',
    phone: '+1 301 881 0666',
    address: '12601 Twinbrook Parkway, Rockville, MD 20852, USA',
    supplies: ['USP primary reference standards', 'Impurity reference standards'],
    criticality: 'Critical (GMP impact)',
    approvalStatus: 'Approved',
    qualificationStatus: 'Qualified',
    assessmentStatus: 'Completed',
    riskScore: 12,
    riskLevel: 'Low',
    lastReview: '2026-01-22',
    nextReview: '2028-01-22',
    approvedUntil: '2028-01-31',
    stage: 3,
    requestedBy: 'Daniel Okafor',
    requestedOn: '2020-09-14',
    justification: 'Compendial primary reference standards; pharmacopoeial source.',
    certifications: ['ISO 17034', 'ISO/IEC 17025'],
    website: 'usp.example',
    performance: { onTimeDelivery: 95, rejectionRate: 0, complaints: 0 },
    assessment: { assessor: 'Marcus Lee', date: '2026-01-15', scores: scores([5, 5, 5, 4, 5, 5, 3]), summary: 'Pharmacopoeial source. Two-year review cycle.' },
    checklist: checklist([C, C, C, NA, C, NA, NA, C], 'Marcus Lee', '2020-10-02'),
    audits: [],
    riskFactors: [
      { factor: 'Quality history', level: 'Low', note: 'No complaints' },
      { factor: 'Supply continuity', level: 'Medium', note: 'Import lead time 4–6 weeks' },
      { factor: 'Regulatory', level: 'Low', note: 'Compendial authority' },
      { factor: 'Single source', level: 'Low', note: 'Pharmacopoeial requirement' },
    ],
    reviews: [
      { date: '2026-01-22', type: 'Periodic review', reviewer: 'Marcus Lee', outcome: 'Approval continued for 24 months' },
      { date: '2020-10-05', type: 'Initial approval', reviewer: 'Marcus Lee', outcome: 'Approved and added to AVL' },
    ],
    materialIds: ['INV-RS-0044'],
    history: [{ at: '2026-01-22T09:30:00.000Z', actor: 'Marcus Lee', action: 'Periodic review completed' }],
  },
  {
    id: 'VEN-0027',
    name: 'Chromacore Separations',
    category: 'Chromatography consumables',
    contactName: 'Elena Petrova',
    email: 'quality@chromacore.example',
    phone: '+44 1223 555 270',
    address: 'Cambridge Science Park, Cambridge CB4 0FW, United Kingdom',
    supplies: ['HPLC / UHPLC columns', 'Guard cartridges', 'SPE cartridges'],
    criticality: 'Major',
    approvalStatus: 'Conditionally approved',
    qualificationStatus: 'Qualified',
    assessmentStatus: 'Completed',
    riskScore: 46,
    riskLevel: 'Medium',
    lastReview: '2026-06-10',
    nextReview: '2026-12-10',
    approvedUntil: '2026-12-31',
    stage: 4,
    requestedBy: 'Sofia Alvarez',
    requestedOn: '2025-11-03',
    justification: 'Alternative column source to reduce lead time for C18 columns.',
    certifications: ['ISO 9001:2015'],
    performance: { onTimeDelivery: 92, rejectionRate: 2.1, complaints: 2 },
    assessment: { assessor: 'Priya Raman', date: '2026-01-28', scores: scores([4, 4, 3, 4, 3, 3, 4], { 2: 'Column test chromatograms not supplied with every lot' }), summary: 'Conditional approval pending lot-specific test reports.' },
    checklist: checklist([C, C, C, C, C, C, C, C], 'Priya Raman', '2026-02-12'),
    audits: [{ id: 'VA-26-018', date: '2026-11-18', type: 'On-site', auditor: 'Marcus Lee', status: 'Planned', findings: 0 }, { id: 'VA-26-007', date: '2026-02-05', type: 'Remote', auditor: 'Marcus Lee', status: 'Completed', outcome: 'Satisfactory with observations', findings: 3, capa: 'CAPA-2026-0031' }],
    riskFactors: [
      { factor: 'Quality history', level: 'Medium', note: 'Rejection rate 2.1% (2 lots failed SST)' },
      { factor: 'Supply continuity', level: 'Medium', note: 'Imported, 3-week lead time' },
      { factor: 'Regulatory', level: 'Low', note: 'No adverse findings' },
      { factor: 'Audit observations', level: 'High', note: '3 observations open under CAPA' },
    ],
    reviews: [
      { date: '2026-06-10', type: 'For-cause review', reviewer: 'Priya Raman', outcome: 'Conditional approval continued; follow-up audit scheduled' },
      { date: '2026-02-14', type: 'Initial approval', reviewer: 'Priya Raman', outcome: 'Conditionally approved for 6 months' },
    ],
    materialIds: [],
    history: [
      { at: '2026-09-20T09:00:00.000Z', actor: 'Marcus Lee', action: 'On-site audit scheduled', detail: 'VA-26-018 · 18 Nov 2026' },
      { at: '2026-06-10T15:00:00.000Z', actor: 'Priya Raman', action: 'For-cause review', detail: 'Triggered by two SST failures' },
    ],
  },
  {
    id: 'VEN-0034',
    name: 'LabServe Consumables',
    category: 'Lab consumables',
    contactName: 'Vikram Desai',
    email: 'orders@labserve.example',
    phone: '+91 20 6730 3400',
    address: 'Hinjewadi Phase II, Pune 411057, India',
    supplies: ['Vials and caps', 'Syringe filters', 'Pipette tips', 'Glassware'],
    criticality: 'Minor',
    approvalStatus: 'Approved',
    qualificationStatus: 'Qualified',
    assessmentStatus: 'Completed',
    riskScore: 22,
    riskLevel: 'Low',
    lastReview: '2025-11-20',
    nextReview: '2026-11-20',
    approvedUntil: '2026-11-30',
    stage: 3,
    requestedBy: 'Hannah Becker',
    requestedOn: '2023-04-10',
    justification: 'Local supplier for routine consumables with short lead time.',
    certifications: ['ISO 9001:2015'],
    performance: { onTimeDelivery: 96, rejectionRate: 0.6, complaints: 1 },
    assessment: { assessor: 'Hannah Becker', date: '2025-11-14', scores: scores([4, 4, 4, 5, 3, 3, 4]) },
    checklist: checklist([C, C, NA, C, C, C, NA, C], 'Hannah Becker', '2023-05-02'),
    audits: [],
    riskFactors: [
      { factor: 'Quality history', level: 'Low', note: '1 complaint (cap fit)' },
      { factor: 'Supply continuity', level: 'Low', note: 'Next-day delivery' },
      { factor: 'Regulatory', level: 'Low', note: 'Non-GMP consumables' },
    ],
    reviews: [{ date: '2025-11-20', type: 'Periodic review', reviewer: 'Hannah Becker', outcome: 'Approval continued' }],
    materialIds: ['INV-CN-0412', 'INV-CN-0450'],
    history: [{ at: '2025-11-20T10:00:00.000Z', actor: 'Hannah Becker', action: 'Periodic review completed' }],
  },
  {
    id: 'VEN-0041',
    name: 'Precision Calibration Services',
    category: 'Calibration services',
    contactName: 'Arjun Iyer',
    email: 'service@precal.example',
    phone: '+91 44 2450 4100',
    address: 'Guindy Industrial Estate, Chennai 600032, India',
    supplies: ['Balance calibration (NABL)', 'Pipette calibration', 'Temperature mapping'],
    criticality: 'Critical (GMP impact)',
    approvalStatus: 'Approved',
    qualificationStatus: 'Requalification due',
    assessmentStatus: 'In progress',
    riskScore: 38,
    riskLevel: 'Medium',
    lastReview: '2025-09-30',
    nextReview: '2026-09-30',
    approvedUntil: '2026-10-31',
    stage: 5,
    requestedBy: 'Marcus Lee',
    requestedOn: '2022-08-01',
    justification: 'NABL-accredited calibration of balances, pipettes and thermal equipment.',
    certifications: ['ISO/IEC 17025 (NABL)'],
    performance: { onTimeDelivery: 90, rejectionRate: 0, complaints: 2 },
    assessment: { assessor: 'Marcus Lee', date: '2026-10-05', scores: scores([5, 4, 4, undefined, undefined, undefined, undefined]), summary: 'Requalification assessment in progress.' },
    checklist: checklist([C, C, C, NA, C, C, P, P], 'Marcus Lee', '2026-10-05'),
    audits: [{ id: 'VA-26-021', date: '2026-10-22', type: 'On-site', auditor: 'Marcus Lee', status: 'Planned', findings: 0 }],
    riskFactors: [
      { factor: 'Accreditation scope', level: 'Medium', note: 'NABL certificate renewal pending (expires Dec 2026)' },
      { factor: 'Service delays', level: 'Medium', note: '2 late certificates in 12 months' },
      { factor: 'Regulatory', level: 'Low', note: 'No adverse findings' },
    ],
    reviews: [{ date: '2025-09-30', type: 'Periodic review', reviewer: 'Marcus Lee', outcome: 'Approval continued' }],
    materialIds: [],
    history: [
      { at: '2026-10-05T09:00:00.000Z', actor: 'Marcus Lee', action: 'Requalification started', detail: 'Annual review overdue since 30 Sep 2026' },
      { at: '2026-09-30T08:00:00.000Z', actor: 'System', action: 'Review overdue alert raised' },
    ],
  },
  {
    id: 'VEN-0045',
    name: 'Apex Instruments Service',
    category: 'Equipment & AMC',
    contactName: 'Neha Kulkarni',
    email: 'amc@apexinstruments.example',
    phone: '+91 79 2658 4500',
    address: 'GIDC Naroda, Ahmedabad 382330, India',
    supplies: ['HPLC / GC annual maintenance contracts', 'Breakdown service', 'Spare parts'],
    criticality: 'Major',
    approvalStatus: 'Approved',
    qualificationStatus: 'Qualified',
    assessmentStatus: 'Completed',
    riskScore: 28,
    riskLevel: 'Low',
    lastReview: '2026-04-15',
    nextReview: '2027-04-15',
    approvedUntil: '2027-04-30',
    stage: 3,
    requestedBy: 'Marcus Lee',
    requestedOn: '2024-02-12',
    justification: 'OEM-authorised service partner for HPLC and GC systems.',
    certifications: ['ISO 9001:2015', 'OEM service authorisation'],
    performance: { onTimeDelivery: 94, rejectionRate: 0, complaints: 1 },
    assessment: { assessor: 'Marcus Lee', date: '2026-04-08', scores: scores([4, 4, 4, 4, 4, 4, 3]) },
    checklist: checklist([C, C, C, NA, NA, C, C, C], 'Marcus Lee', '2024-03-20'),
    audits: [{ id: 'VA-24-006', date: '2024-03-12', type: 'On-site', auditor: 'Marcus Lee', status: 'Completed', outcome: 'Satisfactory', findings: 1 }],
    riskFactors: [
      { factor: 'Response time', level: 'Low', note: 'Average 18 h breakdown response' },
      { factor: 'Engineer competence', level: 'Low', note: 'OEM-trained engineers' },
      { factor: 'Spare availability', level: 'Medium', note: 'Imported spares for older GC models' },
    ],
    reviews: [{ date: '2026-04-15', type: 'Periodic review', reviewer: 'Marcus Lee', outcome: 'Approval continued' }],
    materialIds: [],
    history: [{ at: '2026-04-15T10:00:00.000Z', actor: 'Marcus Lee', action: 'Periodic review completed' }],
  },
  {
    id: 'VEN-0052',
    name: 'NovaChem Reagents',
    category: 'Chemicals & reagents',
    contactName: 'Karan Malhotra',
    email: 'sales@novachem.example',
    phone: '+91 40 2311 5200',
    address: 'IDA Jeedimetla, Hyderabad 500055, India',
    supplies: ['Ion-pair reagents', 'Derivatisation reagents'],
    criticality: 'Major',
    approvalStatus: 'Under assessment',
    qualificationStatus: 'Not qualified',
    assessmentStatus: 'In progress',
    riskScore: 55,
    riskLevel: 'Medium',
    stage: 1,
    requestedBy: 'Sofia Alvarez',
    requestedOn: '2026-09-08',
    justification: 'Lower-cost source for ion-pair reagents used in method AM-112.',
    certifications: ['ISO 9001:2015 (claimed, not yet verified)'],
    assessment: { assessor: 'Priya Raman', date: '2026-10-02', scores: scores([3, 3, undefined, 4, undefined, undefined, 5], { 0: 'Certificate copy requested', 1: 'Manufacturing licence copy awaited' }), summary: 'Questionnaire received; awaiting certificate and licence copies.' },
    checklist: checklist([C, P, P, P, P, P, P, P], 'Priya Raman', '2026-09-25'),
    audits: [],
    riskFactors: [
      { factor: 'Quality history', level: 'Medium', note: 'New vendor, no history' },
      { factor: 'Documentation', level: 'High', note: 'Certificates not yet verified' },
      { factor: 'Supply continuity', level: 'Low', note: 'Local manufacturer' },
    ],
    reviews: [],
    materialIds: [],
    history: [
      { at: '2026-10-02T12:00:00.000Z', actor: 'Priya Raman', action: 'Assessment started', detail: 'Questionnaire reviewed' },
      { at: '2026-09-08T09:15:00.000Z', actor: 'Sofia Alvarez', action: 'Vendor request raised' },
    ],
  },
  {
    id: 'VEN-0058',
    name: 'Sigma Glassworks',
    category: 'Lab consumables',
    contactName: 'Tomás Ruiz',
    email: 'info@sigmaglass.example',
    phone: '+91 265 233 5800',
    address: 'Makarpura GIDC, Vadodara 390010, India',
    supplies: ['Class A volumetric glassware'],
    criticality: 'Major',
    approvalStatus: 'Suspended',
    qualificationStatus: 'Not qualified',
    assessmentStatus: 'Completed',
    riskScore: 78,
    riskLevel: 'High',
    lastReview: '2026-08-21',
    nextReview: '2026-11-21',
    stage: 5,
    requestedBy: 'Hannah Becker',
    requestedOn: '2023-01-16',
    justification: 'Class A volumetric glassware with calibration certificates.',
    certifications: ['ISO 9001:2015'],
    performance: { onTimeDelivery: 81, rejectionRate: 6.5, complaints: 5 },
    assessment: { assessor: 'Hannah Becker', date: '2026-08-14', scores: scores([3, 3, 2, 2, 2, 3, 3], { 2: 'Calibration certificates missing serial numbers' }), summary: 'Unsatisfactory. Supply suspended pending CAPA.' },
    checklist: checklist([C, C, C, C, C, C, NA, C], 'Hannah Becker', '2023-02-10'),
    audits: [{ id: 'VA-26-015', date: '2026-08-12', type: 'On-site', auditor: 'Hannah Becker', status: 'Completed', outcome: 'Unsatisfactory', findings: 6, capa: 'CAPA-2026-0047' }],
    riskFactors: [
      { factor: 'Quality history', level: 'High', note: '2 lots rejected for volume tolerance' },
      { factor: 'Documentation', level: 'High', note: 'Certificates lack traceability' },
      { factor: 'Supply continuity', level: 'Medium', note: 'OTD 81%' },
    ],
    reviews: [
      { date: '2026-08-21', type: 'For-cause review', reviewer: 'Priya Raman', outcome: 'Suspended from AVL pending CAPA closure' },
      { date: '2023-02-14', type: 'Initial approval', reviewer: 'Hannah Becker', outcome: 'Approved and added to AVL' },
    ],
    materialIds: [],
    history: [{ at: '2026-08-21T16:00:00.000Z', actor: 'Priya Raman', action: 'Vendor suspended', detail: 'Unsatisfactory audit VA-26-015' }],
  },
  {
    id: 'VEN-0063',
    name: 'BioStd Laboratories',
    category: 'Reference standards',
    contactName: 'Dr. Meera Pillai',
    email: 'qa@biostd.example',
    phone: '+91 80 2839 6300',
    address: 'Electronic City Phase I, Bengaluru 560100, India',
    supplies: ['Secondary (working) reference standards', 'Impurity standards'],
    criticality: 'Critical (GMP impact)',
    approvalStatus: 'Pending approval',
    qualificationStatus: 'In qualification',
    assessmentStatus: 'Completed',
    riskScore: 41,
    riskLevel: 'Medium',
    stage: 2,
    requestedBy: 'Daniel Okafor',
    requestedOn: '2026-07-01',
    justification: 'Characterised working standards to reduce consumption of USP primary standards.',
    certifications: ['ISO 17034', 'ISO/IEC 17025'],
    assessment: { assessor: 'Marcus Lee', date: '2026-08-19', scores: scores([5, 4, 4, 4, 4, 4, 4]), summary: 'Assessment satisfactory. Proceed to qualification with trial lot.' },
    checklist: checklist([C, C, C, C, C, P, P, P], 'Marcus Lee', '2026-09-15'),
    audits: [{ id: 'VA-26-019', date: '2026-10-30', type: 'Remote', auditor: 'Marcus Lee', status: 'Planned', findings: 0 }],
    riskFactors: [
      { factor: 'Quality history', level: 'Medium', note: 'New vendor; trial lot passed' },
      { factor: 'Documentation', level: 'Low', note: 'Full characterisation reports supplied' },
      { factor: 'Regulatory', level: 'Low', note: 'Accredited reference material producer' },
    ],
    reviews: [],
    materialIds: [],
    history: [
      { at: '2026-09-15T11:00:00.000Z', actor: 'Marcus Lee', action: 'Trial lot evaluated', detail: 'Assay within 99.6–100.4%' },
      { at: '2026-08-19T10:00:00.000Z', actor: 'Marcus Lee', action: 'Assessment completed' },
      { at: '2026-07-01T09:00:00.000Z', actor: 'Daniel Okafor', action: 'Vendor request raised' },
    ],
  },
]

export function getVendor(id: string) {
  return vendors.find((v) => v.id === id)
}

export const isOnAvl = (v: Vendor) => v.approvalStatus === 'Approved' || v.approvalStatus === 'Conditionally approved'
export const reviewDue = (v: Vendor, within = 45) => !!v.nextReview && daysUntil(v.nextReview) <= within

export type VendorAlert = { vendor: Vendor; kind: 'Review overdue' | 'Review due' | 'Suspended' | 'High risk' | 'Audit planned'; detail: string; tone: 'danger' | 'warning' }

export function vendorAlerts(): VendorAlert[] {
  const out: VendorAlert[] = []
  for (const v of vendors) {
    if (v.approvalStatus === 'Suspended') out.push({ vendor: v, kind: 'Suspended', detail: 'Removed from AVL pending CAPA closure', tone: 'danger' })
    if (v.nextReview && v.approvalStatus !== 'Suspended') {
      const d = daysUntil(v.nextReview)
      if (d < 0) out.push({ vendor: v, kind: 'Review overdue', detail: `Requalification overdue by ${-d} days`, tone: 'danger' })
      else if (d <= 45) out.push({ vendor: v, kind: 'Review due', detail: `Requalification due in ${d} days`, tone: 'warning' })
    }
    if (v.riskLevel === 'High' && v.approvalStatus !== 'Suspended') out.push({ vendor: v, kind: 'High risk', detail: `Risk score ${v.riskScore}`, tone: 'danger' })
    const planned = v.audits.find((a) => a.status === 'Planned' && daysUntil(a.date) <= 30 && daysUntil(a.date) >= 0)
    if (planned) out.push({ vendor: v, kind: 'Audit planned', detail: `${planned.type} audit ${planned.id} in ${daysUntil(planned.date)} days`, tone: 'warning' })
  }
  return out.sort((a, b) => (a.tone === b.tone ? 0 : a.tone === 'danger' ? -1 : 1))
}

export const allVendorAudits = () => vendors.flatMap((v) => v.audits.map((a) => ({ ...a, vendor: v }))).sort((a, b) => b.date.localeCompare(a.date))
