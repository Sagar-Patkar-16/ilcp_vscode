'use client'

import { useSyncExternalStore } from 'react'
import { newId, type Assignment, type AssignmentEvent } from './qms-flow'
import type { ChangeRequest } from './types'

/**
 * Front-end demo state for the 14-stage change control workflow and the
 * Sample Management "Existing system / current state" baseline. Resets on reload.
 */

export const CC_STAGES = [
  'Existing system',
  'Proposed change',
  'Justification',
  'Impact assessment',
  'Other impacted departments',
  'Send for review – department comments',
  'QA reviewer',
  'Action plan',
  'Send for approval – action plan',
  'QA accept or reject action plan',
  'Implementation & verification',
  'Change request approval',
  'Effectiveness check',
  'Final closure',
] as const

export const CC_STATUSES = [
  'Draft',
  'Submitted',
  'Department Review',
  'Department Review Completed',
  'Pending QA Review',
  'QA Review Completed',
  'Action Plan Draft',
  'Pending Action Plan Approval',
  'Action Plan Modification Required',
  'Action Plan Approved',
  'Implementation In Progress',
  'Pending Verification',
  'Verification Completed',
  'Pending Change Request Approval',
  'Change Request Approved',
  'Pending Effectiveness Check',
  'Effectiveness Review',
  'Pending Closure',
  'Closed',
  'Rejected',
  'Modification Required',
  'On Hold',
  'Cancelled',
] as const
export type CcStatus = (typeof CC_STATUSES)[number]

/** Index (0-based) of the stage that is currently being worked on. */
export function currentStageIndex(status: CcStatus): number {
  switch (status) {
    case 'Draft':
    case 'Modification Required':
      return 0
    case 'Submitted':
    case 'Department Review':
    case 'Department Review Completed':
      return 5
    case 'Pending QA Review':
      return 6
    case 'QA Review Completed':
    case 'Action Plan Draft':
    case 'Action Plan Modification Required':
      return 7
    case 'Pending Action Plan Approval':
      return 9
    case 'Action Plan Approved':
    case 'Implementation In Progress':
    case 'Pending Verification':
      return 10
    case 'Verification Completed':
    case 'Pending Change Request Approval':
      return 11
    case 'Change Request Approved':
    case 'Pending Effectiveness Check':
    case 'Effectiveness Review':
      return 12
    case 'Pending Closure':
      return 13
    case 'Closed':
      return 14
    default:
      return -1
  }
}

export const CC_TONES: Record<CcStatus, 'neutral' | 'info' | 'warning' | 'success' | 'danger'> = {
  Draft: 'neutral',
  Submitted: 'info',
  'Department Review': 'info',
  'Department Review Completed': 'info',
  'Pending QA Review': 'warning',
  'QA Review Completed': 'info',
  'Action Plan Draft': 'neutral',
  'Pending Action Plan Approval': 'warning',
  'Action Plan Modification Required': 'danger',
  'Action Plan Approved': 'success',
  'Implementation In Progress': 'info',
  'Pending Verification': 'warning',
  'Verification Completed': 'success',
  'Pending Change Request Approval': 'warning',
  'Change Request Approved': 'success',
  'Pending Effectiveness Check': 'warning',
  'Effectiveness Review': 'warning',
  'Pending Closure': 'warning',
  Closed: 'success',
  Rejected: 'danger',
  'Modification Required': 'danger',
  'On Hold': 'neutral',
  Cancelled: 'neutral',
}

export const isCcEditable = (s: CcStatus) => s === 'Draft' || s === 'Modification Required' || s === 'Submitted'
export const isCcTerminal = (s: CcStatus) => s === 'Closed' || s === 'Rejected' || s === 'Cancelled'

export interface ExistingSystem {
  description: string
  process: string
  configuration: string
  storage: string
  handling: string
  registration: string
  testing: string
  sopRef: string
  limitations: string
  department: string
  recordedBy: string
  recordedOn: string
  attachments: string[]
}

export interface ProposedChange {
  title: string
  detail: string
  currentState: string
  proposedState: string
  whatChanges: string
  whyRequired: string
  expectedOutcome: string
  implementationDate: string
  attachments: string[]
}

export interface Justification {
  business: string
  technical: string
  quality: string
  reason: string
  benefits: string
  comments: string
  attachments: string[]
}

export const CC_IMPACT_CATEGORIES = [
  'Sample management',
  'Product quality',
  'Testing / analytical methods',
  'Equipment',
  'Process',
  'Data integrity',
  'SOP / documentation',
  'Regulatory / compliance',
  'IT / software',
  'Operational impact',
  'Other',
] as const
export type CcImpactCategory = (typeof CC_IMPACT_CATEGORIES)[number]

export interface CcImpact {
  impact: '' | 'Yes' | 'No' | 'Not applicable'
  description: string
  risk: string
  mitigation: string
  attachments: string[]
}

export const CC_DEPARTMENTS = ['Quality Assurance', 'Quality Control', 'Production', 'R&D', 'Engineering', 'IT', 'Warehouse', 'Regulatory Affairs', 'Other'] as const

export type DeptDecision = 'Accepted' | 'Accepted with comments' | 'Modification requested' | 'Rejected'
export interface DeptReview {
  id: string
  department: string
  reviewer: string
  assignedOn?: string
  dueDate: string
  status: 'Not sent' | 'Pending' | DeptDecision
  comments: string
  attachments: string[]
  reviewedOn?: string
  signatureId?: string
  /** Earlier decisions when the review was re-requested. */
  previous: { decision: DeptDecision; comments: string; at: string; reviewer: string }[]
}

export type ImplStatus = 'Not Started' | 'In Progress' | 'Completed' | 'On Hold' | 'Delayed'
export const IMPL_STATUSES: ImplStatus[] = ['Not Started', 'In Progress', 'Completed', 'On Hold', 'Delayed']
export type VerificationState = 'Not submitted' | 'Pending verification' | 'Verified' | 'Verification rejected' | 'Rework requested'

export interface CcAction {
  id: string
  description: string
  responsible: string
  department: string
  startDate: string
  targetDate: string
  resources: string
  expectedOutcome: string
  verificationRequirement: string
  verifier: string
  attachments: string[]
  comments: string
  /** Set once QA approves the plan containing this action. */
  approved: boolean
  impl: {
    status: ImplStatus
    actualDate: string
    details: string
    evidence: string[]
    verification: VerificationState
    verificationDate: string
    verificationComments: string
  }
}

export interface PlanVersion {
  version: number
  submittedAt: string
  submittedBy: string
  actions: CcAction[]
  decision?: 'Accepted' | 'Rejected' | 'Modification requested'
  decidedBy?: string
  comment?: string
}

export interface CcDecision {
  id: string
  stage: string
  by: string
  decision: string
  comment: string
  at: string
  signatureId: string
}

export interface Effectiveness {
  required: '' | 'Yes' | 'No'
  criteria: string
  method: string
  date: string
  evaluator: string
  results: string
  observations: string
  evidence: string[]
  conclusion: string
  outcome: '' | 'Effective' | 'Not effective'
  noJustification: string
}

export interface ChangeFlow {
  id: string
  status: CcStatus
  heldFrom?: CcStatus
  initiator: string
  owner: string
  initiatedOn: string
  linkedSample?: { id: string; type: string; description: string; product: string }
  existing: ExistingSystem
  proposed: ProposedChange
  justification: Justification
  impacts: Record<CcImpactCategory, CcImpact>
  impactConclusion: string
  departments: DeptReview[]
  qaReviewer: string
  qaApprover: string
  actions: CcAction[]
  planVersions: PlanVersion[]
  deviationsFromPlan: string
  effectiveness: Effectiveness
  decisions: CcDecision[]
  /** Keys: `dept:<id>`, `qa`, `plan`, `impl:<id>`, `verify:<id>`, `cra`, `eff`. */
  assignments: Record<string, Assignment>
  returned?: { by: string; reason: string; at: string; toStage: string }
  /** Set when the approved change has been applied to the linked sample baseline. */
  appliedToSample?: { by: string; at: string }
}

export interface SampleBaseline {
  current: ExistingSystem
  history: { id: string; at: string; by: string; snapshot: ExistingSystem; note: string; signatureId?: string }[]
}

export const emptyExisting = (): ExistingSystem => ({
  description: '',
  process: '',
  configuration: '',
  storage: '',
  handling: '',
  registration: '',
  testing: '',
  sopRef: '',
  limitations: '',
  department: '',
  recordedBy: '',
  recordedOn: '',
  attachments: [],
})
export const emptyProposed = (): ProposedChange => ({ title: '', detail: '', currentState: '', proposedState: '', whatChanges: '', whyRequired: '', expectedOutcome: '', implementationDate: '', attachments: [] })
export const emptyJustification = (): Justification => ({ business: '', technical: '', quality: '', reason: '', benefits: '', comments: '', attachments: [] })
export const emptyImpacts = () =>
  Object.fromEntries(CC_IMPACT_CATEGORIES.map((c) => [c, { impact: '', description: '', risk: '', mitigation: '', attachments: [] }])) as unknown as Record<CcImpactCategory, CcImpact>
export const emptyEffectiveness = (): Effectiveness => ({ required: '', criteria: '', method: '', date: '', evaluator: '', results: '', observations: '', evidence: [], conclusion: '', outcome: '', noJustification: '' })

let actionSeq = 1
export const emptyAction = (): CcAction => ({
  id: `AP-${String(actionSeq++).padStart(2, '0')}`,
  description: '',
  responsible: '',
  department: '',
  startDate: '',
  targetDate: '',
  resources: '',
  expectedOutcome: '',
  verificationRequirement: '',
  verifier: '',
  attachments: [],
  comments: '',
  approved: false,
  impl: { status: 'Not Started', actualDate: '', details: '', evidence: [], verification: 'Not submitted', verificationDate: '', verificationComments: '' },
})

export const newDeptReview = (department: string, reviewer = '', dueDate = ''): DeptReview => ({
  id: newId('DR'),
  department,
  reviewer,
  dueDate,
  status: 'Not sent',
  comments: '',
  attachments: [],
  previous: [],
})

export function newAssignment(assignee: string, by: string, department = ''): Assignment {
  return { assignee, department, targetDate: '', comments: '', status: 'Assigned', history: [{ id: newId('AH'), at: new Date().toISOString(), by, action: 'Assigned', to: assignee }] }
}

export const pushHistory = (a: Assignment, e: Omit<AssignmentEvent, 'id' | 'at'>): AssignmentEvent[] => [...a.history, { ...e, id: newId('AH'), at: new Date().toISOString() }]

/** Seeds a flow for change requests that existed before this workflow, keeping their status as close as possible. */
function fromLegacy(c: ChangeRequest): ChangeFlow {
  const statusMap: Record<ChangeRequest['status'], CcStatus> = {
    Draft: 'Draft',
    'Impact assessment': 'Department Review',
    Approval: 'Pending QA Review',
    Implementation: 'Implementation In Progress',
    'Closure review': 'Pending Closure',
    Closed: 'Closed',
    Rejected: 'Rejected',
    Cancelled: 'Cancelled',
  }
  const status = statusMap[c.status]
  const afterPlan = ['Implementation In Progress', 'Pending Closure', 'Closed'].includes(status)
  const done = status === 'Pending Closure' || status === 'Closed'
  return {
    id: c.id,
    status,
    initiator: c.requestedBy,
    owner: c.owner,
    initiatedOn: c.requestedOn,
    existing: { ...emptyExisting(), description: 'Not recorded – change request created before the existing-system section was introduced.', department: c.area },
    proposed: { ...emptyProposed(), title: c.title, detail: c.description, implementationDate: c.targetDate.slice(0, 10) },
    justification: { ...emptyJustification(), reason: c.justification },
    impacts: emptyImpacts(),
    impactConclusion: '',
    departments: c.impacts.map((i) => ({
      ...newDeptReview(i.function, i.assessor),
      status: status === 'Draft' ? 'Not sent' : i.level ? 'Accepted with comments' : 'Pending',
      comments: i.rationale ?? '',
      reviewedOn: i.assessedOn,
      assignedOn: c.requestedOn,
    })),
    qaReviewer: 'Sarah Miller',
    qaApprover: 'Sarah Miller',
    actions: c.tasks.map((t, i) => ({
      ...emptyAction(),
      id: `AP-${String(i + 1).padStart(2, '0')}`,
      description: t.description,
      responsible: t.owner,
      targetDate: t.dueOn.slice(0, 10),
      verifier: 'Sarah Miller',
      approved: afterPlan,
      impl: {
        status: t.completedOn || done ? 'Completed' : 'Not Started',
        actualDate: t.completedOn?.slice(0, 10) ?? '',
        details: t.completedOn ? 'Completed before workflow migration.' : '',
        evidence: [],
        verification: done ? 'Verified' : 'Not submitted',
        verificationDate: '',
        verificationComments: '',
      },
    })),
    planVersions: [],
    deviationsFromPlan: '',
    effectiveness: emptyEffectiveness(),
    decisions: [],
    assignments: {},
  }
}

interface State {
  flows: Record<string, ChangeFlow>
  baselines: Record<string, SampleBaseline>
}

const INITIAL: State = {
  flows: {},
  baselines: {
    'SMP-26-0142': {
      current: {
        ...emptyExisting(),
        description: 'Finished-product samples are registered manually in the LIMS and labelled with handwritten labels at receipt.',
        process: 'Sample received at QC inward, logged in the paper inward register, then registered in LIMS by the receiving analyst.',
        storage: '2–8 °C walk-in cold room, shelf-level segregation by product.',
        handling: 'Samples handled with gloves; containers opened only in the sampling booth.',
        registration: 'Manual entry of batch, product and quantity into LIMS from the inward register.',
        testing: 'QC supervisor allocates samples to analysts daily using a whiteboard schedule.',
        sopRef: 'SOP-QC-014 Sample receipt and registration v5',
        limitations: 'Transcription errors between paper register and LIMS; no barcode traceability.',
        department: 'Quality Control',
        recordedBy: 'Rachel Chen',
        recordedOn: '2026-10-02',
      },
      history: [],
    },
  },
}

let state: State = INITIAL
const listeners = new Set<() => void>()
const set = (next: (s: State) => State) => {
  state = next(state)
  listeners.forEach((l) => l())
}
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useChangeFlowState() {
  return useSyncExternalStore(subscribe, () => state, () => INITIAL)
}

export const flowFor = (s: State, c: ChangeRequest) => s.flows[c.id] ?? fromLegacy(c)
export const baselineFor = (s: State, sampleId: string) => s.baselines[sampleId]
export const linkedChanges = (s: State, sampleId: string) => Object.values(s.flows).filter((f) => f.linkedSample?.id === sampleId)

export function saveFlow(flow: ChangeFlow) {
  set((s) => ({ ...s, flows: { ...s.flows, [flow.id]: flow } }))
}

/** Updates a flow, seeding it from the legacy record on first write. */
export function updateFlow(c: ChangeRequest, update: (f: ChangeFlow) => ChangeFlow) {
  set((s) => ({ ...s, flows: { ...s.flows, [c.id]: update(s.flows[c.id] ?? fromLegacy(c)) } }))
}

export function saveBaseline(sampleId: string, next: ExistingSystem, by: string, note: string, signatureId?: string) {
  set((s) => {
    const prev = s.baselines[sampleId]
    const history = prev ? [{ id: newId('BL'), at: new Date().toISOString(), by, snapshot: prev.current, note, signatureId }, ...prev.history] : []
    return { ...s, baselines: { ...s.baselines, [sampleId]: { current: next, history } } }
  })
}

export function markAppliedToSample(changeId: string, by: string) {
  set((s) => {
    const f = s.flows[changeId]
    if (!f) return s
    return { ...s, flows: { ...s.flows, [changeId]: { ...f, appliedToSample: { by, at: new Date().toISOString() } } } }
  })
}

/** Derives the implementation-stage status from each action's progress. */
export function implementationStatus(actions: CcAction[]): CcStatus {
  const approved = actions.filter((a) => a.approved)
  if (approved.length && approved.every((a) => a.impl.verification === 'Verified')) return 'Verification Completed'
  if (approved.some((a) => a.impl.verification === 'Pending verification')) return 'Pending Verification'
  if (approved.some((a) => a.impl.status !== 'Not Started' || a.impl.verification !== 'Not submitted')) return 'Implementation In Progress'
  return 'Action Plan Approved'
}
