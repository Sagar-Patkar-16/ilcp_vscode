import type { HistoryEntry } from '@/components/ilcp/ops/ops-shared'

export const CSV_DELIVERABLES = ['URS', 'FS', 'DS', 'IQ', 'OQ', 'PQ', 'Traceability Matrix', 'Validation Report'] as const
export type DeliverableType = (typeof CSV_DELIVERABLES)[number]

export const DELIVERABLE_NAMES: Record<DeliverableType, string> = {
  URS: 'User Requirement Specification',
  FS: 'Functional Specification',
  DS: 'Design Specification',
  IQ: 'Installation Qualification',
  OQ: 'Operational Qualification',
  PQ: 'Performance Qualification',
  'Traceability Matrix': 'Requirements Traceability Matrix',
  'Validation Report': 'Validation Summary Report',
}

export const PROJECT_STATUSES = ['Planning', 'Specification', 'Qualification', 'Reporting', 'Validated', 'On hold'] as const
export type ProjectStatus = (typeof PROJECT_STATUSES)[number]
export const DOC_STATUSES = ['Not started', 'Draft', 'In review', 'Approved', 'Rejected'] as const
export type DocStatus = (typeof DOC_STATUSES)[number]
export type TestResult = 'Pass' | 'Fail' | 'Not executed' | 'Blocked'
export type DeviationStatus = 'Open' | 'Under investigation' | 'Closed'
export const GAMP_CATEGORIES = ['Category 3 · Non-configured', 'Category 4 · Configured', 'Category 5 · Custom'] as const
export const GXP_IMPACT = ['High', 'Medium', 'Low'] as const
export type GxpImpact = (typeof GXP_IMPACT)[number]
export const REQ_CATEGORIES = ['Functional', 'Data integrity', 'Security', 'Audit trail', 'Electronic signature', 'Performance', 'Interface'] as const

export type ValidationDoc = { type: DeliverableType; docId: string; version: string; author: string; reviewer: string; approver: string; status: DocStatus; updated?: string; approvedOn?: string }
export type Requirement = { id: string; text: string; category: (typeof REQ_CATEGORIES)[number]; priority: 'Critical' | 'Major' | 'Minor'; specRef: string; testIds: string[] }
export type TestCase = { id: string; phase: 'IQ' | 'OQ' | 'PQ'; title: string; requirementIds: string[]; expected: string; actual?: string; result: TestResult; executedBy?: string; executedOn?: string; evidence: string[] }
export type CsvDeviation = { id: string; testId: string; description: string; severity: 'Critical' | 'Major' | 'Minor'; status: DeviationStatus; raisedOn: string; owner: string; resolution?: string; capaId?: string }

export type ValidationProject = {
  id: string
  systemName: string
  version: string
  supplier: string
  gampCategory: (typeof GAMP_CATEGORIES)[number]
  gxpImpact: GxpImpact
  owner: string
  validationLead: string
  qaReviewer: string
  department: string
  status: ProjectStatus
  startDate: string
  targetDate: string
  periodicReviewDue?: string
  scope: string
  changeControlId?: string
  documents: ValidationDoc[]
  requirements: Requirement[]
  tests: TestCase[]
  deviations: CsvDeviation[]
  history: HistoryEntry[]
}

const docSet = (prefix: string, people: { author: string; reviewer: string; approver: string }, states: [DocStatus, string?][]): ValidationDoc[] =>
  CSV_DELIVERABLES.map((type, i) => {
    const [status, date] = states[i] ?? ['Not started']
    const code = type === 'Traceability Matrix' ? 'RTM' : type === 'Validation Report' ? 'VSR' : type
    return { type, docId: `${prefix}-${code}`, version: status === 'Approved' ? '1.0' : status === 'Not started' ? '—' : '0.2', ...people, status, updated: date, approvedOn: status === 'Approved' ? date : undefined }
  })

const lims: ValidationProject = {
  id: 'CSV-26-004',
  systemName: 'LabWare LIMS',
  version: '8.1.2',
  supplier: 'LabWare Inc.',
  gampCategory: 'Category 4 · Configured',
  gxpImpact: 'High',
  owner: 'Priya Nair',
  validationLead: 'Arjun Mehta',
  qaReviewer: 'Dr. Sarah Chen',
  department: 'Quality Control',
  status: 'Qualification',
  startDate: '2026-05-04',
  targetDate: '2026-11-27',
  scope: 'Upgrade from 7.3 to 8.1.2 including sample login, result entry, specification checking, CoA generation and the Empower CDS interface.',
  changeControlId: 'CC-2026-0034',
  documents: docSet('CSV-26-004', { author: 'Arjun Mehta', reviewer: 'Priya Nair', approver: 'Dr. Sarah Chen' }, [
    ['Approved', '2026-06-12'],
    ['Approved', '2026-07-08'],
    ['Approved', '2026-07-30'],
    ['Approved', '2026-08-21'],
    ['In review', '2026-10-06'],
    ['Draft', '2026-10-09'],
    ['Draft', '2026-10-09'],
    ['Not started'],
  ]),
  requirements: [
    { id: 'URS-001', text: 'The system shall allow sample login against a registered product, batch and specification.', category: 'Functional', priority: 'Critical', specRef: 'FS 4.1', testIds: ['OQ-001'] },
    { id: 'URS-002', text: 'Results outside specification shall be flagged automatically at entry.', category: 'Functional', priority: 'Critical', specRef: 'FS 4.3', testIds: ['OQ-002', 'PQ-001'] },
    { id: 'URS-003', text: 'All create, modify and delete actions on GxP records shall be captured in a secure, time-stamped audit trail.', category: 'Audit trail', priority: 'Critical', specRef: 'FS 6.1', testIds: ['OQ-003'] },
    { id: 'URS-004', text: 'Result approval shall require an electronic signature with re-authentication and signature meaning.', category: 'Electronic signature', priority: 'Critical', specRef: 'FS 6.4', testIds: ['OQ-004'] },
    { id: 'URS-005', text: 'User access shall be role-based; analysts cannot approve their own results.', category: 'Security', priority: 'Critical', specRef: 'FS 7.2', testIds: ['OQ-005'] },
    { id: 'URS-006', text: 'Accounts shall lock after five consecutive failed login attempts.', category: 'Security', priority: 'Major', specRef: 'FS 7.3', testIds: ['OQ-006'] },
    { id: 'URS-007', text: 'Results shall transfer from Empower CDS without manual transcription.', category: 'Interface', priority: 'Major', specRef: 'DS 5.2', testIds: ['OQ-007', 'PQ-002'] },
    { id: 'URS-008', text: 'The system shall generate a Certificate of Analysis for approved batches.', category: 'Functional', priority: 'Major', specRef: 'FS 4.8', testIds: ['PQ-003'] },
    { id: 'URS-009', text: 'Original data shall remain retrievable after a result is modified.', category: 'Data integrity', priority: 'Critical', specRef: 'FS 6.2', testIds: ['OQ-003'] },
    { id: 'URS-010', text: 'Sample login to result screen shall load within 3 seconds for 25 concurrent users.', category: 'Performance', priority: 'Minor', specRef: 'DS 8.1', testIds: [] },
  ],
  tests: [
    { id: 'IQ-001', phase: 'IQ', title: 'Verify application server installation and version', requirementIds: [], expected: 'LabWare 8.1.2 build 4471 installed on LIMS-APP-02', actual: 'Build 4471 confirmed', result: 'Pass', executedBy: 'Arjun Mehta', executedOn: '2026-08-11', evidence: ['IQ-001_server_version.png'] },
    { id: 'IQ-002', phase: 'IQ', title: 'Verify database configuration and backup job', requirementIds: [], expected: 'Nightly backup job scheduled at 01:00 and completes', actual: 'Job completed 3 consecutive nights', result: 'Pass', executedBy: 'Arjun Mehta', executedOn: '2026-08-14', evidence: ['IQ-002_backup_log.pdf'] },
    { id: 'OQ-001', phase: 'OQ', title: 'Sample login against product, batch and specification', requirementIds: ['URS-001'], expected: 'Sample created with correct specification attached', actual: 'Sample SMP-T-0001 created with SPEC-PAR-500', result: 'Pass', executedBy: 'Rohan Das', executedOn: '2026-09-22', evidence: ['OQ-001_login.png', 'OQ-001_sample_record.pdf'] },
    { id: 'OQ-002', phase: 'OQ', title: 'OOS flag on result entry', requirementIds: ['URS-002'], expected: 'Result 104.8% against 95.0–105.0% passes; 106.1% flagged OOS', actual: 'Both behaved as expected', result: 'Pass', executedBy: 'Rohan Das', executedOn: '2026-09-23', evidence: ['OQ-002_flag.png'] },
    { id: 'OQ-003', phase: 'OQ', title: 'Audit trail captures modification with old and new values', requirementIds: ['URS-003', 'URS-009'], expected: 'Audit entry shows user, timestamp, old value, new value and reason', actual: 'Reason for change not captured when editing via batch update screen', result: 'Fail', executedBy: 'Rohan Das', executedOn: '2026-09-24', evidence: ['OQ-003_audit_trail.png'] },
    { id: 'OQ-004', phase: 'OQ', title: 'Electronic signature on result approval', requirementIds: ['URS-004'], expected: 'Password re-entry and meaning "Approved" required', actual: 'Re-authentication and meaning captured', result: 'Pass', executedBy: 'Meera Iyer', executedOn: '2026-09-29', evidence: ['OQ-004_esig.png'] },
    { id: 'OQ-005', phase: 'OQ', title: 'Segregation of duties on approval', requirementIds: ['URS-005'], expected: 'Analyst cannot approve own result', actual: 'Approve button disabled for result author', result: 'Pass', executedBy: 'Meera Iyer', executedOn: '2026-09-29', evidence: ['OQ-005_sod.png'] },
    { id: 'OQ-006', phase: 'OQ', title: 'Account lockout after failed logins', requirementIds: ['URS-006'], expected: 'Account locks on the 5th failed attempt', result: 'Not executed', evidence: [] },
    { id: 'OQ-007', phase: 'OQ', title: 'Empower CDS result transfer', requirementIds: ['URS-007'], expected: 'Result values match CDS to reported precision', result: 'Blocked', evidence: [] },
    { id: 'PQ-001', phase: 'PQ', title: 'End-to-end OOS handling on production batch', requirementIds: ['URS-002'], expected: 'OOS result routes to investigation', result: 'Not executed', evidence: [] },
    { id: 'PQ-002', phase: 'PQ', title: 'Interface transfer over 3 consecutive batches', requirementIds: ['URS-007'], expected: 'No transcription differences across 3 batches', result: 'Not executed', evidence: [] },
    { id: 'PQ-003', phase: 'PQ', title: 'CoA generation for approved batch', requirementIds: ['URS-008'], expected: 'CoA matches approved results and template', result: 'Not executed', evidence: [] },
  ],
  deviations: [
    { id: 'VD-26-004-01', testId: 'OQ-003', description: 'Batch update screen does not enforce a reason for change in the audit trail.', severity: 'Major', status: 'Under investigation', raisedOn: '2026-09-24', owner: 'Arjun Mehta', capaId: 'CAPA-2026-0057' },
    { id: 'VD-26-004-02', testId: 'OQ-007', description: 'Interface test blocked: Empower test instance not reachable from validation environment.', severity: 'Minor', status: 'Open', raisedOn: '2026-10-01', owner: 'IT Infrastructure' },
  ],
  history: [
    { at: '2026-05-04T09:00:00Z', actor: 'Priya Nair', action: 'Validation project created', detail: 'Linked to change control CC-2026-0034.' },
    { at: '2026-06-12T14:20:00Z', actor: 'Dr. Sarah Chen', action: 'URS approved', detail: 'Version 1.0 signed.' },
    { at: '2026-08-21T11:05:00Z', actor: 'Dr. Sarah Chen', action: 'IQ protocol approved' },
    { at: '2026-09-24T16:40:00Z', actor: 'Rohan Das', action: 'Test OQ-003 failed', detail: 'Validation deviation VD-26-004-01 raised.' },
    { at: '2026-10-06T10:15:00Z', actor: 'Arjun Mehta', action: 'OQ report submitted for review' },
  ],
}

const empower: ValidationProject = {
  id: 'CSV-26-002',
  systemName: 'Empower 3 CDS',
  version: 'FR5 SR3',
  supplier: 'Waters Corporation',
  gampCategory: 'Category 4 · Configured',
  gxpImpact: 'High',
  owner: 'Rohan Das',
  validationLead: 'Arjun Mehta',
  qaReviewer: 'Dr. Sarah Chen',
  department: 'Quality Control',
  status: 'Validated',
  startDate: '2026-01-12',
  targetDate: '2026-05-29',
  periodicReviewDue: '2027-05-29',
  scope: 'Service release upgrade with new custom field calculations for dissolution and assay methods.',
  documents: docSet('CSV-26-002', { author: 'Arjun Mehta', reviewer: 'Rohan Das', approver: 'Dr. Sarah Chen' }, [
    ['Approved', '2026-02-02'],
    ['Approved', '2026-02-20'],
    ['Approved', '2026-03-06'],
    ['Approved', '2026-03-27'],
    ['Approved', '2026-04-24'],
    ['Approved', '2026-05-15'],
    ['Approved', '2026-05-22'],
    ['Approved', '2026-05-29'],
  ]),
  requirements: [
    { id: 'URS-001', text: 'Custom field calculations shall reproduce validated spreadsheet results.', category: 'Functional', priority: 'Critical', specRef: 'FS 3.2', testIds: ['OQ-001'] },
    { id: 'URS-002', text: 'Audit trail shall record reintegration with reason.', category: 'Audit trail', priority: 'Critical', specRef: 'FS 5.1', testIds: ['OQ-002'] },
    { id: 'URS-003', text: 'Projects shall be locked after result sign-off.', category: 'Data integrity', priority: 'Critical', specRef: 'FS 5.4', testIds: ['OQ-003', 'PQ-001'] },
  ],
  tests: [
    { id: 'IQ-001', phase: 'IQ', title: 'Verify service release installation', requirementIds: [], expected: 'FR5 SR3 installed on all 6 acquisition nodes', actual: 'Confirmed on 6 nodes', result: 'Pass', executedBy: 'Arjun Mehta', executedOn: '2026-03-20', evidence: ['IQ-001_nodes.pdf'] },
    { id: 'OQ-001', phase: 'OQ', title: 'Custom field calculation challenge', requirementIds: ['URS-001'], expected: 'Results match reference within 0.01%', actual: 'Max difference 0.002%', result: 'Pass', executedBy: 'Rohan Das', executedOn: '2026-04-14', evidence: ['OQ-001_calc.xlsx'] },
    { id: 'OQ-002', phase: 'OQ', title: 'Reintegration audit trail', requirementIds: ['URS-002'], expected: 'Reason prompt and audit entry', actual: 'Captured', result: 'Pass', executedBy: 'Rohan Das', executedOn: '2026-04-15', evidence: ['OQ-002_audit.png'] },
    { id: 'OQ-003', phase: 'OQ', title: 'Project lock after sign-off', requirementIds: ['URS-003'], expected: 'No edits possible after sign-off', actual: 'Edits blocked', result: 'Pass', executedBy: 'Meera Iyer', executedOn: '2026-04-16', evidence: ['OQ-003_lock.png'] },
    { id: 'PQ-001', phase: 'PQ', title: 'Routine assay run on 3 batches', requirementIds: ['URS-003'], expected: 'Results reported and locked', actual: 'As expected', result: 'Pass', executedBy: 'Meera Iyer', executedOn: '2026-05-08', evidence: ['PQ-001_batches.pdf'] },
  ],
  deviations: [{ id: 'VD-26-002-01', testId: 'OQ-001', description: 'Rounding difference in one custom field resolved by configuration change.', severity: 'Minor', status: 'Closed', raisedOn: '2026-04-14', owner: 'Arjun Mehta', resolution: 'Custom field precision set to 4 decimals and test re-executed.' }],
  history: [
    { at: '2026-01-12T09:00:00Z', actor: 'Rohan Das', action: 'Validation project created' },
    { at: '2026-05-29T15:00:00Z', actor: 'Dr. Sarah Chen', action: 'Validation report approved', detail: 'System released for GxP use.' },
  ],
}

const simple = (
  p: Omit<ValidationProject, 'documents' | 'requirements' | 'tests' | 'deviations' | 'history'>,
  states: [DocStatus, string?][],
  people: { author: string; reviewer: string; approver: string },
): ValidationProject => ({
  ...p,
  documents: docSet(p.id, people, states),
  requirements: [
    { id: 'URS-001', text: `${p.systemName} shall restrict access by role.`, category: 'Security', priority: 'Critical', specRef: 'FS 2.1', testIds: [] },
    { id: 'URS-002', text: `${p.systemName} shall maintain a secure audit trail of GxP changes.`, category: 'Audit trail', priority: 'Critical', specRef: 'FS 3.1', testIds: [] },
    { id: 'URS-003', text: 'Data shall be backed up daily and restorable.', category: 'Data integrity', priority: 'Major', specRef: 'DS 4.2', testIds: [] },
  ],
  tests: [],
  deviations: [],
  history: [{ at: `${p.startDate}T09:00:00Z`, actor: p.owner, action: 'Validation project created' }],
})

export const projects: ValidationProject[] = [
  lims,
  empower,
  simple(
    { id: 'CSV-26-006', systemName: 'EMS Environmental Monitoring', version: '4.2', supplier: 'Vaisala', gampCategory: 'Category 4 · Configured', gxpImpact: 'High', owner: 'Kavya Reddy', validationLead: 'Arjun Mehta', qaReviewer: 'Dr. Sarah Chen', department: 'Microbiology', status: 'Specification', startDate: '2026-08-18', targetDate: '2027-01-29', scope: 'Continuous monitoring of temperature, humidity and differential pressure in Grade B–D areas.' },
    [['Approved', '2026-09-15'], ['In review', '2026-10-07'], ['Draft', '2026-10-02']],
    { author: 'Arjun Mehta', reviewer: 'Kavya Reddy', approver: 'Dr. Sarah Chen' },
  ),
  simple(
    { id: 'CSV-26-007', systemName: 'Balance data capture (LabX)', version: '2025.1', supplier: 'Mettler Toledo', gampCategory: 'Category 3 · Non-configured', gxpImpact: 'Medium', owner: 'Meera Iyer', validationLead: 'Vikram Shah', qaReviewer: 'Dr. Sarah Chen', department: 'Quality Control', status: 'Planning', startDate: '2026-10-01', targetDate: '2026-12-18', scope: 'Direct capture of balance weighings into LIMS, replacing printed tickets.' },
    [['Draft', '2026-10-08']],
    { author: 'Vikram Shah', reviewer: 'Meera Iyer', approver: 'Dr. Sarah Chen' },
  ),
  simple(
    { id: 'CSV-25-011', systemName: 'TrackWise eQMS', version: '9.1', supplier: 'Sparta Systems', gampCategory: 'Category 5 · Custom', gxpImpact: 'High', owner: 'Dr. Sarah Chen', validationLead: 'Vikram Shah', qaReviewer: 'Anita Rao', department: 'Quality Assurance', status: 'On hold', startDate: '2025-11-03', targetDate: '2026-09-30', scope: 'Custom deviation and CAPA workflows. On hold pending supplier patch for e-signature defect.' },
    [['Approved', '2025-12-19'], ['Approved', '2026-02-11'], ['In review', '2026-03-30']],
    { author: 'Vikram Shah', reviewer: 'Dr. Sarah Chen', approver: 'Anita Rao' },
  ),
]

export const getProject = (id: string) => projects.find((p) => p.id === id)

export const currentDeliverable = (p: ValidationProject) => {
  const i = p.documents.findIndex((d) => d.status !== 'Approved')
  return i === -1 ? CSV_DELIVERABLES.length : i
}

export const testStats = (p: ValidationProject) => ({
  total: p.tests.length,
  pass: p.tests.filter((t) => t.result === 'Pass').length,
  fail: p.tests.filter((t) => t.result === 'Fail').length,
  blocked: p.tests.filter((t) => t.result === 'Blocked').length,
  pending: p.tests.filter((t) => t.result === 'Not executed').length,
})

export const coverage = (p: ValidationProject) => {
  const covered = p.requirements.filter((r) => r.testIds.length > 0).length
  return p.requirements.length ? Math.round((covered / p.requirements.length) * 100) : 0
}

export const openDeviations = (p: ValidationProject) => p.deviations.filter((d) => d.status !== 'Closed')

/** Static outline per deliverable, shown on each validation-document screen. */
export const DOC_OUTLINE: Record<DeliverableType, string[]> = {
  URS: ['Purpose and scope', 'System overview', 'Regulatory requirements (21 CFR Part 11, EU Annex 11)', 'Functional requirements', 'Data integrity and audit trail requirements', 'Security and access requirements', 'Interface requirements', 'Glossary'],
  FS: ['Introduction', 'Functional description by module', 'User roles and permissions', 'Audit trail functions', 'Electronic signature functions', 'Reports and outputs', 'Error handling'],
  DS: ['System architecture', 'Hardware and infrastructure', 'Configuration settings', 'Database design', 'Interface design', 'Backup and recovery design'],
  IQ: ['Objective', 'Pre-requisites', 'Hardware verification', 'Software installation verification', 'Configuration verification', 'Documentation verification', 'Test cases and results'],
  OQ: ['Objective', 'Test environment', 'Functional test cases', 'Security and access tests', 'Audit trail tests', 'Electronic signature tests', 'Deviation handling'],
  PQ: ['Objective', 'Production-like scenarios', 'Business process tests', 'Acceptance criteria', 'Results summary'],
  'Traceability Matrix': ['Requirement list', 'Specification references', 'Test case mapping', 'Coverage summary'],
  'Validation Report': ['Executive summary', 'Scope and approach', 'Deliverable status', 'Test execution summary', 'Deviations and resolutions', 'Residual risk', 'Conclusion and release statement'],
}
