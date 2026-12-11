'use client'

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { CAPA_TRANSITIONS, type CapaTransitionKey } from '@/lib/capa-workflow'
import { CHANGE_TRANSITIONS, isChangePlanEditable, type ChangeTransitionKey } from '@/lib/change-workflow'
import { DEFAULT_ASSESSORS, demoChanges } from '@/lib/demo-change-data'
import { CURRENT_USER, demoCapas, demoDeviations, demoNotifications, demoTasks } from '@/lib/demo-data'
import { demoRisks } from '@/lib/demo-risk-data'
import { demoEvents } from '@/lib/demo-event-data'
import { demoDocuments } from '@/lib/demo-document-data'
import { DOCUMENT_PREFIX, documentTransitions, TRAINING_WINDOW_DAYS, type DocumentTransitionKey } from '@/lib/document-workflow'
import { EVENT_KINDS, eventTransitions, type EventTransitionKey } from '@/lib/event-workflow'
import { TRANSITIONS, type TransitionKey } from '@/lib/deviation-workflow'
import { addDays } from '@/lib/format'
import { addMonths, isRiskRegisterEditable, RISK_TRANSITIONS, type RiskTransitionKey } from '@/lib/risk-workflow'
import {
  buildReturnInfo,
  CAPA_ROUTING,
  CHANGE_ROUTING,
  DEVIATION_ROUTING,
  RETURN_TRANSITIONS,
  withSeededReturn,
  type StageRouting,
} from '@/lib/workflow-routing'
import type {
  ReturnInfo,
  AppNotification,
  AuditEntry,
  Capa,
  CapaSourceType,
  CapaType,
  ChangeCategory,
  ChangeRequest,
  ControlledDocument,
  Deviation,
  Disposition,
  DocumentReview,
  DocumentType,
  ReviewDecision,
  EventKind,
  QualityEvent,
  FailureMode,
  ImpactFunction,
  ImpactLevel,
  RiskAssessment,
  Severity,
  TaskPriority,
  WorkspaceTask,
} from '@/lib/types'

export type NewEventInput = Pick<QualityEvent, 'kind' | 'title' | 'description' | 'severity' | 'area' | 'owner' | 'occurredOn'> &
  Partial<Pick<QualityEvent, 'product' | 'batch' | 'immediateAction' | 'customer' | 'channel' | 'material' | 'quantity' | 'supplier'>>

export interface NewDocumentInput {
  title: string
  type: DocumentType
  area: string
  owner: string
  purpose: string
  scope: string
  changeSummary: string
  reviewIntervalMonths: number
  trainingRequired: boolean
  linkedRecords: string[]
  reviews: DocumentReview[]
}

export interface NewRiskInput {
  title: string
  scope: string
  area: string
  owner: string
  reviewIntervalMonths: number
  linkedRecords: string[]
}

export type NewFailureModeInput = Omit<FailureMode, 'id' | 'mitigation' | 'residualOccurrence' | 'residualDetection'>

export interface MitigationInput {
  mitigation: string
  residualOccurrence: number
  residualDetection: number
}

export interface NewChangeInput {
  title: string
  description: string
  justification: string
  category: ChangeCategory
  classification: Severity
  area: string
  owner: string
  targetDate: string
  regulatoryImpact: boolean
  impactedFunctions: ImpactFunction[]
}

export interface NewDeviationInput {
  title: string
  description: string
  severity?: Severity
  area: string
  owner: string
  occurredOn: string
  product?: string
  batch?: string
}

export interface NewCapaInput {
  title: string
  problemStatement: string
  rootCause: string
  type: CapaType
  priority: TaskPriority
  sourceType: CapaSourceType
  sourceRef: string
  owner: string
  effectivenessCriteria: string
}

export interface NewCapaActionInput {
  description: string
  owner: string
  dueOn: string
}

interface WorkspaceContextValue {
  deviations: Deviation[]
  capas: Capa[]
  tasks: WorkspaceTask[]
  notifications: AppNotification[]
  unreadCount: number
  createDeviation: (input: NewDeviationInput) => Deviation
  transitionDeviation: (id: string, key: TransitionKey, comment: string) => void
  addDeviationComment: (id: string, comment: string) => void
  createCapa: (input: NewCapaInput) => Capa
  transitionCapa: (id: string, key: CapaTransitionKey, comment: string) => void
  addCapaComment: (id: string, comment: string) => void
  addCapaAction: (id: string, input: NewCapaActionInput) => void
  removeCapaAction: (id: string, actionId: string) => void
  completeCapaAction: (id: string, actionId: string) => void
  changes: ChangeRequest[]
  createChange: (input: NewChangeInput) => ChangeRequest
  transitionChange: (id: string, key: ChangeTransitionKey, comment: string) => void
  addChangeComment: (id: string, comment: string) => void
  recordImpactAssessment: (id: string, fn: ImpactFunction, level: ImpactLevel, rationale: string) => void
  addChangeTask: (id: string, input: NewCapaActionInput) => void
  removeChangeTask: (id: string, taskId: string) => void
  completeChangeTask: (id: string, taskId: string) => void
  risks: RiskAssessment[]
  createRisk: (input: NewRiskInput) => RiskAssessment
  transitionRisk: (id: string, key: RiskTransitionKey, comment: string) => void
  addRiskComment: (id: string, comment: string) => void
  addFailureMode: (id: string, input: NewFailureModeInput) => void
  removeFailureMode: (id: string, failureModeId: string) => void
  setMitigation: (id: string, failureModeId: string, input: MitigationInput) => void
  events: QualityEvent[]
  createEvent: (input: NewEventInput) => QualityEvent
  transitionEvent: (id: string, key: EventTransitionKey, comment: string) => void
  escalateEvent: (id: string, comment: string) => Deviation | undefined
  addEventComment: (id: string, comment: string) => void
  recordReportability: (id: string, reportable: boolean, rationale: string) => void
  recordResponse: (id: string, summary: string) => void
  recordDisposition: (id: string, disposition: Disposition, rationale: string) => void
  documents: ControlledDocument[]
  createDocument: (input: NewDocumentInput) => ControlledDocument
  transitionDocument: (id: string, key: DocumentTransitionKey, comment: string) => void
  recordDocumentReview: (id: string, reviewer: string, decision: ReviewDecision, comment: string) => void
  verifyDocumentTraining: (id: string, comment: string) => void
  recordPeriodicReview: (id: string, comment: string) => void
  addDocumentComment: (id: string, comment: string) => void
  setTaskCompleted: (id: string, completed: boolean) => void
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null)

let sequence = 0
const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${(sequence++).toString(36)}`

const nextNumber = (ids: string[]) => Math.max(0, ...ids.map((id) => Number(id.split('-')[2]) || 0)) + 1

function auditEntry(action: string, extra?: Partial<AuditEntry>): AuditEntry {
  return { id: uid('audit'), timestamp: new Date().toISOString(), user: CURRENT_USER.name, action, ...extra }
}

/** Return/reject transitions record who sent the record back and why; any forward move clears it. */
function returnFor(
  module: 'deviation' | 'capa' | 'change',
  key: string,
  routing: Record<string, StageRouting>,
  from: string,
  to: string,
  owner: string,
  reason: string,
  on: string,
): ReturnInfo | undefined {
  const kind = RETURN_TRANSITIONS[`${module}:${key}`]
  return kind ? buildReturnInfo(kind, routing, from, to, owner, CURRENT_USER.name, reason, on) : undefined
}

/**
 * In-memory demo store. Nothing here is persisted: state resets on reload.
 * Replace these actions with server actions once the records service exists.
 */
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [deviations, setDeviations] = useState(() => withSeededReturn(demoDeviations))
  const [capas, setCapas] = useState(() => withSeededReturn(demoCapas))
  const [changes, setChanges] = useState(() => withSeededReturn(demoChanges))
  const [risks, setRisks] = useState(demoRisks)
  const [events, setEvents] = useState(demoEvents)
  const [documents, setDocuments] = useState(demoDocuments)
  const [tasks, setTasks] = useState(demoTasks)
  const [notifications, setNotifications] = useState(demoNotifications)
  const pushNotification = useCallback((title: string, body: string, href: string) => {
    setNotifications((current) => [
      { id: uid('notif'), title, body, createdAt: new Date().toISOString(), href, read: false },
      ...current,
    ])
  }, [])

  const appendDeviationAudit = useCallback((id: string, entry: AuditEntry) => {
    setDeviations((current) => current.map((d) => (d.id === id ? { ...d, audit: [entry, ...d.audit] } : d)))
  }, [])

  const createDeviation = useCallback(
    (input: NewDeviationInput) => {
      const now = new Date().toISOString()
      const created: Deviation = {
        ...input,
        id: `DEV-2026-${String(nextNumber(deviations.map((d) => d.id))).padStart(4, '0')}`,
        status: 'Draft',
        reportedBy: CURRENT_USER.name,
        reportedOn: now,
        dueOn: addDays(now, input.severity === 'Critical' ? 15 : 30),
        attachments: [],
        approvals: [],
        audit: [auditEntry('Record created', { toStatus: 'Draft' })],
      }
      setDeviations((current) => [created, ...current])
      return created
    },
    [deviations],
  )

  const transitionDeviation = useCallback((id: string, key: TransitionKey, comment: string) => {
    const now = new Date().toISOString()
    setDeviations((current) =>
      current.map((d) => {
        if (d.id !== id) return d
        const transition = TRANSITIONS[d.status].find((t) => t.key === key)
        if (!transition) return d
        const approvals =
          key === 'approve' || key === 'reject'
            ? [
                ...d.approvals,
                {
                  id: uid('approval'),
                  role: 'QA approver',
                  approver: CURRENT_USER.name,
                  decision: key === 'approve' ? ('Approved' as const) : ('Rejected' as const),
                  date: now,
                  comment,
                },
              ]
            : d.approvals
        return {
          ...d,
          status: transition.to,
          returned: returnFor('deviation', key, DEVIATION_ROUTING, d.status, transition.to, d.owner, comment, now),
          approvals,
          audit: [auditEntry(`Status changed to ${transition.to}`, { toStatus: transition.to, detail: comment || undefined }), ...d.audit],
        }
      }),
    )
  }, [])

  const addDeviationComment = useCallback(
    (id: string, comment: string) => appendDeviationAudit(id, auditEntry('Comment added', { detail: comment })),
    [appendDeviationAudit],
  )

  const createCapa = useCallback(
    (input: NewCapaInput) => {
      const now = new Date().toISOString()
      const created: Capa = {
        ...input,
        id: `CAPA-2026-${String(nextNumber(capas.map((c) => c.id))).padStart(4, '0')}`,
        status: 'Draft',
        createdBy: CURRENT_USER.name,
        createdOn: now,
        dueOn: addDays(now, input.priority === 'High' ? 45 : 60),
        actions: [],
        approvals: [],
        audit: [auditEntry('Record created', { toStatus: 'Draft', detail: `Source: ${input.sourceType} ${input.sourceRef}` })],
      }
      setCapas((current) => [created, ...current])
      if (input.sourceType === 'Deviation') {
        appendDeviationAudit(input.sourceRef, auditEntry('CAPA raised', { detail: `${created.id}: ${created.title}` }))
      }
      return created
    },
    [capas, appendDeviationAudit],
  )

  const updateCapa = useCallback((id: string, update: (c: Capa) => Capa) => {
    setCapas((current) => current.map((c) => (c.id === id ? update(c) : c)))
  }, [])

  const transitionCapa = useCallback(
    (id: string, key: CapaTransitionKey, comment: string) => {
      updateCapa(id, (c) => {
        const transition = CAPA_TRANSITIONS[c.status].find((t) => t.key === key)
        if (!transition || transition.blockedReason?.(c)) return c
        const now = new Date().toISOString()
        return {
          ...c,
          status: transition.to,
          returned: returnFor('capa', key, CAPA_ROUTING, c.status, transition.to, c.owner, comment, now),
          approvals: transition.approval
            ? [...c.approvals, { id: uid('approval'), role: transition.approval.role, approver: CURRENT_USER.name, decision: transition.approval.decision, date: now, comment }]
            : c.approvals,
          audit: [auditEntry(`Status changed to ${transition.to}`, { toStatus: transition.to, detail: comment || undefined }), ...c.audit],
        }
      })
    },
    [updateCapa],
  )

  const addCapaComment = useCallback(
    (id: string, comment: string) => updateCapa(id, (c) => ({ ...c, audit: [auditEntry('Comment added', { detail: comment }), ...c.audit] })),
    [updateCapa],
  )

  const addCapaAction = useCallback(
    (id: string, input: NewCapaActionInput) =>
      updateCapa(id, (c) =>
        c.status !== 'Draft'
          ? c
          : {
              ...c,
              actions: [...c.actions, { id: uid('action'), ...input }],
              audit: [auditEntry('Action added', { detail: `${input.description} (owner ${input.owner})` }), ...c.audit],
            },
      ),
    [updateCapa],
  )

  const removeCapaAction = useCallback(
    (id: string, actionId: string) =>
      updateCapa(id, (c) => {
        const action = c.actions.find((a) => a.id === actionId)
        if (c.status !== 'Draft' || !action) return c
        return {
          ...c,
          actions: c.actions.filter((a) => a.id !== actionId),
          audit: [auditEntry('Action removed', { detail: action.description }), ...c.audit],
        }
      }),
    [updateCapa],
  )

  const completeCapaAction = useCallback(
    (id: string, actionId: string) =>
      updateCapa(id, (c) => {
        const action = c.actions.find((a) => a.id === actionId)
        if (c.status !== 'Implementation' || !action || action.completedOn) return c
        const now = new Date().toISOString()
        return {
          ...c,
          actions: c.actions.map((a) => (a.id === actionId ? { ...a, completedOn: now, completedBy: CURRENT_USER.name } : a)),
          audit: [auditEntry('Action completed', { detail: action.description }), ...c.audit],
        }
      }),
    [updateCapa],
  )

  const createChange = useCallback(
    ({ impactedFunctions, ...input }: NewChangeInput) => {
      const now = new Date().toISOString()
      const created: ChangeRequest = {
        ...input,
        id: `CC-2026-${String(nextNumber(changes.map((c) => c.id))).padStart(4, '0')}`,
        status: 'Draft',
        requestedBy: CURRENT_USER.name,
        requestedOn: now,
        impacts: impactedFunctions.map((fn) => ({ function: fn, assessor: DEFAULT_ASSESSORS[fn] })),
        tasks: [],
        approvals: [],
        audit: [auditEntry('Record created', { toStatus: 'Draft', detail: `Impacted functions: ${impactedFunctions.join(', ')}` })],
      }
      setChanges((current) => [created, ...current])
      return created
    },
    [changes],
  )

  const updateChange = useCallback((id: string, update: (c: ChangeRequest) => ChangeRequest) => {
    setChanges((current) => current.map((c) => (c.id === id ? update(c) : c)))
  }, [])

  const transitionChange = useCallback(
    (id: string, key: ChangeTransitionKey, comment: string) =>
      updateChange(id, (c) => {
        const transition = CHANGE_TRANSITIONS[c.status].find((t) => t.key === key)
        if (!transition || transition.blockedReason?.(c)) return c
        const now = new Date().toISOString()
        return {
          ...c,
          status: transition.to,
          returned: returnFor('change', key, CHANGE_ROUTING, c.status, transition.to, c.owner, comment, now),
          approvals: transition.approval
            ? [...c.approvals, { id: uid('approval'), role: transition.approval.role, approver: CURRENT_USER.name, decision: transition.approval.decision, date: now, comment }]
            : c.approvals,
          audit: [auditEntry(`Status changed to ${transition.to}`, { toStatus: transition.to, detail: comment || undefined }), ...c.audit],
        }
      }),
    [updateChange],
  )

  const addChangeComment = useCallback(
    (id: string, comment: string) => updateChange(id, (c) => ({ ...c, audit: [auditEntry('Comment added', { detail: comment }), ...c.audit] })),
    [updateChange],
  )

  const recordImpactAssessment = useCallback(
    (id: string, fn: ImpactFunction, level: ImpactLevel, rationale: string) =>
      updateChange(id, (c) => {
        if (c.status !== 'Impact assessment' || !c.impacts.some((i) => i.function === fn)) return c
        const now = new Date().toISOString()
        return {
          ...c,
          impacts: c.impacts.map((i) => (i.function === fn ? { ...i, assessor: CURRENT_USER.name, level, rationale, assessedOn: now } : i)),
          audit: [auditEntry(`Impact assessed: ${fn}`, { detail: `${level} impact. ${rationale}` }), ...c.audit],
        }
      }),
    [updateChange],
  )

  const addChangeTask = useCallback(
    (id: string, input: NewCapaActionInput) =>
      updateChange(id, (c) =>
        !isChangePlanEditable(c.status)
          ? c
          : {
              ...c,
              tasks: [...c.tasks, { id: uid('task'), ...input }],
              audit: [auditEntry('Task added', { detail: `${input.description} (owner ${input.owner})` }), ...c.audit],
            },
      ),
    [updateChange],
  )

  const removeChangeTask = useCallback(
    (id: string, taskId: string) =>
      updateChange(id, (c) => {
        const task = c.tasks.find((t) => t.id === taskId)
        if (!isChangePlanEditable(c.status) || !task) return c
        return { ...c, tasks: c.tasks.filter((t) => t.id !== taskId), audit: [auditEntry('Task removed', { detail: task.description }), ...c.audit] }
      }),
    [updateChange],
  )

  const completeChangeTask = useCallback(
    (id: string, taskId: string) =>
      updateChange(id, (c) => {
        const task = c.tasks.find((t) => t.id === taskId)
        if (c.status !== 'Implementation' || !task || task.completedOn) return c
        const now = new Date().toISOString()
        return {
          ...c,
          tasks: c.tasks.map((t) => (t.id === taskId ? { ...t, completedOn: now, completedBy: CURRENT_USER.name } : t)),
          audit: [auditEntry('Task completed', { detail: task.description }), ...c.audit],
        }
      }),
    [updateChange],
  )

  const createRisk = useCallback(
    (input: NewRiskInput) => {
      const now = new Date().toISOString()
      const created: RiskAssessment = {
        ...input,
        id: `RA-2026-${String(nextNumber(risks.map((r) => r.id))).padStart(4, '0')}`,
        method: 'FMEA',
        status: 'Draft',
        createdBy: CURRENT_USER.name,
        createdOn: now,
        revision: 1,
        failureModes: [],
        approvals: [],
        audit: [auditEntry('Record created', { toStatus: 'Draft', detail: input.linkedRecords.length ? `Linked to ${input.linkedRecords.join(', ')}` : undefined })],
      }
      setRisks((current) => [created, ...current])
      const link = auditEntry('Risk assessment raised', { detail: `${created.id}: ${created.title}` })
      for (const ref of input.linkedRecords) {
        if (ref.startsWith('DEV-')) appendDeviationAudit(ref, link)
        else if (ref.startsWith('CC-')) updateChange(ref, (c) => ({ ...c, audit: [link, ...c.audit] }))
        else if (ref.startsWith('CAPA-')) updateCapa(ref, (c) => ({ ...c, audit: [link, ...c.audit] }))
      }
      return created
    },
    [risks, appendDeviationAudit, updateChange, updateCapa],
  )

  const updateRisk = useCallback((id: string, update: (r: RiskAssessment) => RiskAssessment) => {
    setRisks((current) => current.map((r) => (r.id === id ? update(r) : r)))
  }, [])

  const transitionRisk = useCallback(
    (id: string, key: RiskTransitionKey, comment: string) =>
      updateRisk(id, (r) => {
        const transition = RISK_TRANSITIONS[r.status].find((t) => t.key === key)
        if (!transition || transition.blockedReason?.(r)) return r
        const now = new Date().toISOString()
        const revision = key === 'periodic-review' ? r.revision + 1 : r.revision
        const nextReviewOn = key === 'approve' ? addMonths(now, r.reviewIntervalMonths) : transition.to === 'Effective' ? r.nextReviewOn : undefined
        return {
          ...r,
          status: transition.to,
          revision,
          nextReviewOn,
          approvals: transition.approval
            ? [...r.approvals, { id: uid('approval'), role: transition.approval.role, approver: CURRENT_USER.name, decision: transition.approval.decision, date: now, comment }]
            : r.approvals,
          audit: [
            auditEntry(key === 'periodic-review' ? `Periodic review started (revision ${revision})` : `Status changed to ${transition.to}`, {
              toStatus: transition.to,
              detail: comment || undefined,
            }),
            ...r.audit,
          ],
        }
      }),
    [updateRisk],
  )

  const addRiskComment = useCallback(
    (id: string, comment: string) => updateRisk(id, (r) => ({ ...r, audit: [auditEntry('Comment added', { detail: comment }), ...r.audit] })),
    [updateRisk],
  )

  const addFailureMode = useCallback(
    (id: string, input: NewFailureModeInput) =>
      updateRisk(id, (r) =>
        !isRiskRegisterEditable(r.status)
          ? r
          : {
              ...r,
              failureModes: [...r.failureModes, { id: uid('fm'), ...input }],
              audit: [
                auditEntry('Failure mode added', { detail: `${input.step}: ${input.failureMode} (S${input.severity} × O${input.occurrence} × D${input.detection} = ${input.severity * input.occurrence * input.detection})` }),
                ...r.audit,
              ],
            },
      ),
    [updateRisk],
  )

  const removeFailureMode = useCallback(
    (id: string, failureModeId: string) =>
      updateRisk(id, (r) => {
        const fm = r.failureModes.find((f) => f.id === failureModeId)
        if (!isRiskRegisterEditable(r.status) || !fm) return r
        return { ...r, failureModes: r.failureModes.filter((f) => f.id !== failureModeId), audit: [auditEntry('Failure mode removed', { detail: fm.failureMode }), ...r.audit] }
      }),
    [updateRisk],
  )

  const setMitigation = useCallback(
    (id: string, failureModeId: string, input: MitigationInput) =>
      updateRisk(id, (r) => {
        const fm = r.failureModes.find((f) => f.id === failureModeId)
        if (!isRiskRegisterEditable(r.status) || !fm) return r
        const residual = fm.severity * input.residualOccurrence * input.residualDetection
        return {
          ...r,
          failureModes: r.failureModes.map((f) => (f.id === failureModeId ? { ...f, ...input } : f)),
          audit: [auditEntry('Mitigation recorded', { detail: `${fm.failureMode}: ${input.mitigation} (residual RPN ${residual})` }), ...r.audit],
        }
      }),
    [updateRisk],
  )

  const createEvent = useCallback(
    (input: NewEventInput) => {
      const now = new Date().toISOString()
      const config = EVENT_KINDS[input.kind]
      const sameKind = events.filter((e) => e.kind === input.kind).map((e) => e.id)
      const created: QualityEvent = {
        ...input,
        id: `${config.prefix}-2026-${String(nextNumber(sameKind)).padStart(4, '0')}`,
        status: 'Reported',
        reportedBy: CURRENT_USER.name,
        reportedOn: now,
        dueOn: addDays(now, config.dueDays[input.severity]),
        linkedRecords: [],
        approvals: [],
        audit: [auditEntry('Record created', { toStatus: 'Reported' })],
      }
      setEvents((current) => [created, ...current])
      return created
    },
    [events],
  )

  const updateEvent = useCallback((id: string, update: (e: QualityEvent) => QualityEvent) => {
    setEvents((current) => current.map((e) => (e.id === id ? update(e) : e)))
  }, [])

  const transitionEvent = useCallback(
    (id: string, key: EventTransitionKey, comment: string) =>
      updateEvent(id, (e) => {
        const transition = eventTransitions(e).find((t) => t.key === key)
        if (!transition || key === 'escalate' || transition.blockedReason?.(e)) return e
        const now = new Date().toISOString()
        return {
          ...e,
          status: transition.to,
          approvals: transition.approval
            ? [...e.approvals, { id: uid('approval'), role: transition.approval.role, approver: CURRENT_USER.name, decision: transition.approval.decision, date: now, comment }]
            : e.approvals,
          audit: [auditEntry(`Status changed to ${transition.to}`, { toStatus: transition.to, detail: comment || undefined }), ...e.audit],
        }
      }),
    [updateEvent],
  )

  const escalateEvent = useCallback(
    (id: string, comment: string) => {
      const source = events.find((e) => e.id === id)
      if (!source || !eventTransitions(source).some((t) => t.key === 'escalate')) return undefined
      const deviation = createDeviation({
        title: source.title,
        description: `${source.description}\n\nEscalated from ${source.id}. ${comment}`.trim(),
        severity: source.severity,
        area: source.area,
        owner: source.owner,
        occurredOn: source.occurredOn,
        product: source.product,
        batch: source.batch,
      })
      appendDeviationAudit(deviation.id, auditEntry('Raised from incident', { detail: `${source.id}: ${source.title}` }))
      updateEvent(id, (e) => ({
        ...e,
        status: 'Escalated',
        linkedRecords: [...e.linkedRecords, deviation.id],
        audit: [auditEntry('Status changed to Escalated', { toStatus: 'Escalated', detail: `Escalated to ${deviation.id}. ${comment}`.trim() }), ...e.audit],
      }))
      return deviation
    },
    [events, createDeviation, appendDeviationAudit, updateEvent],
  )

  const addEventComment = useCallback(
    (id: string, comment: string) => updateEvent(id, (e) => ({ ...e, audit: [auditEntry('Comment added', { detail: comment }), ...e.audit] })),
    [updateEvent],
  )

  const recordReportability = useCallback(
    (id: string, reportable: boolean, rationale: string) =>
      updateEvent(id, (e) =>
        e.kind !== 'Complaint' || (e.status !== 'Triage' && e.status !== 'Investigation')
          ? e
          : {
              ...e,
              reportable,
              reportabilityRationale: rationale,
              audit: [auditEntry(`Reportability: ${reportable ? 'Reportable' : 'Not reportable'}`, { detail: rationale }), ...e.audit],
            },
      ),
    [updateEvent],
  )

  const recordResponse = useCallback(
    (id: string, summary: string) =>
      updateEvent(id, (e) => {
        if (e.kind !== 'Complaint' || e.reportable === undefined || !['Triage', 'Investigation', 'QA review'].includes(e.status)) return e
        const now = new Date().toISOString()
        return { ...e, responseSummary: summary, responseSentOn: now, audit: [auditEntry('Customer response sent', { detail: summary }), ...e.audit] }
      }),
    [updateEvent],
  )

  const recordDisposition = useCallback(
    (id: string, disposition: Disposition, rationale: string) =>
      updateEvent(id, (e) =>
        e.kind !== 'Non-conformance' || e.status !== 'Investigation'
          ? e
          : { ...e, disposition, dispositionRationale: rationale, audit: [auditEntry(`Disposition recorded: ${disposition}`, { detail: rationale }), ...e.audit] },
      ),
    [updateEvent],
  )

  const createDocument = useCallback(
    (input: NewDocumentInput) => {
      const now = new Date().toISOString()
      const prefix = DOCUMENT_PREFIX[input.type]
      const next = Math.max(0, ...documents.filter((d) => d.id.startsWith(`${prefix}-`)).map((d) => Number(d.id.split('-')[1]) || 0)) + 1
      const created: ControlledDocument = {
        ...input,
        id: `${prefix}-${String(next).padStart(4, '0')}`,
        status: 'Draft',
        revision: 1,
        author: CURRENT_USER.name,
        createdOn: now,
        history: [],
        approvals: [],
        audit: [auditEntry('Document created', { toStatus: 'Draft', detail: input.changeSummary })],
      }
      setDocuments((current) => [created, ...current])
      return created
    },
    [documents],
  )

  const updateDocument = useCallback((id: string, update: (d: ControlledDocument) => ControlledDocument) => {
    setDocuments((current) => current.map((d) => (d.id === id ? update(d) : d)))
  }, [])

  const transitionDocument = useCallback(
    (id: string, key: DocumentTransitionKey, comment: string) =>
      updateDocument(id, (d) => {
        const transition = documentTransitions(d).find((t) => t.key === key)
        if (!transition || transition.blockedReason?.(d)) return d
        const now = new Date().toISOString()
        const clearedReviews = d.reviews.map(({ reviewer, role }) => ({ reviewer, role }))
        const approvals = transition.approval
          ? [...d.approvals, { id: uid('approval'), role: transition.approval.role, approver: CURRENT_USER.name, decision: transition.approval.decision, date: now, comment }]
          : d.approvals
        let next: ControlledDocument = { ...d, status: transition.to, approvals }
        let action = `Status changed to ${transition.to}`

        switch (key) {
          case 'submit-review':
          case 'return-to-draft':
          case 'reject':
            next = { ...next, reviews: clearedReviews }
            break
          case 'discard':
            if (d.effectiveRevision !== undefined) {
              const inForce = d.history.find((h) => h.revision === d.effectiveRevision)
              action = `Revision ${d.revision} discarded`
              next = { ...next, revision: d.effectiveRevision, changeSummary: inForce?.changeSummary ?? d.changeSummary, reviews: clearedReviews, plannedEffectiveOn: undefined }
            }
            break
          case 'approve':
            next = { ...next, plannedEffectiveOn: d.trainingRequired ? addDays(now, TRAINING_WINDOW_DAYS) : now }
            break
          case 'release': {
            const approver = [...d.approvals].reverse().find((a) => a.decision === 'Approved')?.approver ?? CURRENT_USER.name
            next = {
              ...next,
              effectiveRevision: d.revision,
              effectiveOn: now,
              plannedEffectiveOn: undefined,
              nextReviewOn: addMonths(now, d.reviewIntervalMonths),
              history: [
                ...d.history.map((h) => (h.supersededOn ? h : { ...h, supersededOn: now })),
                { revision: d.revision, changeSummary: d.changeSummary, approvedBy: approver, effectiveOn: now },
              ],
            }
            break
          }
          case 'start-revision':
            action = `Revision ${d.revision + 1} started`
            next = { ...next, revision: d.revision + 1, changeSummary: comment, reviews: clearedReviews }
            break
          case 'obsolete':
            next = { ...next, nextReviewOn: undefined, history: d.history.map((h) => (h.supersededOn ? h : { ...h, supersededOn: now })) }
            break
        }
        const notifMap: Partial<Record<DocumentTransitionKey, [string, string]>> = {
          'submit-review': [`SOP submitted for review: ${id}`, `${CURRENT_USER.name} submitted ${id} draft for Reviewer assessment.`],
          'return-to-draft': [`SOP returned to Initiator: ${id}`, `Reviewer marked ${id} Not-Satisfactory. Please provide corrections.`],
          'send-to-approval': [`SOP sent to Head QA: ${id}`, `Reviewer marked ${id} Satisfactory and forwarded for Head QA authorization.`],
          reject: [`Head QA requested comments: ${id}`, `Head QA marked ${id} Not-Satisfactory and returned it to Reviewer.`],
          approve: [`SOP Authorized (75%) — TMS Integration: ${id}`, `Head QA authorized ${id}. Notification sent to Initiator, HOD & QA to schedule TMS training.`],
          release: [`SOP Effective (100%) — Ready for Issuance: ${id}`, `${id} is now Effective. Earlier version is Obsolete and SOP Index is updated.`],
        }
        const msg = notifMap[key]
        if (msg) pushNotification(msg[0], msg[1], `/documents/${id}`)

        return { ...next, audit: [auditEntry(action, { toStatus: transition.to, detail: comment || undefined }), ...d.audit] }
      }),
    [updateDocument],
  )

  const recordDocumentReview = useCallback(
    (id: string, reviewer: string, decision: ReviewDecision, comment: string) =>
      updateDocument(id, (d) => {
        if (d.status !== 'In review' || !d.reviews.some((r) => r.reviewer === reviewer)) return d
        const now = new Date().toISOString()
        return {
          ...d,
          reviews: d.reviews.map((r) => (r.reviewer === reviewer ? { ...r, decision, comment, date: now } : r)),
          audit: [auditEntry(`Review recorded: ${decision}`, { detail: `${reviewer}${comment ? `: ${comment}` : ''}` }), ...d.audit],
        }
      }),
    [updateDocument],
  )

  const verifyDocumentTraining = useCallback(
    (id: string, comment: string) => {
      const now = new Date().toISOString()
      updateDocument(id, (d) => {
        if (d.status !== 'Approved') return d
        return {
          ...d,
          tmsTrainingCompleted: true,
          tmsTrainingCompletedBy: CURRENT_USER.name,
          tmsTrainingCompletedAt: now,
          audit: [auditEntry('TMS training verified complete (ready to make Effective)', { detail: comment || undefined }), ...d.audit],
        }
      })
      pushNotification(
        `TMS training complete: ${id}`,
        `All applicable trainees completed TMS training for ${id}. QA can now verify and make the SOP Effective.`,
        `/documents/${id}`,
      )
    },
    [updateDocument, pushNotification],
  )

  const recordPeriodicReview = useCallback(
    (id: string, comment: string) =>
      updateDocument(id, (d) => {
        if (d.status !== 'Effective') return d
        const now = new Date().toISOString()
        return {
          ...d,
          nextReviewOn: addMonths(now, d.reviewIntervalMonths),
          approvals: [...d.approvals, { id: uid('approval'), role: 'Periodic review', approver: CURRENT_USER.name, decision: 'Approved', date: now, comment }],
          audit: [auditEntry('Periodic review completed: no change required', { detail: comment }), ...d.audit],
        }
      }),
    [updateDocument],
  )

  const addDocumentComment = useCallback(
    (id: string, comment: string) => updateDocument(id, (d) => ({ ...d, audit: [auditEntry('Comment added', { detail: comment }), ...d.audit] })),
    [updateDocument],
  )

  const setTaskCompleted = useCallback((id: string, completed: boolean) => {
    setTasks((current) => current.map((t) => (t.id === id ? { ...t, completed } : t)))
  }, [])

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((current) => current.map((n) => (n.id === id ? { ...n, read: true } : n)))
  }, [])

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((current) => current.map((n) => ({ ...n, read: true })))
  }, [])

  const value = useMemo(
    () => ({
      deviations,
      capas,
      tasks,
      notifications,
      unreadCount: notifications.filter((n) => !n.read).length,
      createDeviation,
      transitionDeviation,
      addDeviationComment,
      createCapa,
      transitionCapa,
      addCapaComment,
      addCapaAction,
      removeCapaAction,
      completeCapaAction,
      changes,
      createChange,
      transitionChange,
      addChangeComment,
      recordImpactAssessment,
      addChangeTask,
      removeChangeTask,
      completeChangeTask,
      risks,
      createRisk,
      transitionRisk,
      addRiskComment,
      addFailureMode,
      removeFailureMode,
      setMitigation,
      events,
      createEvent,
      transitionEvent,
      escalateEvent,
      addEventComment,
      recordReportability,
      recordResponse,
      recordDisposition,
      documents,
      createDocument,
      transitionDocument,
      recordDocumentReview,
      recordPeriodicReview,
      addDocumentComment,
      setTaskCompleted,
      markNotificationRead,
      markAllNotificationsRead,
      verifyDocumentTraining
    }),
    [
      documents,
      createDocument,
      transitionDocument,
      recordDocumentReview,
      recordPeriodicReview,
      addDocumentComment,
      events,
      createEvent,
      transitionEvent,
      escalateEvent,
      addEventComment,
      recordReportability,
      recordResponse,
      recordDisposition,
      risks,
      createRisk,
      transitionRisk,
      addRiskComment,
      addFailureMode,
      removeFailureMode,
      setMitigation,
      changes,
      createChange,
      transitionChange,
      addChangeComment,
      recordImpactAssessment,
      addChangeTask,
      removeChangeTask,
      completeChangeTask,
      deviations,
      capas,
      tasks,
      notifications,
      createDeviation,
      transitionDeviation,
      addDeviationComment,
      createCapa,
      transitionCapa,
      addCapaComment,
      addCapaAction,
      removeCapaAction,
      completeCapaAction,
      setTaskCompleted,
      markNotificationRead,
      markAllNotificationsRead,
    ],
  )

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext)
  if (!ctx) throw new Error('useWorkspace must be used within WorkspaceProvider')
  return ctx
}
