import type { DeviationStatus } from './types'

export const DEVIATION_STAGES: DeviationStatus[] = [
  'Draft',
  'Submitted',
  'Under investigation',
  'QA review',
  'Closed',
]

export type TransitionKey = 'submit' | 'return-to-initiator' | 'start-investigation' | 'send-to-qa' | 'approve' | 'reject' | 'cancel'

export interface Transition {
  key: TransitionKey
  label: string
  to: DeviationStatus
  tone: 'default' | 'outline' | 'destructive'
  confirmTitle: string
  confirmDescription: string
  commentLabel?: string
}

const cancel: Transition = {
  key: 'cancel',
  label: 'Cancel deviation',
  to: 'Cancelled',
  tone: 'destructive',
  confirmTitle: 'Cancel this deviation?',
  confirmDescription: 'The record will be locked as Cancelled. A justification is required and will be written to the audit trail.',
  commentLabel: 'Cancellation justification',
}

export const TRANSITIONS: Record<DeviationStatus, Transition[]> = {
  Draft: [
    {
      key: 'submit',
      label: 'Submit deviation',
      to: 'Submitted',
      tone: 'default',
      confirmTitle: 'Submit deviation for triage?',
      confirmDescription: 'The record owner will be notified and the event details become read-only.',
    },
    cancel,
  ],
  Submitted: [
    {
      key: 'start-investigation',
      label: 'Start investigation',
      to: 'Under investigation',
      tone: 'default',
      confirmTitle: 'Start the investigation?',
      confirmDescription: 'The deviation moves to Under investigation and the due date clock continues.',
    },
    {
      key: 'return-to-initiator',
      label: 'Return to initiator',
      to: 'Draft',
      tone: 'outline',
      confirmTitle: 'Return deviation to initiator?',
      confirmDescription: 'The initiator must correct the deviation and resubmit it for review.',
      commentLabel: 'Reason for return',
    },
    cancel,
  ],
  'Under investigation': [
    {
      key: 'send-to-qa',
      label: 'Send to QA review',
      to: 'QA review',
      tone: 'default',
      confirmTitle: 'Send investigation to QA review?',
      confirmDescription: 'Summarize the root cause and conclusions. QA will review before closure.',
      commentLabel: 'Investigation summary',
    },
  ],
  'QA review': [
    {
      key: 'approve',
      label: 'Approve and close',
      to: 'Closed',
      tone: 'default',
      confirmTitle: 'Approve and close deviation?',
      confirmDescription:
        'Your approval is recorded in the approval history. Note: Part 11 e-signature capture (re-authentication and signature meaning) is planned and not yet enforced.',
      commentLabel: 'Approval rationale',
    },
    {
      key: 'reject',
      label: 'Return to investigation',
      to: 'Under investigation',
      tone: 'outline',
      confirmTitle: 'Return to investigation?',
      confirmDescription: 'Explain what is missing. The owner will be asked to revise the investigation.',
      commentLabel: 'Reason for return',
    },
  ],
  Closed: [],
  Cancelled: [],
}
