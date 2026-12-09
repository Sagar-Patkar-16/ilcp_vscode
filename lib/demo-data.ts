import { CAPA_STAGES } from './capa-workflow'
import { DEVIATION_STAGES } from './deviation-workflow'
import { addDays } from './format'
import type {
  AppNotification,
  ApprovalRecord,
  AuditEntry,
  Capa,
  CapaSourceType,
  CapaStatus,
  CapaType,
  Deviation,
  DeviationStatus,
  Severity,
  TaskPriority,
  WorkspaceTask,
} from './types'

export const CURRENT_USER = { name: 'Sarah Miller', initials: 'SM', role: 'Quality lead' }
export const QA_APPROVER = 'D. Okafor'

export const PEOPLE = ['Sarah Miller', 'A. Patel', 'J. Morris', 'R. Chen', 'L. Wilson', 'D. Okafor']
export const AREAS = ['QC laboratory', 'Manufacturing suite 2', 'Warehouse', 'Packaging line 1', 'Microbiology lab', 'Utilities']

type Seed = [
  id: string,
  title: string,
  severity: Severity,
  status: DeviationStatus,
  area: string,
  owner: string,
  reportedOn: string,
  product?: string,
  batch?: string,
]

const seeds: Seed[] = [
  ['DEV-2026-0142', 'Stability chamber temperature excursion', 'Major', 'Under investigation', 'QC laboratory', 'A. Patel', '2026-10-06', 'Amlorex 10 mg tablets', 'B26-0918'],
  ['DEV-2026-0141', 'Missing signature on batch record page 14', 'Minor', 'QA review', 'Manufacturing suite 2', 'J. Morris', '2026-10-02', 'Velatrin oral solution', 'B26-0874'],
  ['DEV-2026-0140', 'HPLC system suitability failure', 'Major', 'Submitted', 'QC laboratory', 'R. Chen', '2026-10-09', 'Amlorex 10 mg tablets', 'B26-0921'],
  ['DEV-2026-0139', 'Incorrect label stock issued to line', 'Critical', 'Under investigation', 'Packaging line 1', 'Sarah Miller', '2026-09-30', 'Cardivex 25 mg capsules', 'B26-0855'],
  ['DEV-2026-0138', 'Purified water conductivity alert', 'Major', 'Closed', 'Utilities', 'L. Wilson', '2026-09-18'],
  ['DEV-2026-0137', 'Pallet received with damaged shrink wrap', 'Minor', 'Closed', 'Warehouse', 'A. Patel', '2026-09-15'],
  ['DEV-2026-0136', 'Media growth promotion test out of range', 'Major', 'QA review', 'Microbiology lab', 'R. Chen', '2026-09-24'],
  ['DEV-2026-0135', 'Mixing time exceeded validated range', 'Major', 'Draft', 'Manufacturing suite 2', 'J. Morris', '2026-10-12', 'Velatrin oral solution', 'B26-0880'],
  ['DEV-2026-0134', 'Balance daily check not performed', 'Minor', 'Cancelled', 'QC laboratory', 'L. Wilson', '2026-09-10'],
  ['DEV-2026-0133', 'Cleanroom differential pressure alarm', 'Critical', 'Submitted', 'Manufacturing suite 2', 'Sarah Miller', '2026-10-10'],
  ['DEV-2026-0132', 'Reference standard used past retest date', 'Major', 'Closed', 'QC laboratory', 'R. Chen', '2026-09-03'],
  ['DEV-2026-0131', 'Gowning procedure step skipped', 'Minor', 'Under investigation', 'Microbiology lab', 'L. Wilson', '2026-10-01'],
]

const descriptions: Record<Severity, string> = {
  Critical: 'Event with potential direct impact on product quality or patient safety. Affected material has been placed on hold pending investigation.',
  Major: 'Departure from an approved procedure or specification with possible impact on product quality. Containment actions are in place.',
  Minor: 'Departure from an approved procedure with no expected impact on product quality. Documented for trending purposes.',
}

function buildAudit(id: string, status: DeviationStatus, reportedOn: string, reporter: string, owner: string): AuditEntry[] {
  const entries: AuditEntry[] = [
    { id: `${id}-a0`, timestamp: `${reportedOn}T08:15:00.000Z`, user: reporter, action: 'Record created', toStatus: 'Draft' },
  ]
  const target = status === 'Cancelled' ? 'Submitted' : status
  const reached = DEVIATION_STAGES.indexOf(target)
  for (let i = 1; i <= reached; i++) {
    const stage = DEVIATION_STAGES[i]
    entries.push({
      id: `${id}-a${i}`,
      timestamp: addDays(`${reportedOn}T10:30:00.000Z`, i * 2 - 1),
      user: stage === 'Closed' ? QA_APPROVER : i === 1 ? reporter : owner,
      action: `Status changed to ${stage}`,
      toStatus: stage,
      detail: stage === 'Closed' ? 'Root cause confirmed; CAPA not required.' : undefined,
    })
  }
  if (status === 'Cancelled') {
    entries.push({
      id: `${id}-ax`,
      timestamp: addDays(`${reportedOn}T11:00:00.000Z`, 3),
      user: owner,
      action: 'Status changed to Cancelled',
      toStatus: 'Cancelled',
      detail: 'Duplicate of an existing record.',
    })
  }
  return entries.reverse()
}

export const demoDeviations: Deviation[] = seeds.map(([id, title, severity, status, area, owner, reportedOn, product, batch], index) => {
  const reporter = PEOPLE[(index + 2) % PEOPLE.length]
  const reportedIso = `${reportedOn}T08:15:00.000Z`
  return {
    id,
    title,
    description: descriptions[severity],
    severity,
    status,
    area,
    product,
    batch,
    owner,
    reportedBy: reporter,
    occurredOn: addDays(reportedIso, -1),
    reportedOn: reportedIso,
    dueOn: addDays(reportedIso, severity === 'Critical' ? 15 : 30),
    attachments:
      index % 3 === 2
        ? []
        : [
            { id: `${id}-f1`, name: `${id}_initial-report.pdf`, sizeKb: 284, uploadedBy: reporter, uploadedAt: reportedIso },
            ...(index % 2 === 0
              ? [{ id: `${id}-f2`, name: 'Data-logger-export.csv', sizeKb: 1536, uploadedBy: owner, uploadedAt: addDays(reportedIso, 1) }]
              : []),
          ],
    approvals:
      status === 'Closed'
        ? [{ id: `${id}-p1`, role: 'QA approver', approver: QA_APPROVER, decision: 'Approved', date: addDays(reportedIso, 7), comment: 'Investigation adequate. Closing without CAPA.' }]
        : [],
    audit: buildAudit(id, status, reportedOn, reporter, owner),
  }
})

type CapaSeed = {
  id: string
  title: string
  status: CapaStatus
  type: CapaType
  priority: TaskPriority
  sourceType: CapaSourceType
  sourceRef: string
  owner: string
  createdOn: string
  problemStatement: string
  rootCause: string
  effectivenessCriteria: string
  actions: [description: string, owner: string, dueInDays: number][]
  completedActions: number
}

const capaSeeds: CapaSeed[] = [
  {
    id: 'CAPA-2026-0058',
    title: 'Label stock segregation at packaging line 1',
    status: 'Implementation',
    type: 'Corrective and preventive',
    priority: 'High',
    sourceType: 'Deviation',
    sourceRef: 'DEV-2026-0139',
    owner: 'Sarah Miller',
    createdOn: '2026-10-03',
    problemStatement: 'Label stock for a different strength was issued to packaging line 1 during line clearance for batch B26-0855.',
    rootCause: 'Label rolls for both strengths are stored in adjacent, unlabelled bays in the label room. Issuance check relies on visual comparison only.',
    effectivenessCriteria: 'Zero label mix-up events across the next 30 packaging runs, verified by line clearance records.',
    actions: [
      ['Relocate and physically segregate label stock by product strength', 'J. Morris', 7],
      ['Introduce barcode scan verification at label issuance', 'R. Chen', 21],
      ['Retrain packaging operators on revised line clearance SOP', 'L. Wilson', 28],
    ],
    completedActions: 1,
  },
  {
    id: 'CAPA-2026-0057',
    title: 'Stability chamber alarm escalation path',
    status: 'Plan approval',
    type: 'Corrective',
    priority: 'Medium',
    sourceType: 'Deviation',
    sourceRef: 'DEV-2026-0142',
    owner: 'A. Patel',
    createdOn: '2026-10-08',
    problemStatement: 'A temperature excursion in stability chamber SC-04 was not acknowledged for 9 hours overnight.',
    rootCause: 'The monitoring system alerts only a shared mailbox; there is no on-call escalation outside working hours.',
    effectivenessCriteria: 'All chamber alarms acknowledged within 30 minutes for 3 consecutive months.',
    actions: [
      ['Configure SMS escalation to on-call QC analyst', 'R. Chen', 14],
      ['Update alarm response SOP with escalation matrix', 'A. Patel', 21],
    ],
    completedActions: 0,
  },
  {
    id: 'CAPA-2026-0056',
    title: 'Growth promotion media supplier qualification',
    status: 'Effectiveness check',
    type: 'Corrective',
    priority: 'Medium',
    sourceType: 'Deviation',
    sourceRef: 'DEV-2026-0136',
    owner: 'R. Chen',
    createdOn: '2026-09-25',
    problemStatement: 'Two consecutive lots of TSA media failed growth promotion acceptance criteria.',
    rootCause: 'The supplier changed a peptone raw material source without notifying the site.',
    effectivenessCriteria: 'Next five media lots pass growth promotion on first test.',
    actions: [
      ['Add change notification clause to supplier quality agreement', 'D. Okafor', 5],
      ['Increase incoming media testing to every lot for 6 months', 'L. Wilson', 7],
    ],
    completedActions: 2,
  },
  {
    id: 'CAPA-2026-0055',
    title: 'Data backup verification for standalone HPLC systems',
    status: 'Closed',
    type: 'Preventive',
    priority: 'High',
    sourceType: 'Audit finding',
    sourceRef: 'IA-2026-07 observation 3',
    owner: 'L. Wilson',
    createdOn: '2026-08-12',
    problemStatement: 'Internal audit found no documented verification that standalone HPLC data backups can be restored.',
    rootCause: 'Backup procedure covers execution of the backup but not periodic restore testing.',
    effectivenessCriteria: 'Quarterly restore test completed and documented for every standalone system.',
    actions: [
      ['Add restore testing to backup SOP', 'L. Wilson', 10],
      ['Perform and document initial restore test on all systems', 'R. Chen', 20],
    ],
    completedActions: 2,
  },
  {
    id: 'CAPA-2026-0054',
    title: 'Cleanroom pressure cascade monitoring',
    status: 'Draft',
    type: 'Corrective',
    priority: 'High',
    sourceType: 'Deviation',
    sourceRef: 'DEV-2026-0133',
    owner: 'Sarah Miller',
    createdOn: '2026-10-11',
    problemStatement: 'Differential pressure between grade B and grade C areas in suite 2 fell below 10 Pa for 14 minutes.',
    rootCause: 'Investigation ongoing. Preliminary finding: door interlock fault on airlock AL-2.',
    effectivenessCriteria: 'No pressure cascade alarms for 60 days following repair.',
    actions: [],
    completedActions: 0,
  },
  {
    id: 'CAPA-2026-0053',
    title: 'Complaint trend: tablet chipping in blister',
    status: 'Cancelled',
    type: 'Preventive',
    priority: 'Low',
    sourceType: 'Complaint',
    sourceRef: 'CMP-2026-0021',
    owner: 'J. Morris',
    createdOn: '2026-09-01',
    problemStatement: 'Three market complaints reported chipped tablets in blister pockets over two months.',
    rootCause: 'Not determined before cancellation.',
    effectivenessCriteria: 'Not defined.',
    actions: [],
    completedActions: 0,
  },
]

function buildCapaAudit(seed: CapaSeed): AuditEntry[] {
  const base = `${seed.createdOn}T09:00:00.000Z`
  const entries: AuditEntry[] = [{ id: `${seed.id}-a0`, timestamp: base, user: seed.owner, action: 'Record created', toStatus: 'Draft' }]
  const target = seed.status === 'Cancelled' ? 'Draft' : seed.status
  const reached = CAPA_STAGES.indexOf(target)
  for (let i = 1; i <= reached; i++) {
    const stage = CAPA_STAGES[i]
    entries.push({
      id: `${seed.id}-a${i}`,
      timestamp: addDays(base, i * 3),
      user: stage === 'Implementation' || stage === 'Closed' ? QA_APPROVER : seed.owner,
      action: `Status changed to ${stage}`,
      toStatus: stage,
    })
  }
  if (seed.status === 'Cancelled') {
    entries.push({
      id: `${seed.id}-ax`,
      timestamp: addDays(base, 4),
      user: seed.owner,
      action: 'Status changed to Cancelled',
      toStatus: 'Cancelled',
      detail: 'Complaints attributed to a single damaged shipment. Handled under the complaint record instead.',
    })
  }
  return entries.reverse()
}

export const demoCapas: Capa[] = capaSeeds.map((seed) => {
  const base = `${seed.createdOn}T09:00:00.000Z`
  const stageIndex = CAPA_STAGES.indexOf(seed.status)
  const approvals: ApprovalRecord[] = []
  if (stageIndex >= CAPA_STAGES.indexOf('Implementation')) {
    approvals.push({ id: `${seed.id}-p1`, role: 'QA approver · plan', approver: QA_APPROVER, decision: 'Approved', date: addDays(base, 6), comment: 'Actions address the identified root cause.' })
  }
  if (seed.status === 'Closed') {
    approvals.push({ id: `${seed.id}-p2`, role: 'QA approver · effectiveness', approver: QA_APPROVER, decision: 'Approved', date: addDays(base, 12), comment: 'Restore tests documented for all 6 systems.' })
  }
  return {
    id: seed.id,
    title: seed.title,
    problemStatement: seed.problemStatement,
    rootCause: seed.rootCause,
    type: seed.type,
    priority: seed.priority,
    status: seed.status,
    sourceType: seed.sourceType,
    sourceRef: seed.sourceRef,
    owner: seed.owner,
    createdBy: seed.owner,
    createdOn: base,
    dueOn: addDays(base, seed.priority === 'High' ? 45 : 60),
    effectivenessCriteria: seed.effectivenessCriteria,
    actions: seed.actions.map(([description, owner, dueInDays], i) => ({
      id: `${seed.id}-act${i + 1}`,
      description,
      owner,
      dueOn: addDays(base, dueInDays),
      ...(i < seed.completedActions ? { completedOn: addDays(base, dueInDays - 1), completedBy: owner } : {}),
    })),
    approvals,
    audit: buildCapaAudit(seed),
  }
})

export const demoTasks: WorkspaceTask[] = [
  { id: 'T-1007', title: 'Approve action plan: stability chamber escalation', recordId: 'CAPA-2026-0057', href: '/quality/capa/CAPA-2026-0057', type: 'Approval', priority: 'Medium', dueOn: '2026-10-16T17:00:00.000Z', completed: false },
  { id: 'T-1008', title: 'Verify effectiveness: growth promotion media', recordId: 'CAPA-2026-0056', href: '/quality/capa/CAPA-2026-0056', type: 'Review', priority: 'Medium', dueOn: '2026-10-21T17:00:00.000Z', completed: false },
  { id: 'T-1001', title: 'QA review: missing batch record signature', recordId: 'DEV-2026-0141', href: '/quality/deviations/DEV-2026-0141', type: 'Approval', priority: 'High', dueOn: '2026-10-13T17:00:00.000Z', completed: false },
  { id: 'T-1002', title: 'Complete investigation: incorrect label stock', recordId: 'DEV-2026-0139', href: '/quality/deviations/DEV-2026-0139', type: 'Investigation', priority: 'High', dueOn: '2026-10-15T17:00:00.000Z', completed: false },
  { id: 'T-1003', title: 'Triage cleanroom pressure alarm', recordId: 'DEV-2026-0133', href: '/quality/deviations/DEV-2026-0133', type: 'Review', priority: 'High', dueOn: '2026-10-14T17:00:00.000Z', completed: false },
  { id: 'T-1004', title: 'QA review: media growth promotion result', recordId: 'DEV-2026-0136', href: '/quality/deviations/DEV-2026-0136', type: 'Approval', priority: 'Medium', dueOn: '2026-10-17T17:00:00.000Z', completed: false },
  { id: 'T-1005', title: 'Acknowledge closure of water conductivity alert', recordId: 'DEV-2026-0138', href: '/quality/deviations/DEV-2026-0138', type: 'Acknowledgement', priority: 'Low', dueOn: '2026-10-20T17:00:00.000Z', completed: false },
  { id: 'T-1006', title: 'Review stability chamber excursion data', recordId: 'DEV-2026-0142', href: '/quality/deviations/DEV-2026-0142', type: 'Review', priority: 'Medium', dueOn: '2026-10-09T17:00:00.000Z', completed: true },
]

export const demoNotifications: AppNotification[] = [
  { id: 'N-1', title: 'Approval requested', body: 'DEV-2026-0141 is awaiting your QA review.', createdAt: '2026-10-13T07:42:00.000Z', href: '/quality/deviations/DEV-2026-0141', read: false },
  { id: 'N-2', title: 'Critical deviation submitted', body: 'DEV-2026-0133 cleanroom differential pressure alarm.', createdAt: '2026-10-10T14:05:00.000Z', href: '/quality/deviations/DEV-2026-0133', read: false },
  { id: 'N-5', title: 'CAPA plan awaiting approval', body: 'CAPA-2026-0057 action plan was submitted by A. Patel.', createdAt: '2026-10-11T09:30:00.000Z', href: '/quality/capa/CAPA-2026-0057', read: false },
  { id: 'N-3', title: 'Task due soon', body: 'Investigation for DEV-2026-0139 is due in 2 days.', createdAt: '2026-10-13T06:00:00.000Z', href: '/tasks', read: false },
  { id: 'N-4', title: 'Deviation closed', body: 'DEV-2026-0138 was approved and closed by D. Okafor.', createdAt: '2026-09-25T16:20:00.000Z', href: '/quality/deviations/DEV-2026-0138', read: true },
]
