import { daysUntil } from './format'
import type { ControlledDocument, DocumentStatus, DocumentType } from './types'

export const DOCUMENT_STAGES: DocumentStatus[] = ['Draft', 'In review', 'Approval', 'Approved', 'Effective']
export const DOCUMENT_STATUSES: DocumentStatus[] = [...DOCUMENT_STAGES, 'Obsolete', 'Cancelled']

export const DOCUMENT_TYPES: DocumentType[] = ['SOP', 'Work instruction', 'Policy', 'Form', 'Specification', 'Analytical method']

export const DOCUMENT_PREFIX: Record<DocumentType, string> = {
  SOP: 'SOP',
  'Work instruction': 'WI',
  Policy: 'POL',
  Form: 'FRM',
  Specification: 'SPEC',
  'Analytical method': 'AM',
}

export const REVIEW_INTERVALS = [12, 24, 36]

/** Training window between approval and the effective date when read-and-understood training is required. */
export const TRAINING_WINDOW_DAYS = 14

export const DEFAULT_REVIEWERS = [
  { reviewer: 'Priya Raman', role: 'QA reviewer' },
  { reviewer: 'Marcus Lee', role: 'Subject matter expert' },
]

export const documentHref = (id: string) => `/documents/${id}`

export const isDocumentId = (id: string) => Object.values(DOCUMENT_PREFIX).some((p) => new RegExp(`^${p}-\\d{4}$`).test(id))

export const formatRevision = (revision: number) => `Rev ${String(revision).padStart(2, '0')}`

export type DocumentTransitionKey = 'submit-review' | 'discard' | 'send-to-approval' | 'return-to-draft' | 'approve' | 'reject' | 'release' | 'start-revision' | 'obsolete'

export interface DocumentTransition {
  key: DocumentTransitionKey
  label: string
  to: DocumentStatus
  tone: 'default' | 'outline' | 'destructive'
  confirmTitle: string
  confirmDescription: string
  commentLabel?: string
  approval?: { role: string; decision: 'Approved' | 'Rejected' }
  blockedReason?: (d: ControlledDocument) => string | null
}

const SIGNATURE_NOTE = 'Part 11 e-signature capture (re-authentication and signature meaning) is planned and not yet enforced.'

function reviewGate(d: ControlledDocument) {
  if (d.reviews.some((r) => !r.decision)) return 'All reviewers must record a decision before the document can go to approval.'
  if (d.reviews.some((r) => r.decision === 'Changes requested')) return 'A reviewer requested changes. Return the document to draft to address the comments.'
  return null
}

export function documentTransitions(d: ControlledDocument): DocumentTransition[] {
  const revising = d.effectiveRevision !== undefined
  switch (d.status) {
    case 'Draft':
      return [
        {
          key: 'submit-review',
          label: 'Submit for review',
          to: 'In review',
          tone: 'default',
          confirmTitle: 'Submit for review?',
          confirmDescription: `The draft is locked for editing and sent to ${d.reviews.length} reviewer${d.reviews.length === 1 ? '' : 's'}.`,
          blockedReason: (doc) => (doc.reviews.length === 0 ? 'Assign at least one reviewer before submitting.' : !doc.changeSummary.trim() ? 'Describe the change in this revision before submitting.' : null),
        },
        revising
          ? {
              key: 'discard',
              label: 'Discard draft revision',
              to: 'Effective',
              tone: 'destructive',
              confirmTitle: `Discard ${formatRevision(d.revision)}?`,
              confirmDescription: `The draft revision is withdrawn and ${formatRevision(d.effectiveRevision!)} stays effective. The withdrawal is written to the audit trail.`,
              commentLabel: 'Reason for discarding',
            }
          : {
              key: 'discard',
              label: 'Cancel document',
              to: 'Cancelled',
              tone: 'destructive',
              confirmTitle: 'Cancel this document?',
              confirmDescription: 'The document number is retired and the record is locked as Cancelled.',
              commentLabel: 'Cancellation justification',
            },
      ]
    case 'In review':
      return [
        {
          key: 'send-to-approval',
          label: 'Send to approval',
          to: 'Approval',
          tone: 'default',
          confirmTitle: 'Send to final approval?',
          confirmDescription: 'Review is complete. The document owner’s approver will sign off the revision.',
          blockedReason: reviewGate,
        },
        {
          key: 'return-to-draft',
          label: 'Return to draft',
          to: 'Draft',
          tone: 'outline',
          confirmTitle: 'Return to draft?',
          confirmDescription: 'The author revises the document. Reviewer decisions are cleared and the review restarts on resubmission.',
          commentLabel: 'What needs to change',
        },
      ]
    case 'Approval':
      return [
        {
          key: 'approve',
          label: 'Approve revision',
          to: 'Approved',
          tone: 'default',
          confirmTitle: `Approve ${formatRevision(d.revision)}?`,
          confirmDescription: `${d.trainingRequired ? `A ${TRAINING_WINDOW_DAYS}-day training window starts before the revision can become effective. ` : ''}${SIGNATURE_NOTE}`,
          commentLabel: 'Approval rationale',
          approval: { role: 'Document approver', decision: 'Approved' },
        },
        {
          key: 'reject',
          label: 'Reject',
          to: 'Draft',
          tone: 'outline',
          confirmTitle: 'Reject this revision?',
          confirmDescription: 'The document returns to the author as a draft.',
          commentLabel: 'Reason for rejection',
          approval: { role: 'Document approver', decision: 'Rejected' },
        },
      ]
    case 'Approved':
      return [
        {
          key: 'release',
          label: 'Make effective',
          to: 'Effective',
          tone: 'default',
          confirmTitle: `Make ${formatRevision(d.revision)} effective?`,
          confirmDescription: revising
            ? `${formatRevision(d.revision)} becomes the controlled version and ${formatRevision(d.effectiveRevision!)} is superseded.`
            : 'The document becomes the controlled version in use.',
          blockedReason: (doc) =>
            doc.plannedEffectiveOn && daysUntil(doc.plannedEffectiveOn) > 0
              ? `Training window is open. The revision can be made effective from the planned effective date.`
              : null,
        },
      ]
    case 'Effective':
      return [
        {
          key: 'start-revision',
          label: 'Start revision',
          to: 'Draft',
          tone: 'default',
          confirmTitle: `Start ${formatRevision(d.revision + 1)}?`,
          confirmDescription: `A new draft revision is created. ${formatRevision(d.revision)} remains effective until the new revision is released.`,
          commentLabel: 'Reason for revision',
        },
        {
          key: 'obsolete',
          label: 'Make obsolete',
          to: 'Obsolete',
          tone: 'destructive',
          confirmTitle: 'Make this document obsolete?',
          confirmDescription: 'The document is withdrawn from use and can no longer be revised. Controlled copies must be retrieved.',
          commentLabel: 'Reason for withdrawal',
          approval: { role: 'Document approver · withdrawal', decision: 'Approved' },
        },
      ]
    default:
      return []
  }
}

export const isDocumentLocked = (status: DocumentStatus) => status === 'Obsolete' || status === 'Cancelled'

export const isDocumentEditable = (status: DocumentStatus) => status === 'Draft'

export const canRecordReview = (d: ControlledDocument) => d.status === 'In review'

export const isDocumentReviewDue = (d: ControlledDocument) => d.effectiveRevision !== undefined && Boolean(d.nextReviewOn) && daysUntil(d.nextReviewOn!) <= 30

export const isDocumentReviewOverdue = (d: ControlledDocument) => d.effectiveRevision !== undefined && Boolean(d.nextReviewOn) && daysUntil(d.nextReviewOn!) < 0
