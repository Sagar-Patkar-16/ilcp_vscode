'use client'

import { useId, useState } from 'react'
import { toast } from 'sonner'
import { CheckCircle2, Circle, MessageSquare, Signature, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import { DataTable, type DataTableColumn } from '@/components/ilcp/data-table'
import { ReviewDecisionBadge, SectionCard, SignatureBadge, SopDocumentPreview, staticNotice } from '@/components/ilcp/sop/sop-shared'
import { SopEsignDialog } from '@/components/ilcp/sop/sop-esign-dialog'
import { StatusBadge } from '@/components/ilcp/status-badge'
import { cn } from '@/lib/utils'
import { formatDate } from '@/lib/format'
import { isPendingApproval, type ReviewDecision, type Sop, type SopReview } from '@/lib/sop-data'

const reviewColumns: DataTableColumn<SopReview>[] = [
  { id: 'round', header: 'Round', cell: (r) => <span className="tabular-nums">{r.round}</span> },
  { id: 'reviewer', header: 'Reviewer', cell: (r) => <span className="flex flex-col"><span className="font-medium">{r.reviewer}</span><span className="text-xs text-muted-foreground">{r.role}</span></span> },
  { id: 'assigned', header: 'Assigned', cell: (r) => formatDate(r.assignedAt) },
  { id: 'completed', header: 'Completed', cell: (r) => (r.completedAt ? formatDate(r.completedAt) : '—') },
  { id: 'decision', header: 'Decision', cell: (r) => <ReviewDecisionBadge decision={r.decision} /> },
  { id: 'comment', header: 'Comment / rejection reason', className: 'min-w-64 whitespace-normal', cell: (r) => <span className="text-sm text-muted-foreground">{r.rejectionReason ?? r.comment ?? '—'}</span> },
]

const decisions: { value: Exclude<ReviewDecision, 'Pending'>; description: string }[] = [
  { value: 'Recommended', description: 'Content is correct. Send to the approver.' },
  { value: 'Changes requested', description: 'Minor changes needed. Author revises within this round.' },
  { value: 'Rejected', description: 'Return to Draft. A rejection reason is required.' },
]

export function SopReviewPanel({ sop }: { sop: Sop }) {
  const id = useId()
  const [decision, setDecision] = useState<ReviewDecision | ''>('')
  const [comment, setComment] = useState('')
  const [reason, setReason] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const canReview = sop.status === 'Under Review' && sop.reviews.some((r) => r.decision === 'Pending')
  const reasonMissing = decision === 'Rejected' && reason.trim().length < 10
  const commentSections = new Set(sop.comments.filter((c) => !c.resolved).map((c) => c.section))

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <SopDocumentPreview sop={sop} highlight={commentSections} />
        <SectionCard title="Reviewer comments" description={`${sop.comments.length} comment${sop.comments.length === 1 ? '' : 's'} · highlighted sections have open comments`}>
          {sop.comments.length === 0 ? (
            <p className="text-sm text-muted-foreground">No comments on this version yet.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {sop.comments.map((c) => (
                <li key={c.id} className="flex flex-col gap-1 rounded-lg border bg-background p-3 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-foreground">{c.author}</span>
                    <StatusBadge tone={c.resolved ? 'success' : 'warning'}>{c.resolved ? 'Resolved' : 'Open'}</StatusBadge>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {c.section} · {formatDate(c.at)}
                  </span>
                  <p className="text-pretty text-foreground">{c.text}</p>
                </li>
              ))}
            </ul>
          )}
          <Button variant="outline" size="sm" onClick={() => toast.success(staticNotice('Comment added'))}>
            <MessageSquare data-icon="inline-start" />
            Add comment
          </Button>
        </SectionCard>
      </div>

      <SectionCard
        title="Review decision"
        description={canReview ? `Recording a decision as ${sop.reviewer}.` : 'Decisions can be recorded while the SOP is Under Review with a pending review.'}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault()
            setSubmitted(true)
            if (!decision || reasonMissing) return
            toast.success(staticNotice(`Review recorded as ${decision}`))
          }}
          className="flex flex-col gap-4"
        >
          <fieldset disabled={!canReview} className="flex flex-col gap-2 disabled:opacity-60">
            <legend className="mb-2 text-sm font-medium text-foreground">Decision</legend>
            <div className="grid gap-2 md:grid-cols-3">
              {decisions.map((d) => (
                <label
                  key={d.value}
                  className={cn(
                    'flex cursor-pointer items-start gap-3 rounded-lg border bg-background p-3 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary/5 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/50',
                  )}
                >
                  <input type="radio" name={`${id}-decision`} value={d.value} checked={decision === d.value} onChange={() => setDecision(d.value)} className="mt-0.5 accent-primary" />
                  <span className="flex flex-col gap-0.5">
                    <span className="font-medium text-foreground">{d.value}</span>
                    <span className="text-xs text-muted-foreground">{d.description}</span>
                  </span>
                </label>
              ))}
            </div>
            {submitted && !decision && <FieldError>Select a decision.</FieldError>}
          </fieldset>
          <div className="grid gap-4 md:grid-cols-2">
            <Field>
              <FieldLabel htmlFor={`${id}-comment`}>Review comment</FieldLabel>
              <Textarea id={`${id}-comment`} rows={3} value={comment} onChange={(e) => setComment(e.target.value)} disabled={!canReview} />
            </Field>
            <Field data-invalid={(submitted && reasonMissing) || undefined} data-disabled={decision !== 'Rejected' || undefined}>
              <FieldLabel htmlFor={`${id}-reason`}>Rejection reason</FieldLabel>
              <Textarea id={`${id}-reason`} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} disabled={decision !== 'Rejected'} aria-invalid={submitted && reasonMissing} />
              <FieldDescription>Required when rejecting. Minimum 10 characters.</FieldDescription>
              {submitted && reasonMissing && <FieldError>Enter a rejection reason.</FieldError>}
            </Field>
          </div>
          <div className="flex justify-end">
            <Button type="submit" disabled={!canReview}>
              Submit review
            </Button>
          </div>
        </form>
      </SectionCard>

      <SectionCard title="Review history" description="All review rounds for this SOP.">
        {sop.reviews.length === 0 ? (
          <p className="text-sm text-muted-foreground">Not yet submitted for review.</p>
        ) : (
          <DataTable caption={`Review history for ${sop.number}`} columns={reviewColumns} rows={sop.reviews} getRowId={(r) => r.id} />
        )}
      </SectionCard>
    </div>
  )
}

export function SopApprovalPanel({ sop }: { sop: Sop }) {
  const [signing, setSigning] = useState(false)
  const { approval } = sop
  const ready = isPendingApproval(sop)
  const checks = [
    { label: 'All reviewers recommended approval', done: sop.reviews.length > 0 && sop.reviews.every((r) => r.decision === 'Recommended') },
    { label: 'No open reviewer comments', done: sop.comments.every((c) => c.resolved) },
    { label: 'Attachment uploaded', done: Boolean(sop.attachment.name) },
    { label: 'Effective and review dates set', done: Boolean(sop.effectiveDate && sop.reviewDate) },
    { label: 'Electronic signature applied', done: approval.signature === 'Signed' },
  ]

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex flex-col gap-6">
        <SectionCard
          title="Approval"
          description={ready ? 'Ready for approval. Signing moves the SOP to Approved.' : 'Shows the approval state for this SOP.'}
          action={
            ready && (
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => toast.success(staticNotice('Approval rejected'))}>
                  Reject
                </Button>
                <Button size="sm" onClick={() => setSigning(true)}>
                  <Signature data-icon="inline-start" />
                  Approve and sign
                </Button>
              </div>
            )
          }
        >
          <dl className="grid gap-4 sm:grid-cols-2">
            <Detail label="Approval status">
              <StatusBadge tone={approval.status === 'Approved' ? 'success' : approval.status === 'Rejected' ? 'danger' : approval.status === 'Pending' ? 'warning' : 'neutral'}>{approval.status}</StatusBadge>
            </Detail>
            <Detail label="Signature status">
              <SignatureBadge status={approval.signature} />
            </Detail>
            <Detail label="Approver">
              <span className="font-medium">{approval.approver}</span>
              <span className="text-xs text-muted-foreground">{approval.role}</span>
            </Detail>
            <Detail label="Signed on">{approval.signedAt ? formatDate(approval.signedAt) : '—'}</Detail>
            <Detail label="Meaning of signature" className="sm:col-span-2">
              {approval.meaning ?? '—'}
            </Detail>
            <Detail label="Approval comments" className="sm:col-span-2">
              <span className="text-pretty">{approval.comment ?? 'No comments yet.'}</span>
            </Detail>
          </dl>
        </SectionCard>
        <SopDocumentPreview sop={sop} />
      </div>

      <SectionCard title="Final approval summary" description={`${checks.filter((c) => c.done).length} of ${checks.length} conditions met`} className="h-fit">
        <ul className="flex flex-col gap-2.5">
          {checks.map((c) => (
            <li key={c.label} className="flex items-start gap-2 text-sm">
              {c.done ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden /> : approval.status === 'Rejected' ? <XCircle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden /> : <Circle className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />}
              <span className={c.done ? 'text-foreground' : 'text-muted-foreground'}>
                {c.label}
                <span className="sr-only">{c.done ? ' (met)' : ' (not met)'}</span>
              </span>
            </li>
          ))}
        </ul>
        <dl className="flex flex-col gap-2 border-t pt-3 text-sm">
          <Row label="Version">{sop.version}</Row>
          <Row label="Reviewer">{sop.reviewer}</Row>
          <Row label="Effective date">{sop.effectiveDate ? formatDate(sop.effectiveDate) : 'Not set'}</Row>
        </dl>
        {!ready && approval.signature !== 'Signed' && (
          <Button variant="outline" size="sm" onClick={() => setSigning(true)}>
            Preview e-signature dialog
          </Button>
        )}
      </SectionCard>

      <SopEsignDialog
        sop={sop}
        open={signing}
        onOpenChange={setSigning}
        signer={approval.approver}
        action="You are approving"
        onSigned={() => toast.success(staticNotice(`${sop.number} approved and signed`))}
      />
    </div>
  )
}

export function Detail({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="flex flex-col items-start gap-0.5 text-sm text-foreground">{children}</dd>
    </div>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium text-foreground">{children}</dd>
    </div>
  )
}
