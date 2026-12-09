import type { HistoryEntry } from '@/components/ilcp/ops/ops-shared'

export const ALCOA = ['Attributable', 'Legible', 'Contemporaneous', 'Original', 'Accurate', 'Complete', 'Consistent', 'Enduring', 'Available'] as const
export type AlcoaPrinciple = (typeof ALCOA)[number]

export const RISK_LEVELS = ['High', 'Medium', 'Low'] as const
export type RiskLevel = (typeof RISK_LEVELS)[number]

export const REVIEW_TYPES = ['Audit trail', 'User access', 'Electronic record'] as const
export type ReviewType = (typeof REVIEW_TYPES)[number]
export const REVIEW_STATUSES = ['Pending', 'In review', 'Reviewed', 'Finding raised'] as const
export type ReviewStatus = (typeof REVIEW_STATUSES)[number]

export const FINDING_STATUSES = ['Open', 'Remediation', 'Verification', 'Closed'] as const
export type FindingStatus = (typeof FINDING_STATUSES)[number]

export type DiSystem = { id: string; name: string; area: string; owner: string; risk: RiskLevel; lastReview: string; scores: Record<AlcoaPrinciple, number> }

export type DiReview = {
  id: string
  type: ReviewType
  systemId: string
  recordRef: string
  activity: string
  user: string
  timestamp: string
  status: ReviewStatus
  risk: RiskLevel
  reviewer: string
  observations: string
  findingId?: string
}

export type RemediationAction = { id: string; action: string; owner: string; due: string; status: 'Open' | 'In progress' | 'Done' }

export type DiFinding = {
  id: string
  title: string
  systemId: string
  principles: AlcoaPrinciple[]
  risk: RiskLevel
  status: FindingStatus
  raisedOn: string
  raisedBy: string
  owner: string
  reviewIds: string[]
  description: string
  impact: string
  rootCause?: string
  actions: RemediationAction[]
  capaId?: string
  evidence: { name: string; kind: string; addedBy: string; addedOn: string }[]
  closureSummary?: string
  history: HistoryEntry[]
}

const s = (a: number, l: number, c: number, o: number, ac: number, co: number, cn: number, e: number, av: number): Record<AlcoaPrinciple, number> => ({
  Attributable: a,
  Legible: l,
  Contemporaneous: c,
  Original: o,
  Accurate: ac,
  Complete: co,
  Consistent: cn,
  Enduring: e,
  Available: av,
})

export const systems: DiSystem[] = [
  { id: 'SYS-HPLC-01', name: 'Empower 3 CDS', area: 'QC chromatography', owner: 'R. Iyer', risk: 'High', lastReview: '2026-10-06', scores: s(92, 98, 71, 88, 90, 64, 86, 95, 93) },
  { id: 'SYS-LIMS-01', name: 'LabWare LIMS', area: 'QC laboratory', owner: 'A. Menon', risk: 'Medium', lastReview: '2026-10-02', scores: s(96, 99, 90, 94, 93, 88, 91, 97, 96) },
  { id: 'SYS-UV-03', name: 'UV-Vis spectrophotometer (standalone)', area: 'QC wet chemistry', owner: 'S. Kulkarni', risk: 'High', lastReview: '2026-09-22', scores: s(58, 90, 76, 62, 85, 70, 74, 66, 72) },
  { id: 'SYS-EMS-01', name: 'Environmental monitoring system', area: 'Manufacturing', owner: 'V. Rao', risk: 'Medium', lastReview: '2026-09-30', scores: s(94, 97, 95, 91, 89, 92, 90, 93, 94) },
  { id: 'SYS-ELN-01', name: 'Electronic lab notebook', area: 'R&D / QC', owner: 'P. Shah', risk: 'Low', lastReview: '2026-09-15', scores: s(97, 99, 93, 96, 95, 94, 96, 98, 97) },
]

export const reviews: DiReview[] = [
  { id: 'ATR-26-118', type: 'Audit trail', systemId: 'SYS-HPLC-01', recordRef: 'SEQ-2026-0912 · Assay batch B2409', activity: 'Manual integration of 6 injections', user: 'k.nair', timestamp: '2026-10-04T14:22:00Z', status: 'Finding raised', risk: 'High', reviewer: 'M. Das (QA)', observations: 'Reintegration performed after result was first processed. No justification comment recorded.', findingId: 'DIF-26-021' },
  { id: 'ATR-26-117', type: 'Audit trail', systemId: 'SYS-HPLC-01', recordRef: 'SEQ-2026-0909 · Related substances', activity: 'Sequence aborted and re-run', user: 'r.pillai', timestamp: '2026-10-03T09:10:00Z', status: 'In review', risk: 'Medium', reviewer: 'M. Das (QA)', observations: 'Abort reason recorded as "column pressure". Confirming with instrument log.' },
  { id: 'ATR-26-116', type: 'Audit trail', systemId: 'SYS-LIMS-01', recordRef: 'LIMS sample S-26-04417', activity: 'Result edited after authorisation', user: 'a.joseph', timestamp: '2026-10-02T16:45:00Z', status: 'Reviewed', risk: 'Medium', reviewer: 'N. Kapoor (QA)', observations: 'Transcription correction with second-person verification and reason code. Acceptable.' },
  { id: 'ATR-26-115', type: 'Audit trail', systemId: 'SYS-EMS-01', recordRef: 'EMS point GR-B-04', activity: 'Alarm acknowledged', user: 'v.rao', timestamp: '2026-09-30T02:12:00Z', status: 'Reviewed', risk: 'Low', reviewer: 'N. Kapoor (QA)', observations: 'Acknowledgement within 10 minutes, comment recorded.' },
  { id: 'ATR-26-114', type: 'Audit trail', systemId: 'SYS-UV-03', recordRef: 'Local file UV_0927_03.dsp', activity: 'File overwritten', user: 'shared login', timestamp: '2026-09-27T11:05:00Z', status: 'Finding raised', risk: 'High', reviewer: 'M. Das (QA)', observations: 'Instrument uses a shared Windows login; original spectrum overwritten by re-scan.', findingId: 'DIF-26-019' },
  { id: 'ATR-26-113', type: 'Audit trail', systemId: 'SYS-HPLC-01', recordRef: 'SEQ-2026-0921 · Dissolution', activity: 'Processing method changed mid-sequence', user: 'k.nair', timestamp: '2026-10-08T10:30:00Z', status: 'Pending', risk: 'High', reviewer: 'M. Das (QA)', observations: 'Not yet reviewed.' },
  { id: 'UAR-26-Q3-01', type: 'User access', systemId: 'SYS-HPLC-01', recordRef: 'Empower user list Q3', activity: '2 leavers still active', user: 'j.thomas, s.verma', timestamp: '2026-10-01T08:00:00Z', status: 'Finding raised', risk: 'High', reviewer: 'IT security · L. Fernandes', observations: 'Accounts of employees who left in August not disabled. No logins since exit date.', findingId: 'DIF-26-020' },
  { id: 'UAR-26-Q3-02', type: 'User access', systemId: 'SYS-LIMS-01', recordRef: 'LIMS role matrix Q3', activity: 'Analyst holds reviewer role', user: 'a.joseph', timestamp: '2026-10-01T08:00:00Z', status: 'In review', risk: 'Medium', reviewer: 'IT security · L. Fernandes', observations: 'Role granted for project cover; confirm with line manager whether still needed.' },
  { id: 'UAR-26-Q3-03', type: 'User access', systemId: 'SYS-ELN-01', recordRef: 'ELN user list Q3', activity: 'Periodic access review', user: '42 users', timestamp: '2026-09-29T08:00:00Z', status: 'Reviewed', risk: 'Low', reviewer: 'IT security · L. Fernandes', observations: 'All accounts match HR roster and role matrix.' },
  { id: 'UAR-26-Q3-04', type: 'User access', systemId: 'SYS-UV-03', recordRef: 'Windows local accounts', activity: 'Shared generic login in use', user: 'QCUSER', timestamp: '2026-09-27T08:00:00Z', status: 'Finding raised', risk: 'High', reviewer: 'IT security · L. Fernandes', observations: 'Single generic account used by 5 analysts. Actions not attributable.', findingId: 'DIF-26-019' },
  { id: 'ERR-26-207', type: 'Electronic record', systemId: 'SYS-LIMS-01', recordRef: 'CoA B2408 · Paracetamol 500 mg', activity: 'Certificate of analysis generation', user: 'n.kapoor', timestamp: '2026-10-05T12:00:00Z', status: 'Reviewed', risk: 'Low', reviewer: 'P. Shah', observations: 'Values match source results; e-signature manifestation complete.' },
  { id: 'ERR-26-206', type: 'Electronic record', systemId: 'SYS-HPLC-01', recordRef: 'Backup set 2026-W40', activity: 'Backup restore test', user: 'it.backup', timestamp: '2026-10-03T22:00:00Z', status: 'In review', risk: 'Medium', reviewer: 'L. Fernandes', observations: 'Restore succeeded; checksum comparison pending for 3 projects.' },
  { id: 'ERR-26-205', type: 'Electronic record', systemId: 'SYS-EMS-01', recordRef: 'EMS monthly report Sep', activity: 'Report export to PDF', user: 'v.rao', timestamp: '2026-10-01T09:30:00Z', status: 'Reviewed', risk: 'Low', reviewer: 'N. Kapoor (QA)', observations: 'Export complete with audit trail summary.' },
  { id: 'ERR-26-204', type: 'Electronic record', systemId: 'SYS-UV-03', recordRef: 'Local data folder D:\\UVdata', activity: 'Archive completeness check', user: '—', timestamp: '2026-09-28T10:00:00Z', status: 'Pending', risk: 'High', reviewer: 'M. Das (QA)', observations: 'Not yet reviewed.' },
]

export const findings: DiFinding[] = [
  {
    id: 'DIF-26-021',
    title: 'Unjustified manual integration in assay sequence',
    systemId: 'SYS-HPLC-01',
    principles: ['Accurate', 'Complete', 'Contemporaneous'],
    risk: 'High',
    status: 'Remediation',
    raisedOn: '2026-10-05',
    raisedBy: 'M. Das (QA)',
    owner: 'R. Iyer',
    reviewIds: ['ATR-26-118'],
    description: 'Six injections in sequence SEQ-2026-0912 were manually reintegrated after initial processing. No reason was recorded in the audit trail and the reintegrated result moved assay from 97.8% to 98.6%.',
    impact: 'Batch B2409 release on hold until the original integration is assessed. Two other sequences by the same analyst under review.',
    rootCause: 'Processing method lacked integration events for the late-eluting shoulder. SOP QC-045 does not mandate a reason comment for manual integration.',
    actions: [
      { id: 'A1', action: 'Re-process SEQ-2026-0912 with original method and compare results', owner: 'R. Iyer', due: '2026-10-10', status: 'Done' },
      { id: 'A2', action: 'Configure Empower to require a reason comment on manual integration', owner: 'L. Fernandes', due: '2026-10-20', status: 'In progress' },
      { id: 'A3', action: 'Revise SOP QC-045 and retrain analysts', owner: 'M. Das', due: '2026-11-05', status: 'Open' },
    ],
    capaId: 'CAPA-2026-0142',
    evidence: [
      { name: 'Audit trail extract SEQ-2026-0912.pdf', kind: 'Audit trail', addedBy: 'M. Das', addedOn: '2026-10-05' },
      { name: 'Integration comparison.xlsx', kind: 'Analysis', addedBy: 'R. Iyer', addedOn: '2026-10-10' },
      { name: 'Analyst interview notes.docx', kind: 'Interview', addedBy: 'M. Das', addedOn: '2026-10-07' },
    ],
    history: [
      { at: '2026-10-10T15:20:00Z', actor: 'R. Iyer', action: 'Action A1 completed', detail: 'Original integration gives 97.9%, within specification.' },
      { at: '2026-10-07T11:00:00Z', actor: 'M. Das', action: 'Root cause recorded' },
      { at: '2026-10-06T09:00:00Z', actor: 'QA head', action: 'CAPA-2026-0142 linked' },
      { at: '2026-10-05T10:40:00Z', actor: 'M. Das', action: 'Finding raised from ATR-26-118' },
    ],
  },
  {
    id: 'DIF-26-020',
    title: 'Leaver accounts active in CDS',
    systemId: 'SYS-HPLC-01',
    principles: ['Attributable'],
    risk: 'High',
    status: 'Verification',
    raisedOn: '2026-10-01',
    raisedBy: 'L. Fernandes',
    owner: 'L. Fernandes',
    reviewIds: ['UAR-26-Q3-01'],
    description: 'Two Empower accounts belonging to employees who left in August 2026 were still enabled at the Q3 access review.',
    impact: 'No logins after exit date, so no data impact. Control gap in the leaver process.',
    rootCause: 'HR exit checklist does not notify the CDS administrator.',
    actions: [
      { id: 'A1', action: 'Disable both accounts', owner: 'L. Fernandes', due: '2026-10-01', status: 'Done' },
      { id: 'A2', action: 'Add CDS and LIMS to HR exit checklist', owner: 'HR · D. Bose', due: '2026-10-15', status: 'Done' },
    ],
    evidence: [
      { name: 'Empower user report 2026-10-01.pdf', kind: 'System report', addedBy: 'L. Fernandes', addedOn: '2026-10-01' },
      { name: 'Updated exit checklist v4.pdf', kind: 'Procedure', addedBy: 'D. Bose', addedOn: '2026-10-09' },
    ],
    history: [
      { at: '2026-10-09T14:00:00Z', actor: 'D. Bose', action: 'Action A2 completed' },
      { at: '2026-10-01T10:00:00Z', actor: 'L. Fernandes', action: 'Accounts disabled' },
      { at: '2026-10-01T09:30:00Z', actor: 'L. Fernandes', action: 'Finding raised from UAR-26-Q3-01' },
    ],
  },
  {
    id: 'DIF-26-019',
    title: 'Shared login and overwritten data on standalone UV-Vis',
    systemId: 'SYS-UV-03',
    principles: ['Attributable', 'Original', 'Enduring'],
    risk: 'High',
    status: 'Open',
    raisedOn: '2026-09-27',
    raisedBy: 'M. Das (QA)',
    owner: 'S. Kulkarni',
    reviewIds: ['ATR-26-114', 'UAR-26-Q3-04'],
    description: 'Standalone UV-Vis PC uses one generic Windows account. Spectra are saved locally and can be overwritten. No instrument audit trail.',
    impact: 'Results since commissioning cannot be attributed to an analyst. Impact assessment on released batches required.',
    actions: [
      { id: 'A1', action: 'Interim: paper log of each scan with analyst signature', owner: 'S. Kulkarni', due: '2026-10-01', status: 'Done' },
      { id: 'A2', action: 'Assess Part 11 software upgrade or network data capture', owner: 'L. Fernandes', due: '2026-10-31', status: 'In progress' },
      { id: 'A3', action: 'Retrospective impact assessment on batches tested', owner: 'M. Das', due: '2026-11-15', status: 'Open' },
    ],
    capaId: 'CAPA-2026-0139',
    evidence: [{ name: 'Instrument PC screenshot – folder permissions.png', kind: 'Screenshot', addedBy: 'M. Das', addedOn: '2026-09-27' }],
    history: [
      { at: '2026-10-01T08:00:00Z', actor: 'S. Kulkarni', action: 'Interim control in place' },
      { at: '2026-09-27T12:00:00Z', actor: 'M. Das', action: 'Finding raised from ATR-26-114' },
    ],
  },
  {
    id: 'DIF-26-015',
    title: 'EMS alarm acknowledgement without comment',
    systemId: 'SYS-EMS-01',
    principles: ['Complete'],
    risk: 'Low',
    status: 'Closed',
    raisedOn: '2026-08-12',
    raisedBy: 'N. Kapoor (QA)',
    owner: 'V. Rao',
    reviewIds: [],
    description: 'Three alarms in July were acknowledged without a comment.',
    impact: 'No product impact. Excursions were within alert level.',
    rootCause: 'Comment field optional in EMS configuration.',
    actions: [{ id: 'A1', action: 'Make acknowledgement comment mandatory', owner: 'V. Rao', due: '2026-08-30', status: 'Done' }],
    evidence: [{ name: 'EMS config change CC-2026-0029.pdf', kind: 'Change control', addedBy: 'V. Rao', addedOn: '2026-08-28' }],
    closureSummary: 'Configuration change verified on 2026-09-02. September alarm acknowledgements all include comments.',
    history: [
      { at: '2026-09-05T10:00:00Z', actor: 'N. Kapoor', action: 'Finding closed' },
      { at: '2026-08-12T11:00:00Z', actor: 'N. Kapoor', action: 'Finding raised' },
    ],
  },
]

export const getSystem = (id: string) => systems.find((x) => x.id === id)
export const systemName = (id: string) => getSystem(id)?.name ?? id
export const getFinding = (id: string) => findings.find((f) => f.id === id)
export const alcoaScore = (sys: DiSystem) => Math.round(ALCOA.reduce((sum, p) => sum + sys.scores[p], 0) / ALCOA.length)
export const principleAverage = (p: AlcoaPrinciple) => Math.round(systems.reduce((sum, x) => sum + x.scores[p], 0) / systems.length)
export const ALCOA_TARGET = 90
export const ALCOA_ALERT = 75
