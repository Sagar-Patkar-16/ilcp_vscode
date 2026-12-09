import type { Capa, CapaStatus } from './types'

export const CAPA_STAGES: CapaStatus[] = ['Draft', 'Plan approval', 'Implementation', 'Effectiveness check', 'Closed']

export type CapaTransitionKey =
  | 'submit-plan'
  | 'approve-plan'
  | 'return-plan'
  | 'start-effectiveness'
  | 'confirm-effective'
  | 'not-effective'
  | 'cancel'

export interface CapaTransition {
  key: CapaTransitionKey
  label: string
  to: CapaStatus
  tone: 'default' | 'outline' | 'destructive'
  confirmTitle: string
  confirmDescription: string
  commentLabel?: string
  approval?: { role: string; decision: 'Approved' | 'Rejected' }
  /** Returns a reason when the transition is not yet allowed. */
  blockedReason?: (capa: Capa) => string | null
}

const SIGNATURE_NOTE = 'Part 11 e-signature capture (re-authentication and signature meaning) is planned and not yet enforced.'

const cancel: CapaTransition = {
  key: 'cancel',
  label: 'Cancel CAPA',
  to: 'Cancelled',
  tone: 'destructive',
  confirmTitle: 'Cancel this CAPA?',
  confirmDescription: 'The record will be locked as Cancelled. A justification is required and will be written to the audit trail.',
  commentLabel: 'Cancellation justification',
}

export const CAPA_TRANSITIONS: Record<CapaStatus, CapaTransition[]> = {
  Draft: [
    {
      key: 'submit-plan',
      label: 'Submit plan for approval',
      to: 'Plan approval',
      tone: 'default',
      confirmTitle: 'Submit action plan for QA approval?',
      confirmDescription: 'The action plan becomes read-only while QA reviews it.',
      blockedReason: (c) => (c.actions.length === 0 ? 'Add at least one action to the plan before submitting.' : null),
    },
    cancel,
  ],
  'Plan approval': [
    {
      key: 'approve-plan',
      label: 'Approve plan',
      to: 'Implementation',
      tone: 'default',
      confirmTitle: 'Approve the action plan?',
      confirmDescription: `Action owners can start implementation. ${SIGNATURE_NOTE}`,
      commentLabel: 'Approval rationale',
      approval: { role: 'QA approver · plan', decision: 'Approved' },
    },
    {
      key: 'return-plan',
      label: 'Return to draft',
      to: 'Draft',
      tone: 'outline',
      confirmTitle: 'Return the plan to draft?',
      confirmDescription: 'Explain what needs to change. The owner can then revise the actions and resubmit.',
      commentLabel: 'Reason for return',
      approval: { role: 'QA approver · plan', decision: 'Rejected' },
    },
    cancel,
  ],
  Implementation: [
    {
      key: 'start-effectiveness',
      label: 'Start effectiveness check',
      to: 'Effectiveness check',
      tone: 'default',
      confirmTitle: 'Move to effectiveness check?',
      confirmDescription: 'All actions are complete. Summarize what was implemented before verifying effectiveness.',
      commentLabel: 'Implementation summary',
      blockedReason: (c) => {
        const open = c.actions.filter((a) => !a.completedOn).length
        return open > 0 ? `Complete all actions first (${open} still open).` : null
      },
    },
  ],
  'Effectiveness check': [
    {
      key: 'confirm-effective',
      label: 'Confirm effective and close',
      to: 'Closed',
      tone: 'default',
      confirmTitle: 'Confirm effectiveness and close?',
      confirmDescription: `Record the evidence showing the effectiveness criteria were met. ${SIGNATURE_NOTE}`,
      commentLabel: 'Effectiveness evidence',
      approval: { role: 'QA approver · effectiveness', decision: 'Approved' },
    },
    {
      key: 'not-effective',
      label: 'Not effective',
      to: 'Implementation',
      tone: 'outline',
      confirmTitle: 'Mark as not effective?',
      confirmDescription: 'The CAPA returns to Implementation so additional actions can be completed.',
      commentLabel: 'Why the criteria were not met',
      approval: { role: 'QA approver · effectiveness', decision: 'Rejected' },
    },
  ],
  Closed: [],
  Cancelled: [],
}

export const isCapaOpen = (status: CapaStatus) => status !== 'Closed' && status !== 'Cancelled'
