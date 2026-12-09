import { DEMO_TODAY, daysUntil } from '@/lib/format'

export const DOCUMENTED_AUDIT_TYPES = ['Internal', 'External', 'Regulatory'] as const
export const SUITE_AUDIT_TYPES = ['Supplier', 'Customer'] as const
export const AUDIT_TYPES = [...DOCUMENTED_AUDIT_TYPES, ...SUITE_AUDIT_TYPES] as const
export type AuditType = (typeof AUDIT_TYPES)[number]

export const AUDIT_STAGES = ['Plan Audit', 'Create Checklist', 'Execute Audit', 'Record Findings', 'Raise NC/CAPA', 'Close Audit'] as const
export const AUDIT_STATUSES = ['Planned', 'Checklist ready', 'In progress', 'Findings recorded', 'CAPA follow-up', 'Closed'] as const
export type AuditStatus = (typeof AUDIT_STATUSES)[number]

export const SEVERITIES = ['Critical', 'Major', 'Minor', 'Observation'] as const
export type FindingSeverity = (typeof SEVERITIES)[number]
export type FindingStatus = 'Open' | 'CAPA in progress' | 'Closed'
export const COMPLIANCE = ['Compliant', 'Partially compliant', 'Non-compliant', 'Not applicable', 'Not assessed'] as const
export type Compliance = (typeof COMPLIANCE)[number]

export const AUDIT_DEPARTMENTS = ['Quality Control', 'Quality Assurance', 'Production', 'Warehouse', 'Engineering', 'Microbiology', 'Regulatory Affairs', 'Procurement'] as const
export const AUDIT_SITES = ['Hyderabad – Unit 1', 'Hyderabad – Unit 2', 'Pune R&D', 'External site'] as const
export const AUDITORS = ['Ananya Rao', 'Vikram Mehta', 'Priya Nair', 'Daniel Brooks', 'Sofia Martins', 'Rahul Iyer'] as const
export const STANDARDS = ['21 CFR Part 211', '21 CFR Part 11', 'EU GMP Annex 11', 'EU GMP Annex 1', 'ISO 9001:2015', 'ISO/IEC 17025:2017', 'WHO GDP', 'ICH Q10'] as const
export const CHECKLIST_TEMPLATES = ['QC laboratory – data integrity', 'Aseptic processing', 'Warehouse & GDP', 'Supplier qualification', 'Quality management system', 'Regulatory inspection readiness'] as const

export interface Evidence {
  name: string
  kind: 'Photo' | 'Document' | 'Record' | 'Screenshot'
  sizeKb: number
}

export interface ChecklistItem {
  id: string
  section: string
  reference: string
  question: string
  evidenceExpected: string
  compliance: Compliance
  notes?: string
  auditeeComment?: string
  evidence: Evidence[]
}

export interface LinkedRecord {
  type: 'CAPA' | 'NC'
  id: string
  status: string
}

export interface Finding {
  id: string
  auditId: string
  title: string
  observation: string
  severity: FindingSeverity
  evidence: string
  reference: string
  department: string
  owner: string
  targetDate: string
  status: FindingStatus
  raisedOn: string
  category: string
  checklistItemId?: string
  linked?: LinkedRecord
}

export interface TimelineEntry {
  at: string
  actor: string
  action: string
  detail?: string
  stage?: (typeof AUDIT_STAGES)[number]
}

export interface Audit {
  id: string
  title: string
  type: AuditType
  status: AuditStatus
  scope: string
  department: string
  site: string
  plannedStart: string
  plannedEnd: string
  closureDate?: string
  leadAuditor: string
  team: string[]
  auditee: string
  auditeeTeam: string[]
  standard: string
  checklistTemplate: string
  objectives: string[]
  notes?: string
  readiness: number
  schedule: { day: string; time: string; activity: string; area: string }[]
  documents: { ref: string; title: string; reviewed: boolean }[]
  preparation: { item: string; done: boolean }[]
  checklist: ChecklistItem[]
  observations: { at: string; author: string; text: string }[]
  conclusion?: string
  recommendations: string[]
  closure?: { reviewer: string; comments: string; summary: string; closedAt?: string }
  timeline: TimelineEntry[]
}

const TEMPLATE: Omit<ChecklistItem, 'id' | 'compliance' | 'evidence'>[] = [
  { section: 'Documentation & SOPs', reference: '21 CFR 211.100', question: 'Are current, approved SOPs available at the point of use?', evidenceExpected: 'SOP index, controlled copies at workstations' },
  { section: 'Documentation & SOPs', reference: '21 CFR 211.180', question: 'Are records retained for the defined retention period and retrievable?', evidenceExpected: 'Retention schedule, archive retrieval log' },
  { section: 'Data integrity', reference: '21 CFR 11.10(e)', question: 'Are audit trails enabled and reviewed for all GMP-critical systems?', evidenceExpected: 'Audit trail configuration, review records' },
  { section: 'Data integrity', reference: 'EU GMP Annex 11 §12', question: 'Are user accounts unique, with role-based access and no shared logins?', evidenceExpected: 'User access list, periodic access review' },
  { section: 'Data integrity', reference: 'MHRA GxP DI §6.7', question: 'Are original data and metadata preserved for chromatographic runs?', evidenceExpected: 'CDS project files, reprocessing history' },
  { section: 'Equipment & calibration', reference: '21 CFR 211.68', question: 'Is equipment calibrated and labelled with current status?', evidenceExpected: 'Calibration certificates, status labels' },
  { section: 'Equipment & calibration', reference: '21 CFR 211.67', question: 'Are equipment cleaning and maintenance logs complete?', evidenceExpected: 'Usage and cleaning logbooks' },
  { section: 'Training & personnel', reference: '21 CFR 211.25', question: 'Are personnel trained on current procedures before performing tasks?', evidenceExpected: 'Training matrix, training records' },
  { section: 'Deviations & CAPA', reference: 'ICH Q10 §3.2.2', question: 'Are deviations investigated with root cause and effective CAPA?', evidenceExpected: 'Deviation log, CAPA effectiveness checks' },
  { section: 'Deviations & CAPA', reference: '21 CFR 211.192', question: 'Are OOS results investigated and documented per procedure?', evidenceExpected: 'OOS investigation reports' },
]

const PATTERNS: Record<string, Compliance[]> = {
  closedGood: ['Compliant', 'Compliant', 'Compliant', 'Partially compliant', 'Compliant', 'Compliant', 'Compliant', 'Compliant', 'Compliant', 'Not applicable'],
  closedIssues: ['Compliant', 'Compliant', 'Non-compliant', 'Partially compliant', 'Compliant', 'Compliant', 'Partially compliant', 'Compliant', 'Compliant', 'Compliant'],
  inProgress: ['Compliant', 'Compliant', 'Non-compliant', 'Partially compliant', 'Compliant', 'Compliant', 'Not assessed', 'Not assessed', 'Not assessed', 'Not assessed'],
  fresh: Array(10).fill('Not assessed'),
}

function buildChecklist(prefix: string, pattern: keyof typeof PATTERNS, overrides: Record<number, Partial<ChecklistItem>> = {}): ChecklistItem[] {
  return TEMPLATE.map((t, i) => ({
    ...t,
    id: `${prefix}-C${String(i + 1).padStart(2, '0')}`,
    compliance: PATTERNS[pattern][i],
    evidence: PATTERNS[pattern][i] === 'Not assessed' ? [] : [{ name: `${t.evidenceExpected.split(',')[0]}.pdf`, kind: 'Document', sizeKb: 180 + i * 37 }],
    ...overrides[i],
  }))
}

const stdDocs = [
  { ref: 'SOP-QA-001', title: 'Internal audit programme', reviewed: true },
  { ref: 'SOP-QC-014', title: 'Analytical data review and approval', reviewed: true },
  { ref: 'SOP-QC-022', title: 'Audit trail review for laboratory systems', reviewed: false },
  { ref: 'VMP-2026', title: 'Validation master plan', reviewed: false },
]
const stdPrep = [
  { item: 'Audit notification sent to auditee', done: true },
  { item: 'Previous audit findings reviewed', done: true },
  { item: 'Checklist prepared and approved', done: true },
  { item: 'Document request list shared', done: true },
  { item: 'Opening meeting scheduled', done: false },
]

export const audits: Audit[] = [
  {
    id: 'AUD-26-014',
    title: 'QC laboratory data integrity audit',
    type: 'Internal',
    status: 'In progress',
    scope: 'HPLC and GC laboratories, chromatography data system (CDS), sample management and analytical data review in QC Unit 1.',
    department: 'Quality Control',
    site: 'Hyderabad – Unit 1',
    plannedStart: '2026-10-12',
    plannedEnd: '2026-10-15',
    leadAuditor: 'Ananya Rao',
    team: ['Ananya Rao', 'Priya Nair', 'Rahul Iyer'],
    auditee: 'Dr. Meera Kulkarni (QC Head)',
    auditeeTeam: ['Arjun Shah', 'Lakshmi Menon'],
    standard: '21 CFR Part 11',
    checklistTemplate: 'QC laboratory – data integrity',
    objectives: ['Verify ALCOA+ compliance of chromatographic data', 'Confirm audit trail review is performed and effective', 'Assess closure effectiveness of AUD-25-031 findings', 'Evaluate user access controls on the CDS'],
    notes: 'Follow up on recurring audit trail review gaps from the 2025 audit.',
    readiness: 72,
    schedule: [
      { day: '2026-10-12', time: '09:30', activity: 'Opening meeting', area: 'QC conference room' },
      { day: '2026-10-12', time: '11:00', activity: 'Documentation and SOP review', area: 'QC document room' },
      { day: '2026-10-13', time: '09:30', activity: 'CDS audit trail walkthrough', area: 'HPLC lab' },
      { day: '2026-10-14', time: '10:00', activity: 'Equipment and training records', area: 'GC lab' },
      { day: '2026-10-15', time: '15:00', activity: 'Closing meeting', area: 'QC conference room' },
    ],
    documents: stdDocs,
    preparation: stdPrep.map((p) => ({ ...p, done: true })),
    checklist: buildChecklist('AUD-26-014', 'inProgress', {
      2: {
        notes: 'Audit trail review for HPLC-07 not performed for 3 runs in September. Reviewer signed results without the audit trail report attached.',
        auditeeComment: 'Reviewer was on leave; a backup reviewer was not assigned. We will retrain the team.',
        evidence: [
          { name: 'HPLC-07 audit trail extract.pdf', kind: 'Record', sizeKb: 412 },
          { name: 'Batch B26-0911 review sheet.jpg', kind: 'Photo', sizeKb: 1280 },
          { name: 'CDS review queue.png', kind: 'Screenshot', sizeKb: 640 },
        ],
      },
      3: {
        notes: 'Two active accounts belong to analysts who left in August. No shared logins observed.',
        auditeeComment: 'IT de-provisioning request was raised but not completed.',
        evidence: [{ name: 'CDS user access list.xlsx', kind: 'Record', sizeKb: 96 }],
      },
      0: { notes: 'Controlled copies present at all HPLC workstations.' },
    }),
    observations: [
      { at: '2026-10-12T11:40:00Z', author: 'Priya Nair', text: 'SOP index is current; 2 SOPs under revision have interim notes at point of use.' },
      { at: '2026-10-13T10:15:00Z', author: 'Ananya Rao', text: 'Audit trail review gap on HPLC-07 for batches B26-0911 to B26-0913.' },
      { at: '2026-10-13T11:05:00Z', author: 'Rahul Iyer', text: 'Inactive user accounts found on CDS; access review last done in March.' },
    ],
    recommendations: ['Assign backup reviewers for audit trail review', 'Monthly CDS user access review', 'Retrain analysts on SOP-QC-022'],
    timeline: [
      { at: '2026-09-02T09:00:00Z', actor: 'Ananya Rao', action: 'Audit planned', detail: 'Added to the 2026 internal audit programme', stage: 'Plan Audit' },
      { at: '2026-09-20T14:00:00Z', actor: 'Ananya Rao', action: 'Checklist prepared', detail: '10 questions from the QC data integrity template', stage: 'Create Checklist' },
      { at: '2026-09-22T10:00:00Z', actor: 'Vikram Mehta', action: 'Checklist approved', stage: 'Create Checklist' },
      { at: '2026-10-12T09:30:00Z', actor: 'Ananya Rao', action: 'Opening meeting held', detail: 'Attended by QC Head and 6 auditees', stage: 'Execute Audit' },
      { at: '2026-10-13T10:15:00Z', actor: 'Ananya Rao', action: 'Finding raised', detail: 'FND-26-041 · Major', stage: 'Record Findings' },
      { at: '2026-10-13T11:20:00Z', actor: 'Rahul Iyer', action: 'Finding raised', detail: 'FND-26-042 · Minor', stage: 'Record Findings' },
    ],
  },
  {
    id: 'AUD-26-015',
    title: 'FDA pre-approval inspection readiness',
    type: 'Regulatory',
    status: 'Checklist ready',
    scope: 'Mock PAI covering manufacturing, QC and QA systems for the ANDA submission of Metformin ER 750 mg.',
    department: 'Quality Assurance',
    site: 'Hyderabad – Unit 2',
    plannedStart: '2026-10-26',
    plannedEnd: '2026-10-29',
    leadAuditor: 'Daniel Brooks',
    team: ['Daniel Brooks', 'Ananya Rao', 'Sofia Martins'],
    auditee: 'Rajesh Gupta (Site Quality Head)',
    auditeeTeam: ['Production', 'QC', 'Engineering'],
    standard: '21 CFR Part 211',
    checklistTemplate: 'Regulatory inspection readiness',
    objectives: ['Confirm data supporting the ANDA is complete and accurate', 'Verify process validation and cleaning validation status', 'Rehearse front-room and back-room inspection logistics'],
    readiness: 84,
    schedule: [
      { day: '2026-10-26', time: '09:00', activity: 'Opening and site overview', area: 'Admin block' },
      { day: '2026-10-27', time: '09:30', activity: 'Manufacturing floor tour', area: 'Block B' },
      { day: '2026-10-28', time: '09:30', activity: 'QC laboratory and data review', area: 'QC lab' },
      { day: '2026-10-29', time: '14:00', activity: 'Closing meeting', area: 'Admin block' },
    ],
    documents: [...stdDocs, { ref: 'PV-MET-750', title: 'Process validation report – Metformin ER', reviewed: true }],
    preparation: stdPrep,
    checklist: buildChecklist('AUD-26-015', 'fresh'),
    observations: [],
    recommendations: [],
    timeline: [
      { at: '2026-08-18T09:00:00Z', actor: 'Daniel Brooks', action: 'Audit planned', stage: 'Plan Audit' },
      { at: '2026-10-05T16:00:00Z', actor: 'Daniel Brooks', action: 'Checklist prepared', detail: 'Regulatory readiness template', stage: 'Create Checklist' },
    ],
  },
  {
    id: 'AUD-26-016',
    title: 'API supplier audit – Helix Chemicals',
    type: 'Supplier',
    status: 'Planned',
    scope: 'Qualification audit of Helix Chemicals, Vadodara, for Metformin HCl API supply.',
    department: 'Procurement',
    site: 'External site',
    plannedStart: '2026-11-17',
    plannedEnd: '2026-11-18',
    leadAuditor: 'Sofia Martins',
    team: ['Sofia Martins', 'Vikram Mehta'],
    auditee: 'Helix Chemicals – QA Manager',
    auditeeTeam: [],
    standard: 'ICH Q10',
    checklistTemplate: 'Supplier qualification',
    objectives: ['Qualify the supplier for API supply', 'Verify change notification and complaint handling'],
    readiness: 61,
    schedule: [
      { day: '2026-11-17', time: '09:00', activity: 'Opening meeting and facility tour', area: 'Supplier site' },
      { day: '2026-11-18', time: '15:00', activity: 'Closing meeting', area: 'Supplier site' },
    ],
    documents: [{ ref: 'SQ-HLX-01', title: 'Supplier questionnaire – Helix', reviewed: true }, { ref: 'QA-AGR-77', title: 'Draft quality agreement', reviewed: false }],
    preparation: [
      { item: 'Supplier questionnaire received', done: true },
      { item: 'Audit agenda shared with supplier', done: false },
      { item: 'Checklist prepared', done: false },
      { item: 'Travel arranged', done: false },
    ],
    checklist: [],
    observations: [],
    recommendations: [],
    timeline: [{ at: '2026-09-28T09:00:00Z', actor: 'Sofia Martins', action: 'Audit planned', detail: 'Triggered by new supplier onboarding', stage: 'Plan Audit' }],
  },
  {
    id: 'AUD-26-012',
    title: 'Aseptic practices audit – Filling line 3',
    type: 'Internal',
    status: 'Planned',
    scope: 'Gowning, aseptic interventions, environmental monitoring and media fill records for filling line 3.',
    department: 'Production',
    site: 'Hyderabad – Unit 2',
    plannedStart: '2026-10-06',
    plannedEnd: '2026-10-08',
    leadAuditor: 'Vikram Mehta',
    team: ['Vikram Mehta', 'Priya Nair'],
    auditee: 'Suresh Reddy (Production Head)',
    auditeeTeam: ['Microbiology'],
    standard: 'EU GMP Annex 1',
    checklistTemplate: 'Aseptic processing',
    objectives: ['Verify Annex 1 contamination control strategy', 'Observe aseptic interventions'],
    notes: 'Postponed due to line shutdown; new dates pending.',
    readiness: 48,
    schedule: [],
    documents: [{ ref: 'CCS-U2-01', title: 'Contamination control strategy', reviewed: false }],
    preparation: [
      { item: 'Audit notification sent to auditee', done: true },
      { item: 'Checklist prepared', done: false },
      { item: 'Opening meeting scheduled', done: false },
    ],
    checklist: [],
    observations: [],
    recommendations: [],
    timeline: [
      { at: '2026-08-04T09:00:00Z', actor: 'Vikram Mehta', action: 'Audit planned', stage: 'Plan Audit' },
      { at: '2026-10-05T12:00:00Z', actor: 'Suresh Reddy', action: 'Postponement requested', detail: 'Line 3 under unplanned shutdown' },
    ],
  },
  {
    id: 'AUD-26-011',
    title: 'ISO 9001 surveillance audit',
    type: 'External',
    status: 'CAPA follow-up',
    scope: 'Surveillance audit of the quality management system by the certification body (Bureau Certis).',
    department: 'Quality Assurance',
    site: 'Hyderabad – Unit 1',
    plannedStart: '2026-09-08',
    plannedEnd: '2026-09-10',
    leadAuditor: 'External – M. Fischer',
    team: ['External – M. Fischer', 'Ananya Rao'],
    auditee: 'Rajesh Gupta (Site Quality Head)',
    auditeeTeam: ['QA', 'Training'],
    standard: 'ISO 9001:2015',
    checklistTemplate: 'Quality management system',
    objectives: ['Maintain ISO 9001 certification', 'Review management review and internal audit effectiveness'],
    readiness: 88,
    schedule: [
      { day: '2026-09-08', time: '09:00', activity: 'Opening meeting', area: 'Admin block' },
      { day: '2026-09-10', time: '16:00', activity: 'Closing meeting', area: 'Admin block' },
    ],
    documents: stdDocs.map((d) => ({ ...d, reviewed: true })),
    preparation: stdPrep.map((p) => ({ ...p, done: true })),
    checklist: buildChecklist('AUD-26-011', 'closedIssues', { 2: { notes: 'Management review inputs missed customer feedback trend.' } }),
    observations: [{ at: '2026-09-09T12:00:00Z', author: 'Ananya Rao', text: 'Auditor sampled 12 training records; 2 lacked effectiveness evaluation.' }],
    conclusion: 'The QMS remains effective and certification is maintained, subject to closure of one minor nonconformity within 90 days.',
    recommendations: ['Add customer feedback trends to management review', 'Strengthen training effectiveness evaluation'],
    timeline: [
      { at: '2026-06-10T09:00:00Z', actor: 'Ananya Rao', action: 'Audit planned', stage: 'Plan Audit' },
      { at: '2026-08-25T09:00:00Z', actor: 'Ananya Rao', action: 'Checklist prepared', stage: 'Create Checklist' },
      { at: '2026-09-08T09:00:00Z', actor: 'External – M. Fischer', action: 'Audit started', stage: 'Execute Audit' },
      { at: '2026-09-10T16:00:00Z', actor: 'External – M. Fischer', action: 'Findings issued', detail: '1 minor, 2 observations', stage: 'Record Findings' },
      { at: '2026-09-14T10:00:00Z', actor: 'Ananya Rao', action: 'CAPA raised', detail: 'CAPA-2026-0056', stage: 'Raise NC/CAPA' },
    ],
  },
  {
    id: 'AUD-26-009',
    title: 'Warehouse GDP audit',
    type: 'Internal',
    status: 'Findings recorded',
    scope: 'Receipt, storage, temperature mapping and dispatch in the finished goods warehouse.',
    department: 'Warehouse',
    site: 'Hyderabad – Unit 1',
    plannedStart: '2026-09-29',
    plannedEnd: '2026-09-30',
    leadAuditor: 'Priya Nair',
    team: ['Priya Nair', 'Rahul Iyer'],
    auditee: 'Kiran Das (Warehouse Manager)',
    auditeeTeam: [],
    standard: 'WHO GDP',
    checklistTemplate: 'Warehouse & GDP',
    objectives: ['Verify temperature control and excursion handling', 'Check FEFO compliance'],
    readiness: 76,
    schedule: [{ day: '2026-09-29', time: '09:30', activity: 'Warehouse walkthrough', area: 'FG warehouse' }],
    documents: [{ ref: 'SOP-WH-005', title: 'Temperature excursion handling', reviewed: true }],
    preparation: stdPrep.map((p) => ({ ...p, done: true })),
    checklist: buildChecklist('AUD-26-009', 'closedIssues', { 6: { notes: 'Temperature logger WH-T12 calibration overdue by 14 days.' } }),
    observations: [{ at: '2026-09-29T11:00:00Z', author: 'Priya Nair', text: 'Rack C4 had mixed lots without FEFO labels.' }],
    conclusion: 'Storage conditions are generally controlled. Calibration and FEFO labelling need correction.',
    recommendations: ['Recalibrate WH-T12', 'Retrain warehouse staff on FEFO'],
    timeline: [
      { at: '2026-09-01T09:00:00Z', actor: 'Priya Nair', action: 'Audit planned', stage: 'Plan Audit' },
      { at: '2026-09-22T09:00:00Z', actor: 'Priya Nair', action: 'Checklist prepared', stage: 'Create Checklist' },
      { at: '2026-09-29T09:30:00Z', actor: 'Priya Nair', action: 'Audit started', stage: 'Execute Audit' },
      { at: '2026-10-01T10:00:00Z', actor: 'Priya Nair', action: 'Findings recorded', detail: '1 major, 1 minor', stage: 'Record Findings' },
    ],
  },
  {
    id: 'AUD-26-006',
    title: 'Customer audit – Norvia Pharma',
    type: 'Customer',
    status: 'Closed',
    scope: 'Customer audit of contract manufacturing for Norvia Pharma oral solids.',
    department: 'Quality Assurance',
    site: 'Hyderabad – Unit 2',
    plannedStart: '2026-06-16',
    plannedEnd: '2026-06-17',
    closureDate: '2026-08-12',
    leadAuditor: 'External – L. Carter',
    team: ['External – L. Carter', 'Daniel Brooks'],
    auditee: 'Rajesh Gupta (Site Quality Head)',
    auditeeTeam: [],
    standard: '21 CFR Part 211',
    checklistTemplate: 'Quality management system',
    objectives: ['Confirm compliance with the quality agreement'],
    readiness: 91,
    schedule: [],
    documents: stdDocs.map((d) => ({ ...d, reviewed: true })),
    preparation: stdPrep.map((p) => ({ ...p, done: true })),
    checklist: buildChecklist('AUD-26-006', 'closedGood'),
    observations: [],
    conclusion: 'No critical or major findings. One observation on batch record legibility, closed.',
    recommendations: ['Introduce electronic batch record for Norvia products'],
    closure: { reviewer: 'Vikram Mehta', comments: 'Observation addressed through retraining.', summary: 'All findings closed; customer accepted the response on 10 Aug 2026.', closedAt: '2026-08-12T10:00:00Z' },
    timeline: [
      { at: '2026-05-10T09:00:00Z', actor: 'Daniel Brooks', action: 'Audit planned', stage: 'Plan Audit' },
      { at: '2026-06-16T09:00:00Z', actor: 'External – L. Carter', action: 'Audit started', stage: 'Execute Audit' },
      { at: '2026-06-17T16:00:00Z', actor: 'External – L. Carter', action: 'Findings issued', detail: '1 observation', stage: 'Record Findings' },
      { at: '2026-08-12T10:00:00Z', actor: 'Vikram Mehta', action: 'Audit closed', stage: 'Close Audit' },
    ],
  },
  {
    id: 'AUD-26-002',
    title: 'MHRA GMP inspection',
    type: 'Regulatory',
    status: 'Closed',
    scope: 'Routine GMP inspection of oral solid dose manufacturing and QC.',
    department: 'Quality Assurance',
    site: 'Hyderabad – Unit 1',
    plannedStart: '2026-02-09',
    plannedEnd: '2026-02-12',
    closureDate: '2026-05-20',
    leadAuditor: 'MHRA inspector',
    team: ['MHRA inspector', 'Ananya Rao', 'Daniel Brooks'],
    auditee: 'Rajesh Gupta (Site Quality Head)',
    auditeeTeam: [],
    standard: 'EU GMP Annex 11',
    checklistTemplate: 'Regulatory inspection readiness',
    objectives: ['Maintain GMP certificate'],
    readiness: 86,
    schedule: [],
    documents: stdDocs.map((d) => ({ ...d, reviewed: true })),
    preparation: stdPrep.map((p) => ({ ...p, done: true })),
    checklist: buildChecklist('AUD-26-002', 'closedIssues'),
    observations: [],
    conclusion: 'GMP certificate renewed. Two major findings closed through CAPA.',
    recommendations: [],
    closure: { reviewer: 'Vikram Mehta', comments: 'CAPA effectiveness verified.', summary: 'All findings closed and accepted by MHRA.', closedAt: '2026-05-20T10:00:00Z' },
    timeline: [
      { at: '2026-01-05T09:00:00Z', actor: 'Ananya Rao', action: 'Inspection notified', stage: 'Plan Audit' },
      { at: '2026-02-12T16:00:00Z', actor: 'MHRA inspector', action: 'Findings issued', detail: '2 major', stage: 'Record Findings' },
      { at: '2026-05-20T10:00:00Z', actor: 'Vikram Mehta', action: 'Inspection closed', stage: 'Close Audit' },
    ],
  },
  {
    id: 'AUD-25-031',
    title: 'QC laboratory data integrity audit (2025)',
    type: 'Internal',
    status: 'Closed',
    scope: 'HPLC laboratory and CDS data integrity controls.',
    department: 'Quality Control',
    site: 'Hyderabad – Unit 1',
    plannedStart: '2025-10-14',
    plannedEnd: '2025-10-16',
    closureDate: '2026-01-30',
    leadAuditor: 'Ananya Rao',
    team: ['Ananya Rao', 'Rahul Iyer'],
    auditee: 'Dr. Meera Kulkarni (QC Head)',
    auditeeTeam: [],
    standard: '21 CFR Part 11',
    checklistTemplate: 'QC laboratory – data integrity',
    objectives: ['Verify ALCOA+ compliance of chromatographic data'],
    readiness: 69,
    schedule: [],
    documents: stdDocs.map((d) => ({ ...d, reviewed: true })),
    preparation: stdPrep.map((p) => ({ ...p, done: true })),
    checklist: buildChecklist('AUD-25-031', 'closedIssues'),
    observations: [],
    conclusion: 'Audit trail review was inconsistent. CAPA implemented.',
    recommendations: [],
    closure: { reviewer: 'Vikram Mehta', comments: 'CAPA closed.', summary: 'All findings closed.', closedAt: '2026-01-30T10:00:00Z' },
    timeline: [
      { at: '2025-10-16T16:00:00Z', actor: 'Ananya Rao', action: 'Findings recorded', stage: 'Record Findings' },
      { at: '2026-01-30T10:00:00Z', actor: 'Vikram Mehta', action: 'Audit closed', stage: 'Close Audit' },
    ],
  },
]

export const findings: Finding[] = [
  { id: 'FND-26-041', auditId: 'AUD-26-014', title: 'Audit trail review not performed', observation: 'Audit trail review was not performed for HPLC-07 runs for batches B26-0911 to B26-0913 before result approval.', severity: 'Major', evidence: 'HPLC-07 audit trail extract; batch review sheets', reference: '21 CFR 11.10(e)', department: 'Quality Control', owner: 'Dr. Meera Kulkarni', targetDate: '2026-11-15', status: 'Open', raisedOn: '2026-10-13', category: 'Audit trail review', checklistItemId: 'AUD-26-014-C03' },
  { id: 'FND-26-042', auditId: 'AUD-26-014', title: 'Inactive users retain CDS access', observation: 'Two analysts who left in August 2026 still have active CDS accounts.', severity: 'Minor', evidence: 'CDS user access list (13 Oct 2026)', reference: 'EU GMP Annex 11 §12', department: 'Quality Control', owner: 'IT – Naveen Kumar', targetDate: '2026-10-31', status: 'Open', raisedOn: '2026-10-13', category: 'Access control', checklistItemId: 'AUD-26-014-C04' },
  { id: 'FND-26-036', auditId: 'AUD-26-011', title: 'Management review inputs incomplete', observation: 'Management review did not include customer feedback trends as required.', severity: 'Minor', evidence: 'Management review minutes, Q2 2026', reference: 'ISO 9001:2015 §9.3.2', department: 'Quality Assurance', owner: 'Rajesh Gupta', targetDate: '2026-12-08', status: 'CAPA in progress', raisedOn: '2026-09-10', category: 'Management review', linked: { type: 'CAPA', id: 'CAPA-2026-0056', status: 'In progress' } },
  { id: 'FND-26-037', auditId: 'AUD-26-011', title: 'Training effectiveness not evaluated', observation: '2 of 12 sampled training records lacked effectiveness evaluation.', severity: 'Observation', evidence: 'Training records TR-0912, TR-0934', reference: 'ISO 9001:2015 §7.2', department: 'Quality Assurance', owner: 'Training – Neha Joshi', targetDate: '2026-10-10', status: 'CAPA in progress', raisedOn: '2026-09-10', category: 'Training', linked: { type: 'CAPA', id: 'CAPA-2026-0057', status: 'Open' } },
  { id: 'FND-26-038', auditId: 'AUD-26-011', title: 'Document change log not updated', observation: 'Change history for SOP-QA-019 was not updated after revision 4.', severity: 'Observation', evidence: 'SOP-QA-019 rev 4', reference: 'ISO 9001:2015 §7.5.3', department: 'Quality Assurance', owner: 'Document control', targetDate: '2026-09-30', status: 'Closed', raisedOn: '2026-09-10', category: 'Document control' },
  { id: 'FND-26-039', auditId: 'AUD-26-009', title: 'Temperature logger calibration overdue', observation: 'Temperature logger WH-T12 calibration was overdue by 14 days.', severity: 'Major', evidence: 'Calibration register; logger label photo', reference: 'WHO GDP §9.2', department: 'Warehouse', owner: 'Kiran Das', targetDate: '2026-10-20', status: 'Open', raisedOn: '2026-10-01', category: 'Calibration', checklistItemId: 'AUD-26-009-C07', linked: { type: 'NC', id: 'NC-2026-0046', status: 'Under investigation' } },
  { id: 'FND-26-040', auditId: 'AUD-26-009', title: 'FEFO labelling missing on rack C4', observation: 'Mixed lots stored on rack C4 without FEFO labels.', severity: 'Minor', evidence: 'Rack C4 photos', reference: 'WHO GDP §5.4', department: 'Warehouse', owner: 'Kiran Das', targetDate: '2026-10-25', status: 'Open', raisedOn: '2026-10-01', category: 'Storage' },
  { id: 'FND-26-012', auditId: 'AUD-26-006', title: 'Batch record entries illegible', observation: 'Several manual batch record entries were difficult to read.', severity: 'Observation', evidence: 'BMR NOR-0421 pages 12–14', reference: '21 CFR 211.188', department: 'Production', owner: 'Suresh Reddy', targetDate: '2026-07-31', status: 'Closed', raisedOn: '2026-06-17', category: 'Documentation' },
  { id: 'FND-26-004', auditId: 'AUD-26-002', title: 'Audit trail review inconsistent', observation: 'Audit trails for GC systems were reviewed inconsistently across shifts.', severity: 'Major', evidence: 'GC-03 audit trail records', reference: 'EU GMP Annex 11 §9', department: 'Quality Control', owner: 'Dr. Meera Kulkarni', targetDate: '2026-04-30', status: 'Closed', raisedOn: '2026-02-12', category: 'Audit trail review', linked: { type: 'CAPA', id: 'CAPA-2026-0053', status: 'Closed' } },
  { id: 'FND-26-005', auditId: 'AUD-26-002', title: 'Equipment cleaning logs incomplete', observation: 'Cleaning log for granulator G-2 missing 3 entries.', severity: 'Major', evidence: 'G-2 cleaning logbook', reference: '21 CFR 211.67', department: 'Production', owner: 'Suresh Reddy', targetDate: '2026-04-15', status: 'Closed', raisedOn: '2026-02-12', category: 'Equipment', linked: { type: 'CAPA', id: 'CAPA-2026-0054', status: 'Closed' } },
  { id: 'FND-25-088', auditId: 'AUD-25-031', title: 'Audit trail review not documented', observation: 'Audit trail reviews were performed but not documented for 5 HPLC runs.', severity: 'Major', evidence: 'HPLC-04 run records', reference: '21 CFR 11.10(e)', department: 'Quality Control', owner: 'Dr. Meera Kulkarni', targetDate: '2025-12-15', status: 'Closed', raisedOn: '2025-10-16', category: 'Audit trail review', linked: { type: 'CAPA', id: 'CAPA-2026-0055', status: 'Closed' } },
  { id: 'FND-25-089', auditId: 'AUD-25-031', title: 'Shared login on balance PC', observation: 'A shared login was used on the analytical balance PC.', severity: 'Critical', evidence: 'Balance PC login screen', reference: 'EU GMP Annex 11 §12', department: 'Quality Control', owner: 'IT – Naveen Kumar', targetDate: '2025-11-15', status: 'Closed', raisedOn: '2025-10-16', category: 'Access control', linked: { type: 'NC', id: 'NC-2026-0043', status: 'Closed' } },
]

export function getAudit(id: string) {
  return audits.find((a) => a.id === id)
}

export function auditFindings(id: string) {
  return findings.filter((f) => f.auditId === id)
}

export function stageIndex(status: AuditStatus) {
  return AUDIT_STATUSES.indexOf(status)
}

export function isAuditOverdue(a: Audit) {
  return stageIndex(a.status) <= stageIndex('In progress') && daysUntil(a.plannedEnd) < 0
}

export function isFindingOverdue(f: Finding) {
  return f.status !== 'Closed' && daysUntil(f.targetDate) < 0
}

export function checklistProgress(a: Audit) {
  const assessed = a.checklist.filter((c) => c.compliance !== 'Not assessed').length
  return { assessed, total: a.checklist.length, pct: a.checklist.length ? Math.round((assessed / a.checklist.length) * 100) : 0 }
}

export function severityCounts(list: Finding[]) {
  return SEVERITIES.map((s) => ({ severity: s, count: list.filter((f) => f.severity === s).length }))
}

export function auditMetrics() {
  const open = findings.filter((f) => f.status !== 'Closed')
  const active = audits.filter((a) => a.status !== 'Closed')
  return {
    planned: audits.filter((a) => a.status === 'Planned' || a.status === 'Checklist ready').length,
    inProgress: audits.filter((a) => a.status === 'In progress').length,
    overdue: audits.filter(isAuditOverdue).length,
    openFindings: open.length,
    criticalFindings: open.filter((f) => f.severity === 'Critical' || f.severity === 'Major').length,
    pendingCapas: open.filter((f) => f.linked?.type === 'CAPA' || (!f.linked && f.severity !== 'Observation')).length,
    readiness: Math.round(active.reduce((sum, a) => sum + a.readiness, 0) / active.length),
  }
}

export function linkedHref(l: LinkedRecord) {
  return l.type === 'CAPA' ? `/quality/capa/${l.id}` : `/quality/non-conformance/${l.id}`
}

export const AUDIT_TODAY = DEMO_TODAY
