'use client'

import { useSyncExternalStore } from 'react'
import type { RoleName } from './roles'

/**
 * Front-end demo state for the deviation investigation and CAPA review workflow.
 * Nothing here is persisted or server-verified: it resets on reload, and the
 * electronic signature only checks the simulated session's user ID.
 */

export interface SignatureEvent {
  id: string
  recordId: string
  activity: string
  reason: string
  module?: string
  comment?: string
  user: string
  userId: string
  role: RoleName
  at: string
}

export interface FlowAuditEntry {
  id: string
  recordId: string
  at: string
  user: string
  role: RoleName
  action: string
  detail?: string
  fromStatus?: string
  toStatus?: string
  signatureId?: string
}

export type AssignmentStatus = 'Assigned' | 'Accepted' | 'Transferred'

export interface AssignmentEvent {
  id: string
  at: string
  by: string
  action: 'Assigned' | 'Accepted' | 'Transferred'
  from?: string
  to: string
  reason?: string
  signatureId?: string
}

export interface Assignment {
  assignee: string
  department: string
  targetDate: string
  comments: string
  status: AssignmentStatus
  history: AssignmentEvent[]
}

export interface ImmediateAction {
  id: string
  description: string
  at: string
  responsible: string
  comments: string
  attachments: string[]
}

export const RCA_METHODS = ['5 Why analysis', '6M / Fishbone (Ishikawa)', 'Fault tree analysis', 'Pareto analysis'] as const
export type RcaMethod = (typeof RCA_METHODS)[number]

export const SIX_M = [
  { key: 'Man', hint: 'Human or personnel-related causes' },
  { key: 'Machine', hint: 'Equipment or instrument-related causes' },
  { key: 'Method', hint: 'Procedure or process-related causes' },
  { key: 'Material', hint: 'Raw material or consumable-related causes' },
  { key: 'Measurement', hint: 'Measurement or testing-related causes' },
  { key: 'Mother Nature / Environment', hint: 'Environmental conditions' },
] as const
export type SixMKey = (typeof SIX_M)[number]['key']

export const IMPACT_AREAS = [
  'Product quality',
  'Sample or test result',
  'Equipment',
  'Process',
  'Data integrity',
  'Regulatory or compliance',
  'Other',
] as const
export type ImpactArea = (typeof IMPACT_AREAS)[number]

export interface ImpactItem {
  identified: '' | 'Yes' | 'No'
  details: string
  attachments: string[]
}

export interface DeviationReviewEvent {
  id: string
  at: string
  by: string
  role: RoleName
  action: 'Submitted for review' | 'Resubmitted for review' | 'Review completed' | 'Returned by reviewer' | 'Returned by QA'
  to?: string
  reason: string
  comment?: string
  signatureId: string
}

/** Pre-investigation routing: initiator, then the selected reviewer, then the QA Manager. */
export interface DeviationReview {
  initiator: string
  reviewer: string
  status: 'Pending review' | 'Reviewed' | 'Returned to initiator'
  returnedBy?: string
  returnReason?: string
  history: DeviationReviewEvent[]
}

export interface Investigation {
  review?: DeviationReview
  assignment?: Assignment
  description: { summary: string; what: string; when: string; where: string; who: string; how: string; attachments: string[] }
  immediate: ImmediateAction[]
  rca: {
    methods: RcaMethod[]
    whys: { question: string; answer: string }[]
    sixM: Record<SixMKey, string[]>
    faultTree: string
    pareto: { cause: string; count: string }[]
    rootCause: string
    attachments: string[]
  }
  impact: Record<ImpactArea, ImpactItem>
  impactConclusion: string
  capaRequired: '' | 'Yes' | 'No'
  noCapaJustification: string
  noCapaAttachments: string[]
}

export interface ActionDetail {
  description: string
  measures: string
  steps: string
  outcome: string
  owner: string
  targetDate: string
  attachments: string[]
}

export type ImplementationStatus = 'Not started' | 'In progress' | 'Completed'
export interface ImplementationRecord {
  actualDate: string
  details: string
  status: ImplementationStatus
  attachments: string[]
}

export type EffectivenessStatus = 'Open' | 'Under review' | 'Effective' | 'Not effective'

export interface ReviewDecision {
  id: string
  stage: string
  reviewer: string
  decision: 'Approved' | 'Rejected' | 'Changes requested'
  comment: string
  at: string
  signatureId: string
}

export interface CapaPlan {
  department: string
  initiatedOn: string
  description: string
  linkedDeviation?: string
  corrective: ActionDetail
  preventive: ActionDetail
  ownership: {
    capaOwner: string
    department: string
    actionOwner: string
    reviewers: string[]
    qaApprover: string
    targetDate: string
  }
  /** Index into reviewers; equal to reviewers.length means the QA approval stage. */
  reviewStep: number
  stageAssignment?: Assignment
  decisions: ReviewDecision[]
  implementation: { corrective: ImplementationRecord; preventive: ImplementationRecord }
  effectiveness: { criteria: string; method: string; evidence: string; comments: string; status: EffectivenessStatus; outcome: string; attachments: string[] }
}

interface FlowState {
  investigations: Record<string, Investigation>
  plans: Record<string, CapaPlan>
  audit: FlowAuditEntry[]
  signatures: SignatureEvent[]
}

export const emptyAction = (): ActionDetail => ({ description: '', measures: '', steps: '', outcome: '', owner: '', targetDate: '', attachments: [] })
const emptyImpl = (): ImplementationRecord => ({ actualDate: '', details: '', status: 'Not started', attachments: [] })

export function emptyInvestigation(): Investigation {
  return {
    description: { summary: '', what: '', when: '', where: '', who: '', how: '', attachments: [] },
    immediate: [],
    rca: {
      methods: [],
      whys: Array.from({ length: 5 }, () => ({ question: '', answer: '' })),
      sixM: Object.fromEntries(SIX_M.map((m) => [m.key, []])) as unknown as Record<SixMKey, string[]>,
      faultTree: '',
      pareto: [],
      rootCause: '',
      attachments: [],
    },
    impact: Object.fromEntries(IMPACT_AREAS.map((a) => [a, { identified: '', details: '', attachments: [] }])) as unknown as Record<ImpactArea, ImpactItem>,
    impactConclusion: '',
    capaRequired: '',
    noCapaJustification: '',
    noCapaAttachments: [],
  }
}

export function emptyPlan(): CapaPlan {
  return {
    department: '',
    initiatedOn: '',
    description: '',
    corrective: emptyAction(),
    preventive: emptyAction(),
    ownership: { capaOwner: '', department: '', actionOwner: '', reviewers: [''], qaApprover: '', targetDate: '' },
    reviewStep: 0,
    decisions: [],
    implementation: { corrective: emptyImpl(), preventive: emptyImpl() },
    effectiveness: { criteria: '', method: '', evidence: '', comments: '', status: 'Open', outcome: '', attachments: [] },
  }
}

const INITIAL: FlowState = { investigations: {}, plans: {}, audit: [], signatures: [] }
let state: FlowState = INITIAL
const listeners = new Set<() => void>()
let seq = 0
const uid = (p: string) => `${p}-${Date.now().toString(36)}-${(seq++).toString(36)}`

function set(next: (s: FlowState) => FlowState) {
  state = next(state)
  listeners.forEach((l) => l())
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useQmsFlow() {
  return useSyncExternalStore(subscribe, () => state, () => INITIAL)
}

export const getInvestigation = (s: FlowState, id: string) => s.investigations[id] ?? emptyInvestigation()
export const getPlan = (s: FlowState, id: string) => s.plans[id]
export const auditFor = (s: FlowState, id: string) => s.audit.filter((a) => a.recordId === id)
export const signatureById = (s: FlowState, id?: string) => (id ? s.signatures.find((x) => x.id === id) : undefined)

export function updateInvestigation(id: string, update: (inv: Investigation) => Investigation) {
  set((s) => ({ ...s, investigations: { ...s.investigations, [id]: update(s.investigations[id] ?? emptyInvestigation()) } }))
}

export function setPlan(id: string, plan: CapaPlan) {
  set((s) => ({ ...s, plans: { ...s.plans, [id]: plan } }))
}

export function updatePlan(id: string, update: (p: CapaPlan) => CapaPlan) {
  set((s) => ({ ...s, plans: { ...s.plans, [id]: update(s.plans[id] ?? emptyPlan()) } }))
}

export type Signer = { name: string; userId: string; role: RoleName }

export function recordSignature(recordId: string, activity: string, reason: string, signer: Signer, meta: { module?: string; comment?: string } = {}): SignatureEvent {
  const sig: SignatureEvent = { id: uid('ESIG'), recordId, activity, reason, ...meta, user: signer.name, userId: signer.userId, role: signer.role, at: new Date().toISOString() }
  set((s) => ({ ...s, signatures: [sig, ...s.signatures] }))
  return sig
}

export function logFlow(entry: Omit<FlowAuditEntry, 'id' | 'at'>) {
  const full: FlowAuditEntry = { ...entry, id: uid('FA'), at: new Date().toISOString() }
  set((s) => ({ ...s, audit: [full, ...s.audit] }))
  return full
}

export const newId = uid
