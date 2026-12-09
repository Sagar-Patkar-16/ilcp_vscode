import type { ChangeRequest, ChangeStatus } from './types'

export const CHANGE_STAGES: ChangeStatus[] = ['Draft', 'Impact assessment', 'Approval', 'Implementation', 'Closure review', 'Closed']

export type ChangeTransitionKey =
  | 'submit'
  | 'submit-approval'
  | 'approve'
  | 'return-assessment'
  | 'reject'
  | 'submit-closure'
  | 'close'
  | 'return-implementation'
  | 'cancel'

export interface ChangeTransition {
  key: ChangeTransitionKey
  label: string
  to: ChangeStatus
  tone: 'default' | 'outline' | 'destructive'
  confirmTitle: string
  confirmDescription: string
  commentLabel?: string
  approval?: { role: string; decision: 'Approved' | 'Rejected' }
  blockedReason?: (change: ChangeRequest) => string | null
}

const SIGNATURE_NOTE = 'Part 11 e-signature capture (re-authentication and signature meaning) is planned and not yet enforced.'

export const pendingAssessments = (c: ChangeRequest) => c.impacts.filter((i) => !i.level)

const cancel: ChangeTransition = {
  key: 'cancel',
  label: 'Cancel change',
  to: 'Cancelled',
  tone: 'destructive',
  confirmTitle: 'Cancel this change request?',
  confirmDescription: 'The record will be locked as Cancelled. A justification is required and will be written to the audit trail.',
  commentLabel: 'Cancellation justification',
}

export const CHANGE_TRANSITIONS: Record<ChangeStatus, ChangeTransition[]> = {
  Draft: [
    {
      key: 'submit',
      label: 'Submit for impact assessment',
      to: 'Impact assessment',
      tone: 'default',
      confirmTitle: 'Submit for impact assessment?',
      confirmDescription: 'Each impacted function will be asked to record its assessment.',
    },
    cancel,
  ],
  'Impact assessment': [
    {
      key: 'submit-approval',
      label: 'Submit for approval',
      to: 'Approval',
      tone: 'default',
      confirmTitle: 'Submit to the change control board?',
      confirmDescription: 'Impact assessments and the implementation plan become read-only during approval.',
      blockedReason: (c) => {
        const pending = pendingAssessments(c).length
        if (pending > 0) return `${pending} impact assessment${pending === 1 ? ' is' : 's are'} still outstanding.`
        if (c.tasks.length === 0) return 'Add at least one implementation task before submitting for approval.'
        return null
      },
    },
    cancel,
  ],
  Approval: [
    {
      key: 'approve',
      label: 'Approve change',
      to: 'Implementation',
      tone: 'default',
      confirmTitle: 'Approve this change?',
      confirmDescription: `Task owners can start implementation. ${SIGNATURE_NOTE}`,
      commentLabel: 'Approval rationale',
      approval: { role: 'Change control board', decision: 'Approved' },
    },
    {
      key: 'return-assessment',
      label: 'Return for reassessment',
      to: 'Impact assessment',
      tone: 'outline',
      confirmTitle: 'Return for reassessment?',
      confirmDescription: 'Explain what needs to change. The owner can update the assessments and plan, then resubmit.',
      commentLabel: 'Reason for return',
      approval: { role: 'Change control board', decision: 'Rejected' },
    },
    {
      key: 'reject',
      label: 'Reject change',
      to: 'Rejected',
      tone: 'destructive',
      confirmTitle: 'Reject this change?',
      confirmDescription: `The change will not be implemented and the record will be locked. ${SIGNATURE_NOTE}`,
      commentLabel: 'Rejection rationale',
      approval: { role: 'Change control board', decision: 'Rejected' },
    },
  ],
  Implementation: [
    {
      key: 'submit-closure',
      label: 'Submit for closure',
      to: 'Closure review',
      tone: 'default',
      confirmTitle: 'Submit for closure review?',
      confirmDescription: 'All tasks are complete. Summarize the implementation and any verification performed.',
      commentLabel: 'Implementation summary',
      blockedReason: (c) => {
        const open = c.tasks.filter((t) => !t.completedOn).length
        return open > 0 ? `Complete all implementation tasks first (${open} still open).` : null
      },
    },
  ],
  'Closure review': [
    {
      key: 'close',
      label: 'Approve closure',
      to: 'Closed',
      tone: 'default',
      confirmTitle: 'Approve closure?',
      confirmDescription: `Confirm the change was implemented as approved and records are updated. ${SIGNATURE_NOTE}`,
      commentLabel: 'Closure rationale',
      approval: { role: 'QA approver · closure', decision: 'Approved' },
    },
    {
      key: 'return-implementation',
      label: 'Return to implementation',
      to: 'Implementation',
      tone: 'outline',
      confirmTitle: 'Return to implementation?',
      confirmDescription: 'Explain what is missing before the change can be closed.',
      commentLabel: 'Reason for return',
      approval: { role: 'QA approver · closure', decision: 'Rejected' },
    },
  ],
  Closed: [],
  Rejected: [],
  Cancelled: [],
}

export const isChangeOpen = (status: ChangeStatus) => status !== 'Closed' && status !== 'Rejected' && status !== 'Cancelled'

export const isChangePlanEditable = (status: ChangeStatus) => status === 'Draft' || status === 'Impact assessment'
