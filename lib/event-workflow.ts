import type { LucideIcon } from 'lucide-react'
import { MessageSquareWarning, OctagonAlert, Siren } from 'lucide-react'
import type { Disposition, EventKind, EventStatus, QualityEvent, Severity } from './types'

export const EVENT_STAGES: EventStatus[] = ['Reported', 'Triage', 'Investigation', 'QA review', 'Closed']
export const EVENT_STATUSES: EventStatus[] = [...EVENT_STAGES, 'Escalated', 'Cancelled']

export const DISPOSITIONS: Disposition[] = ['Use as is', 'Rework', 'Return to supplier', 'Reject and destroy']
export const COMPLAINT_CHANNELS = ['Customer service line', 'Distributor', 'Healthcare professional', 'Pharmacovigilance', 'Email']

export interface EventKindConfig {
  kind: EventKind
  slug: string
  prefix: string
  href: string
  label: string
  singular: string
  icon: LucideIcon
  description: string
  newLabel: string
  dueDays: Record<Severity, number>
}

export const EVENT_KINDS: Record<EventKind, EventKindConfig> = {
  Incident: {
    kind: 'Incident',
    slug: 'incidents',
    prefix: 'INC',
    href: '/quality/incidents',
    label: 'Incidents',
    singular: 'incident',
    icon: Siren,
    description: 'Rapid capture and triage of laboratory and site quality incidents, with escalation to a formal deviation.',
    newLabel: 'Report incident',
    dueDays: { Critical: 7, Major: 14, Minor: 21 },
  },
  Complaint: {
    kind: 'Complaint',
    slug: 'complaints',
    prefix: 'CMP',
    href: '/quality/complaints',
    label: 'Complaints',
    singular: 'complaint',
    icon: MessageSquareWarning,
    description: 'Customer and market complaint intake, regulatory reportability assessment and customer response.',
    newLabel: 'Log complaint',
    dueDays: { Critical: 15, Major: 30, Minor: 30 },
  },
  'Non-conformance': {
    kind: 'Non-conformance',
    slug: 'non-conformance',
    prefix: 'NC',
    href: '/quality/non-conformance',
    label: 'Non-conformance',
    singular: 'non-conformance',
    icon: OctagonAlert,
    description: 'Quarantine non-conforming materials and products and drive them to a documented disposition decision.',
    newLabel: 'Raise non-conformance',
    dueDays: { Critical: 10, Major: 20, Minor: 30 },
  },
}

export const eventKindFromSlug = (slug: string) => Object.values(EVENT_KINDS).find((k) => k.slug === slug)

export const eventKindFromId = (id: string) => Object.values(EVENT_KINDS).find((k) => id.startsWith(`${k.prefix}-`))

export const eventHref = (e: Pick<QualityEvent, 'id' | 'kind'>) => `${EVENT_KINDS[e.kind].href}/${e.id}`

export type EventTransitionKey = 'start-triage' | 'start-investigation' | 'escalate' | 'close-no-impact' | 'send-to-qa' | 'approve' | 'return' | 'cancel'

export interface EventTransition {
  key: EventTransitionKey
  label: string
  to: EventStatus
  tone: 'default' | 'outline' | 'destructive'
  confirmTitle: string
  confirmDescription: string
  commentLabel?: string
  approval?: { role: string; decision: 'Approved' | 'Rejected' }
  blockedReason?: (e: QualityEvent) => string | null
}

const SIGNATURE_NOTE = 'Part 11 e-signature capture (re-authentication and signature meaning) is planned and not yet enforced.'

function investigationGate(e: QualityEvent) {
  if (e.kind === 'Complaint' && e.reportable === undefined) return 'Record the regulatory reportability decision before sending to QA review.'
  if (e.kind === 'Non-conformance' && !e.disposition) return 'Record a disposition decision for the affected material before sending to QA review.'
  return null
}

function closureGate(e: QualityEvent) {
  if (e.kind === 'Complaint' && !e.responseSentOn) return 'Record the customer response before the complaint can be closed.'
  return null
}

export function eventTransitions(e: QualityEvent): EventTransition[] {
  const noun = EVENT_KINDS[e.kind].singular
  const cancel: EventTransition = {
    key: 'cancel',
    label: `Cancel ${noun}`,
    to: 'Cancelled',
    tone: 'destructive',
    confirmTitle: `Cancel this ${noun}?`,
    confirmDescription: 'The record will be locked as Cancelled. A justification is required and will be written to the audit trail.',
    commentLabel: 'Cancellation justification',
  }

  switch (e.status) {
    case 'Reported':
      return [
        {
          key: 'start-triage',
          label: 'Accept for triage',
          to: 'Triage',
          tone: 'default',
          confirmTitle: 'Accept for triage?',
          confirmDescription: `The owner will assess the impact of the ${noun} and decide the next step.`,
        },
        cancel,
      ]
    case 'Triage': {
      const options: EventTransition[] = [
        {
          key: 'start-investigation',
          label: 'Start investigation',
          to: 'Investigation',
          tone: 'default',
          confirmTitle: 'Start the investigation?',
          confirmDescription: 'The record moves to Investigation and the due date clock continues.',
        },
      ]
      if (e.kind === 'Incident') {
        options.push({
          key: 'escalate',
          label: 'Escalate to deviation',
          to: 'Escalated',
          tone: 'outline',
          confirmTitle: 'Escalate to a formal deviation?',
          confirmDescription: 'A new deviation is created from this incident and linked to it. The incident is then locked as Escalated.',
          commentLabel: 'Escalation rationale',
        })
      }
      if (e.kind !== 'Non-conformance') {
        options.push({
          key: 'close-no-impact',
          label: 'Close: no quality impact',
          to: 'Closed',
          tone: 'outline',
          confirmTitle: 'Close with no quality impact?',
          confirmDescription: `Use this when triage shows the ${noun} has no impact on product quality or patient safety. ${SIGNATURE_NOTE}`,
          commentLabel: 'Triage conclusion',
          approval: { role: 'QA approver · triage closure', decision: 'Approved' },
          blockedReason: closureGate,
        })
      }
      return [...options, cancel]
    }
    case 'Investigation':
      return [
        {
          key: 'send-to-qa',
          label: 'Send to QA review',
          to: 'QA review',
          tone: 'default',
          confirmTitle: 'Send investigation to QA review?',
          confirmDescription: 'Summarize the root cause and conclusions. QA will review before closure.',
          commentLabel: 'Investigation summary',
          blockedReason: investigationGate,
        },
      ]
    case 'QA review':
      return [
        {
          key: 'approve',
          label: 'Approve and close',
          to: 'Closed',
          tone: 'default',
          confirmTitle: `Approve and close the ${noun}?`,
          confirmDescription: `Your approval is recorded in the approval history. ${SIGNATURE_NOTE}`,
          commentLabel: 'Approval rationale',
          approval: { role: 'QA approver', decision: 'Approved' },
          blockedReason: closureGate,
        },
        {
          key: 'return',
          label: 'Return to investigation',
          to: 'Investigation',
          tone: 'outline',
          confirmTitle: 'Return to investigation?',
          confirmDescription: 'Explain what is missing. The owner will be asked to revise the investigation.',
          commentLabel: 'Reason for return',
          approval: { role: 'QA approver', decision: 'Rejected' },
        },
      ]
    default:
      return []
  }
}

export const isEventOpen = (status: EventStatus) => status !== 'Closed' && status !== 'Escalated' && status !== 'Cancelled'

export const canRecordReportability = (e: QualityEvent) => e.kind === 'Complaint' && (e.status === 'Triage' || e.status === 'Investigation')

export const canRecordResponse = (e: QualityEvent) =>
  e.kind === 'Complaint' && (e.status === 'Triage' || e.status === 'Investigation' || e.status === 'QA review') && e.reportable !== undefined

export const canRecordDisposition = (e: QualityEvent) => e.kind === 'Non-conformance' && e.status === 'Investigation'
