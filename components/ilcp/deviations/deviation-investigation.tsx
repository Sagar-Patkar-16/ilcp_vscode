'use client'

import { useState, type ReactNode } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { ArrowRightLeft, CheckCircle2, CircleAlert, Plus, Send, Trash2, Undo2, UserCheck } from 'lucide-react'
import { ESIGN, reviewersFor } from '@/lib/esign-catalog'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { DEPARTMENTS } from '@/lib/admin-data'
import { PEOPLE } from '@/lib/demo-data'
import type { Deviation } from '@/lib/types'
import {
  IMPACT_AREAS,
  RCA_METHODS,
  SIX_M,
  getInvestigation,
  logFlow,
  newId,
  updateInvestigation,
  useQmsFlow,
  type AssignmentEvent,
  type DeviationReviewEvent,
  type Investigation,
} from '@/lib/qms-flow'
import { useWorkspace } from '../workspace-store'
import { SimpleSelect } from '../simple-select'
import { StatusBadge } from '../status-badge'
import { EsignModal, useSigner, type EsignRequest } from '../qms/esign-modal'
import { AssignmentHistory, AttachmentPicker, ReadValue, Section } from '../qms/qms-ui'

const ASSIGNEES = Array.from(new Set(['Rachel Chen', 'Sarah Miller', ...PEOPLE]))

function missingItems(inv: Investigation): string[] {
  const m: string[] = []
  const d = inv.description
  if (!d.summary.trim()) m.push('Investigation summary')
  if (!d.what.trim() || !d.when.trim() || !d.where.trim() || !d.how.trim()) m.push('What, when, where and how of the event')
  if (inv.rca.methods.length === 0) m.push('At least one root cause analysis method')
  if (!inv.rca.rootCause.trim()) m.push('Root cause conclusion')
  const unanswered = IMPACT_AREAS.filter((a) => !inv.impact[a].identified)
  if (unanswered.length) m.push(`Impact decision for: ${unanswered.join(', ')}`)
  const noDetail = IMPACT_AREAS.filter((a) => inv.impact[a].identified === 'Yes' && !inv.impact[a].details.trim())
  if (noDetail.length) m.push(`Impact details for: ${noDetail.join(', ')}`)
  if (!inv.impactConclusion.trim()) m.push('Overall impact conclusion')
  if (!inv.capaRequired) m.push('CAPA required decision')
  if (inv.capaRequired === 'No' && !inv.noCapaJustification.trim()) m.push('Justification for not raising a CAPA')
  return m
}

function YesNo({ value, onChange, disabled, label }: { value: '' | 'Yes' | 'No'; onChange: (v: 'Yes' | 'No') => void; disabled?: boolean; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-md border bg-background p-0.5">
      {(['Yes', 'No'] as const).map((o) => (
        <button
          key={o}
          type="button"
          role="radio"
          aria-checked={value === o}
          disabled={disabled}
          onClick={() => onChange(o)}
          className={cn(
            'rounded px-3 py-1 text-sm font-medium transition-colors disabled:cursor-not-allowed',
            value === o ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted disabled:hover:bg-transparent',
          )}
        >
          {o}
        </button>
      ))}
    </div>
  )
}

function ReviewHistory({ events }: { events: DeviationReviewEvent[] }) {
  if (!events.length) return null
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-medium">Review history</h3>
      <ol className="flex flex-col gap-2">
        {[...events].reverse().map((e) => (
          <li key={e.id} className="flex flex-col gap-0.5 rounded-md border px-3 py-2 text-sm">
            <span className="font-medium">
              {e.action}
              {e.to ? ` · to ${e.to}` : ''}
            </span>
            <span className="text-muted-foreground">
              {e.by} ({e.role}) · {new Date(e.at).toLocaleString()}
            </span>
            <span className="text-pretty">Reason: {e.reason}</span>
            {e.comment && <span className="text-pretty text-muted-foreground">Comment: {e.comment}</span>}
          </li>
        ))}
      </ol>
    </div>
  )
}

function Done({ ok }: { ok: boolean }) {
  return <StatusBadge tone={ok ? 'success' : 'neutral'}>{ok ? 'Complete' : 'Incomplete'}</StatusBadge>
}

function TextField({ id, label, value, onChange, disabled, rows = 2, placeholder }: { id: string; label: string; value: string; onChange: (v: string) => void; disabled?: boolean; rows?: number; placeholder?: string }) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Textarea id={id} rows={rows} value={value} disabled={disabled} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </Field>
  )
}

export function DeviationInvestigation({ deviation }: { deviation: Deviation }) {
  const flow = useQmsFlow()
  const { transitionDeviation } = useWorkspace()
  const signer = useSigner()
  const [esign, setEsign] = useState<EsignRequest | null>(null)
  const id = deviation.id
  const inv = getInvestigation(flow, id)
  const a = inv.assignment
  const isQa = signer.role === 'QA Manager' || signer.role === 'Super Admin'
  const isAssignee = a?.assignee === signer.name
  const canEdit = deviation.status === 'Under investigation' && a?.status === 'Accepted' && isAssignee
  const up = (fn: (i: Investigation) => Investigation) => updateInvestigation(id, fn)
  const missing = missingItems(inv)

  const [form, setForm] = useState({ assignee: '', department: '', targetDate: '', comments: '' })
  const [transfer, setTransfer] = useState({ open: false, to: '', reason: '' })

  if (deviation.status === 'Cancelled') return null

  const review = inv.review
  const initiator = review?.initiator ?? deviation.reportedBy
  const isAdmin = signer.role === 'Super Admin'
  const isInitiator = signer.name === initiator || isAdmin
  const isReviewer = Boolean(review && (signer.name === review.reviewer || isAdmin))
  const pendingReview = deviation.status === 'Submitted' && review?.status === 'Pending review'
  const reviewEvent = (action: DeviationReviewEvent['action'], sig: { id: string; at: string; reason: string }, comment: string, to?: string): DeviationReviewEvent => ({
    id: newId('RV'),
    at: sig.at,
    by: signer.name,
    role: signer.role,
    action,
    to,
    reason: sig.reason,
    comment: comment || undefined,
    signatureId: sig.id,
  })

  const submitDeviation = () => {
    const returned = review?.status === 'Returned to initiator'
    setEsign({
      ...(returned ? ESIGN.deviation.resubmit : ESIGN.deviation.submit),
      recordId: id,
      selectPerson: { label: 'Select reviewer', options: reviewersFor(signer.name), initial: review?.reviewer },
      commentLabel: returned ? 'Response to return comments' : 'Comments',
      confirmLabel: returned ? 'Sign and resubmit' : 'Sign and raise deviation',
      onSigned: (sig, comment, reviewer) => {
        transitionDeviation(id, 'submit', comment)
        up((i) => ({
          ...i,
          review: {
            initiator: i.review?.initiator ?? signer.name,
            reviewer,
            status: 'Pending review',
            history: [...(i.review?.history ?? []), reviewEvent(returned ? 'Resubmitted for review' : 'Submitted for review', sig, comment, reviewer)],
          },
        }))
        logFlow({ recordId: id, user: signer.name, role: signer.role, action: returned ? 'Deviation resubmitted for review' : 'Deviation raised and sent for review', detail: `Reviewer: ${reviewer} · ${sig.reason}${comment ? ` · ${comment}` : ''}`, fromStatus: 'Draft', toStatus: 'Submitted', signatureId: sig.id })
        toast.success(`Sent to ${reviewer} for review`)
      },
    })
  }

  const reviewDecide = (complete: boolean) =>
    setEsign({
      ...(complete ? ESIGN.deviation.reviewComplete : ESIGN.deviation.reviewReturn),
      recordId: id,
      destructive: !complete,
      commentLabel: complete ? 'Review comments' : 'Reason for return',
      commentRequired: !complete,
      confirmLabel: complete ? 'Sign and forward to QA' : 'Sign and return',
      onSigned: (sig, comment) => {
        up((i) => ({
          ...i,
          review: i.review && {
            ...i.review,
            status: complete ? 'Reviewed' : 'Returned to initiator',
            returnedBy: complete ? undefined : `${signer.name} (Reviewer)`,
            returnReason: complete ? undefined : comment,
            history: [...i.review.history, reviewEvent(complete ? 'Review completed' : 'Returned by reviewer', sig, comment, complete ? 'QA Manager' : i.review.initiator)],
          },
        }))
        if (!complete) transitionDeviation(id, 'return-to-initiator', comment)
        logFlow({ recordId: id, user: signer.name, role: signer.role, action: complete ? 'Deviation review completed' : 'Deviation returned to initiator by reviewer', detail: `${sig.reason}${comment ? ` · ${comment}` : ''}`, fromStatus: 'Submitted', toStatus: complete ? 'Submitted' : 'Draft', signatureId: sig.id })
        toast.success(complete ? 'Review complete. Sent to the QA Manager.' : `Returned to ${initiator}`)
      },
    })

  const qaReturn = () =>
    setEsign({
      ...ESIGN.deviation.qaReturn,
      recordId: id,
      destructive: true,
      commentLabel: 'Reason for return',
      commentRequired: true,
      confirmLabel: 'Sign and send back',
      onSigned: (sig, comment) => {
        up((i) => ({
          ...i,
          review: {
            initiator: i.review?.initiator ?? initiator,
            reviewer: i.review?.reviewer ?? '',
            status: 'Returned to initiator',
            returnedBy: `${signer.name} (QA Manager)`,
            returnReason: comment,
            history: [...(i.review?.history ?? []), reviewEvent('Returned by QA', sig, comment, i.review?.initiator ?? initiator)],
          },
        }))
        transitionDeviation(id, 'return-to-initiator', comment)
        logFlow({ recordId: id, user: signer.name, role: signer.role, action: 'Deviation returned to initiator by QA', detail: `${sig.reason} · ${comment}`, fromStatus: 'Submitted', toStatus: 'Draft', signatureId: sig.id })
        toast.success(`Sent back to ${initiator}`)
      },
    })

  const assign = () => {
    if (!form.assignee || !form.department || !form.targetDate) {
      toast.error('Select an investigator, department and target date.')
      return
    }
    setEsign({
      ...ESIGN.deviation.qaAssign,
      recordId: id,
      activity: `Assign deviation investigation to ${form.assignee}`,
      confirmLabel: 'Sign and assign',
      onSigned: (sig, comment) => {
        const ev: AssignmentEvent = { id: newId('AS'), at: sig.at, by: signer.name, action: 'Assigned', to: form.assignee, reason: [form.comments, comment].filter(Boolean).join(' · ') || undefined, signatureId: sig.id }
        up((i) => ({ ...i, assignment: { ...form, status: 'Assigned', history: [ev] } }))
        transitionDeviation(id, 'start-investigation', `Assigned to ${form.assignee}`)
        logFlow({ recordId: id, user: signer.name, role: signer.role, action: 'Investigation assigned', detail: `${form.assignee} · ${form.department} · target ${form.targetDate}`, fromStatus: 'Submitted', toStatus: 'Under investigation', signatureId: sig.id })
        toast.success(`Assigned to ${form.assignee}`, { description: 'The investigator must accept before starting.' })
      },
    })
  }

  const accept = () =>
    setEsign({
      ...ESIGN.deviation.acceptAssignment,
      recordId: id,
      confirmLabel: 'Sign and accept',
      onSigned: (sig, comment) => {
        up((i) => ({ ...i, assignment: i.assignment && { ...i.assignment, status: 'Accepted', history: [...i.assignment.history, { id: newId('AS'), at: sig.at, by: signer.name, action: 'Accepted', to: signer.name, reason: comment || undefined, signatureId: sig.id }] } }))
        logFlow({ recordId: id, user: signer.name, role: signer.role, action: 'Assignment accepted', detail: comment || undefined, signatureId: sig.id })
        toast.success('Assignment accepted', { description: 'You can now record the investigation.' })
      },
    })

  const doTransfer = () => {
    if (!transfer.to || !transfer.reason.trim()) {
      toast.error('Select who to transfer to and give a reason.')
      return
    }
    setEsign({
      ...ESIGN.deviation.transfer,
      recordId: id,
      activity: `Transfer investigation to ${transfer.to}`,
      confirmLabel: 'Sign and transfer',
      onSigned: (sig) => {
        const from = a?.assignee
        up((i) => ({ ...i, assignment: i.assignment && { ...i.assignment, assignee: transfer.to, status: 'Assigned', history: [...i.assignment.history, { id: newId('AS'), at: sig.at, by: signer.name, action: 'Transferred', from, to: transfer.to, reason: transfer.reason, signatureId: sig.id }] } }))
        logFlow({ recordId: id, user: signer.name, role: signer.role, action: 'Assignment transferred', detail: `${from} to ${transfer.to}: ${transfer.reason}`, signatureId: sig.id })
        setTransfer({ open: false, to: '', reason: '' })
        toast.success(`Transferred to ${transfer.to}`)
      },
    })
  }

  const saveDraft = () => {
    logFlow({ recordId: id, user: signer.name, role: signer.role, action: 'Investigation draft saved' })
    toast.success('Investigation draft saved')
  }

  const submitToQa = () => {
    if (missing.length) {
      toast.error('The investigation is incomplete', { description: `${missing.length} item(s) still need input. See the checklist below.` })
      return
    }
    setEsign({
      ...ESIGN.deviation.submitInvestigation,
      recordId: id,
      confirmLabel: 'Sign and submit',
      onSigned: (sig, comment) => {
        transitionDeviation(id, 'send-to-qa', `Root cause: ${inv.rca.rootCause}`)
        logFlow({ recordId: id, user: signer.name, role: signer.role, action: 'Investigation submitted to QA', detail: `CAPA required: ${inv.capaRequired}${comment ? ` · ${comment}` : ''}`, fromStatus: 'Under investigation', toStatus: 'QA review', signatureId: sig.id })
        toast.success('Sent to QA review')
      },
    })
  }

  const qaDecide = (approve: boolean) =>
    setEsign({
      ...(approve ? ESIGN.deviation.qaApprove : ESIGN.deviation.qaReject),
      recordId: id,
      destructive: !approve,
      commentLabel: approve ? 'Approval comment' : 'What must be corrected',
      commentRequired: !approve,
      confirmLabel: approve ? 'Sign and approve' : 'Sign and return',
      onSigned: (sig, comment) => {
        transitionDeviation(id, approve ? 'approve' : 'reject', comment)
        logFlow({ recordId: id, user: signer.name, role: signer.role, action: approve ? 'Investigation approved' : 'Investigation returned', detail: comment || undefined, fromStatus: 'QA review', toStatus: approve ? 'Closed' : 'Under investigation', signatureId: sig.id })
        toast.success(approve ? `${id} approved and closed` : 'Returned to the investigator')
      },
    })

  const showSections = Boolean(a)
  const dis = !canEdit

  return (
    <div className="mb-6 flex flex-col gap-6">
      {deviation.status === 'Draft' && (
        <Card className={review?.status === 'Returned to initiator' ? 'border-warning/50' : undefined}>
          <CardHeader>
            <CardTitle>{review?.status === 'Returned to initiator' ? 'Returned to initiator' : 'Draft deviation'}</CardTitle>
            <CardDescription>
              {review?.status === 'Returned to initiator'
                ? `Correct the deviation and resubmit it for review. Only ${initiator} (the initiator) can resubmit.`
                : 'This record has not been raised. Raising it needs your electronic signature and the reviewer you select.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {review?.status === 'Returned to initiator' && review.returnReason && (
              <div role="status" className="flex gap-3 rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm">
                <CircleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
                <div className="flex flex-col gap-0.5">
                  <span className="font-medium">Returned by {review.returnedBy}</span>
                  <span className="text-pretty">{review.returnReason}</span>
                </div>
              </div>
            )}
            <div>
              <Button onClick={submitDeviation} disabled={!signer.canSign || (review?.status === 'Returned to initiator' && !isInitiator)}>
                <Send aria-hidden />
                {review?.status === 'Returned to initiator' ? 'Resubmit for review' : 'Submit for review'}
              </Button>
            </div>
            {review && <ReviewHistory events={review.history} />}
          </CardContent>
        </Card>
      )}

      {pendingReview && review && (
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
            <div className="flex flex-col gap-1.5">
              <CardTitle>Deviation review</CardTitle>
              <CardDescription>
                {isReviewer ? 'Review the deviation details. Complete the review to forward it to the QA Manager, or return it to the initiator with a reason.' : `Waiting for ${review.reviewer} to review. Switch role to act as the reviewer.`}
              </CardDescription>
            </div>
            <StatusBadge tone="warning">Pending review</StatusBadge>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <dl className="grid gap-4 sm:grid-cols-3">
              <ReadValue label="Initiator" value={review.initiator} />
              <ReadValue label="Reviewer" value={review.reviewer} />
              <ReadValue label="Next step" value="QA Manager assigns investigation" />
            </dl>
            {isReviewer && (
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => reviewDecide(true)}>
                  <CheckCircle2 aria-hidden />
                  Complete review
                </Button>
                <Button variant="outline" onClick={() => reviewDecide(false)}>
                  <Undo2 aria-hidden />
                  Return to initiator
                </Button>
              </div>
            )}
            <ReviewHistory events={review.history} />
          </CardContent>
        </Card>
      )}

      {deviation.status === 'Submitted' && !pendingReview && (
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
            <div className="flex flex-col gap-1.5">
              <CardTitle>Assign investigation</CardTitle>
              <CardDescription>
                {isQa ? 'Review complete. Assign an investigator, or send the deviation back to the initiator with a reason. Every decision is e-signed.' : 'Review complete. Waiting for the QA Manager to assign an investigator.'}
              </CardDescription>
            </div>
            {review && <StatusBadge tone="success">Reviewed by {review.reviewer}</StatusBadge>}
          </CardHeader>
          {review && !isQa && (
            <CardContent>
              <ReviewHistory events={review.history} />
            </CardContent>
          )}
          {isQa && (
            <CardContent className="flex flex-col gap-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <Field>
                  <FieldLabel htmlFor="as-assignee">Investigator</FieldLabel>
                  <SimpleSelect id="as-assignee" value={form.assignee} onChange={(v) => setForm({ ...form, assignee: v })} options={ASSIGNEES} placeholder="Select person" />
                </Field>
                <Field>
                  <FieldLabel htmlFor="as-dept">Department</FieldLabel>
                  <SimpleSelect id="as-dept" value={form.department} onChange={(v) => setForm({ ...form, department: v })} options={[...DEPARTMENTS]} placeholder="Select department" />
                </Field>
                <Field>
                  <FieldLabel htmlFor="as-date">Target completion</FieldLabel>
                  <Input id="as-date" type="date" value={form.targetDate} onChange={(e) => setForm({ ...form, targetDate: e.target.value })} />
                </Field>
              </div>
              <TextField id="as-comments" label="Instructions (optional)" value={form.comments} onChange={(v) => setForm({ ...form, comments: v })} />
              <div className="flex flex-wrap gap-2">
                <Button onClick={assign}>
                  <UserCheck aria-hidden />
                  Assign investigation
                </Button>
                <Button variant="outline" onClick={qaReturn}>
                  <Undo2 aria-hidden />
                  Send back to initiator
                </Button>
              </div>
              {review && <ReviewHistory events={review.history} />}
            </CardContent>
          )}
        </Card>
      )}

      {a && (
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
            <div className="flex flex-col gap-1.5">
              <CardTitle>Investigation assignment</CardTitle>
              <CardDescription>Who owns this investigation, and its acceptance status.</CardDescription>
            </div>
            <StatusBadge tone={a.status === 'Accepted' ? 'success' : 'warning'}>{a.status === 'Accepted' ? 'Accepted' : 'Awaiting acceptance'}</StatusBadge>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <dl className="grid gap-4 sm:grid-cols-4">
              <ReadValue label="Investigator" value={a.assignee} />
              <ReadValue label="Department" value={a.department} />
              <ReadValue label="Target date" value={a.targetDate} />
              <ReadValue label="Instructions" value={a.comments || '—'} />
            </dl>
            {deviation.status === 'Under investigation' && a.status === 'Assigned' && (isAssignee || isQa) && (
              <div className="flex flex-col gap-3 rounded-lg border bg-muted/40 p-4">
                {isAssignee ? (
                  <p className="text-sm">This investigation is assigned to you. Accept it to begin, or transfer it to someone else.</p>
                ) : (
                  <p className="text-sm text-muted-foreground">Waiting for {a.assignee} to accept. QA can reassign it below.</p>
                )}
                <div className="flex flex-wrap gap-2">
                  {isAssignee && (
                    <Button onClick={accept}>
                      <CheckCircle2 aria-hidden />
                      Accept assignment
                    </Button>
                  )}
                  <Button variant="outline" onClick={() => setTransfer({ ...transfer, open: !transfer.open })} aria-expanded={transfer.open}>
                    <ArrowRightLeft aria-hidden />
                    Transfer
                  </Button>
                </div>
                {transfer.open && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor="tr-to">Transfer to</FieldLabel>
                      <SimpleSelect id="tr-to" value={transfer.to} onChange={(v) => setTransfer({ ...transfer, to: v })} options={ASSIGNEES.filter((p) => p !== a.assignee)} placeholder="Select person" />
                    </Field>
                    <TextField id="tr-reason" label="Reason for transfer" value={transfer.reason} onChange={(v) => setTransfer({ ...transfer, reason: v })} />
                    <div className="sm:col-span-2">
                      <Button onClick={doTransfer}>Sign and transfer</Button>
                    </div>
                  </div>
                )}
              </div>
            )}
            {deviation.status === 'Under investigation' && a.status === 'Accepted' && !isAssignee && (
              <p className="text-sm text-muted-foreground">Only {a.assignee} can edit the investigation. Switch role to act as them.</p>
            )}
            <AssignmentHistory history={a.history} />
          </CardContent>
        </Card>
      )}

      {showSections && (
        <>
          <Section step={1} title="Deviation description" description="A factual account of the event." status={<Done ok={Boolean(inv.description.summary && inv.description.what && inv.description.when && inv.description.where && inv.description.how)} />}>
            <div className="flex flex-col gap-4">
              <TextField id="d-summary" label="Investigation summary" rows={3} value={inv.description.summary} disabled={dis} onChange={(v) => up((i) => ({ ...i, description: { ...i.description, summary: v } }))} />
              <div className="grid gap-4 sm:grid-cols-2">
                {(
                  [
                    ['what', 'What happened'],
                    ['when', 'When it happened'],
                    ['where', 'Where it happened'],
                    ['who', 'Who was involved'],
                    ['how', 'How it was detected'],
                  ] as const
                ).map(([k, label]) => (
                  <TextField key={k} id={`d-${k}`} label={label} value={inv.description[k]} disabled={dis} onChange={(v) => up((i) => ({ ...i, description: { ...i.description, [k]: v } }))} />
                ))}
              </div>
              <AttachmentPicker value={inv.description.attachments} disabled={dis} onChange={(v) => up((i) => ({ ...i, description: { ...i.description, attachments: v } }))} />
            </div>
          </Section>

          <Section
            step={2}
            title="Immediate actions"
            description="Containment taken before the root cause is known."
            status={<StatusBadge tone="neutral">{inv.immediate.length} recorded</StatusBadge>}
            action={
              canEdit ? (
                <Button size="sm" variant="outline" onClick={() => up((i) => ({ ...i, immediate: [...i.immediate, { id: newId('IA'), description: '', at: '', responsible: signer.name, comments: '', attachments: [] }] }))}>
                  <Plus aria-hidden />
                  Add action
                </Button>
              ) : undefined
            }
          >
            {inv.immediate.length === 0 ? (
              <p className="text-sm text-muted-foreground">No immediate actions recorded.</p>
            ) : (
              <ol className="flex flex-col gap-4">
                {inv.immediate.map((ia, n) => {
                  const set = (patch: Partial<typeof ia>) => up((i) => ({ ...i, immediate: i.immediate.map((x) => (x.id === ia.id ? { ...x, ...patch } : x)) }))
                  return (
                    <li key={ia.id} className="flex flex-col gap-4 rounded-lg border p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Action {n + 1}</span>
                        {canEdit && (
                          <Button size="icon-sm" variant="ghost" aria-label={`Remove action ${n + 1}`} onClick={() => up((i) => ({ ...i, immediate: i.immediate.filter((x) => x.id !== ia.id) }))}>
                            <Trash2 aria-hidden />
                          </Button>
                        )}
                      </div>
                      <TextField id={`ia-d-${ia.id}`} label="Action taken" value={ia.description} disabled={dis} onChange={(v) => set({ description: v })} />
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field>
                          <FieldLabel htmlFor={`ia-at-${ia.id}`}>Date and time</FieldLabel>
                          <Input id={`ia-at-${ia.id}`} type="datetime-local" value={ia.at} disabled={dis} onChange={(e) => set({ at: e.target.value })} />
                        </Field>
                        <Field>
                          <FieldLabel htmlFor={`ia-r-${ia.id}`}>Responsible person</FieldLabel>
                          <SimpleSelect id={`ia-r-${ia.id}`} value={ia.responsible} onChange={(v) => set({ responsible: v })} options={ASSIGNEES} placeholder="Select person" disabled={dis} />
                        </Field>
                      </div>
                      <TextField id={`ia-c-${ia.id}`} label="Comments" value={ia.comments} disabled={dis} onChange={(v) => set({ comments: v })} />
                      <AttachmentPicker value={ia.attachments} disabled={dis} onChange={(v) => set({ attachments: v })} />
                    </li>
                  )
                })}
              </ol>
            )}
          </Section>

          <Section step={3} title="Root cause analysis" description="Choose one or more methods, then state the root cause." status={<Done ok={inv.rca.methods.length > 0 && Boolean(inv.rca.rootCause.trim())} />}>
            <div className="flex flex-col gap-5">
              <fieldset className="flex flex-col gap-2">
                <legend className="mb-2 text-sm font-medium">Methods used</legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  {RCA_METHODS.map((m) => (
                    <label key={m} className="flex items-center gap-2 rounded-md border px-3 py-2 text-sm has-[:disabled]:opacity-70">
                      <Checkbox
                        checked={inv.rca.methods.includes(m)}
                        disabled={dis}
                        onCheckedChange={(c) => up((i) => ({ ...i, rca: { ...i.rca, methods: c ? [...i.rca.methods, m] : i.rca.methods.filter((x) => x !== m) } }))}
                      />
                      {m}
                    </label>
                  ))}
                </div>
              </fieldset>

              {inv.rca.methods.includes('5 Why analysis') && (
                <MethodBlock title="5 Why analysis">
                  <ol className="flex flex-col gap-3">
                    {inv.rca.whys.map((w, n) => (
                      <li key={n} className="grid gap-2 sm:grid-cols-[6rem_1fr_1fr] sm:items-center">
                        <span className="text-sm font-medium text-muted-foreground">Why {n + 1}</span>
                        <Input aria-label={`Why ${n + 1} question`} placeholder="Why did this happen?" value={w.question} disabled={dis} onChange={(e) => up((i) => ({ ...i, rca: { ...i.rca, whys: i.rca.whys.map((x, k) => (k === n ? { ...x, question: e.target.value } : x)) } }))} />
                        <Input aria-label={`Why ${n + 1} answer`} placeholder="Because…" value={w.answer} disabled={dis} onChange={(e) => up((i) => ({ ...i, rca: { ...i.rca, whys: i.rca.whys.map((x, k) => (k === n ? { ...x, answer: e.target.value } : x)) } }))} />
                      </li>
                    ))}
                  </ol>
                </MethodBlock>
              )}

              {inv.rca.methods.includes('6M / Fishbone (Ishikawa)') && (
                <MethodBlock title="6M / Fishbone (Ishikawa)" hint="One potential cause per line.">
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {SIX_M.map((m) => (
                      <TextField
                        key={m.key}
                        id={`6m-${m.key}`}
                        label={m.key}
                        placeholder={m.hint}
                        rows={3}
                        value={inv.rca.sixM[m.key].join('\n')}
                        disabled={dis}
                        onChange={(v) => up((i) => ({ ...i, rca: { ...i.rca, sixM: { ...i.rca.sixM, [m.key]: v.split('\n') } } }))}
                      />
                    ))}
                  </div>
                </MethodBlock>
              )}

              {inv.rca.methods.includes('Fault tree analysis') && (
                <MethodBlock title="Fault tree analysis" hint="Top event, then contributing events with AND / OR gates.">
                  <TextField id="ft" label="Fault tree" rows={4} value={inv.rca.faultTree} disabled={dis} onChange={(v) => up((i) => ({ ...i, rca: { ...i.rca, faultTree: v } }))} />
                </MethodBlock>
              )}

              {inv.rca.methods.includes('Pareto analysis') && <ParetoBlock inv={inv} disabled={dis} onChange={(pareto) => up((i) => ({ ...i, rca: { ...i.rca, pareto } }))} />}

              <TextField id="rca-root" label="Root cause conclusion" rows={3} value={inv.rca.rootCause} disabled={dis} onChange={(v) => up((i) => ({ ...i, rca: { ...i.rca, rootCause: v } }))} />
              <AttachmentPicker value={inv.rca.attachments} disabled={dis} onChange={(v) => up((i) => ({ ...i, rca: { ...i.rca, attachments: v } }))} />
            </div>
          </Section>

          <Section step={4} title="Impact assessment" description="Decide for each area whether the deviation has an impact." status={<Done ok={IMPACT_AREAS.every((x) => inv.impact[x].identified && (inv.impact[x].identified === 'No' || inv.impact[x].details.trim())) && Boolean(inv.impactConclusion.trim())} />}>
            <div className="flex flex-col gap-3">
              {IMPACT_AREAS.map((area) => {
                const item = inv.impact[area]
                const set = (patch: Partial<typeof item>) => up((i) => ({ ...i, impact: { ...i.impact, [area]: { ...i.impact[area], ...patch } } }))
                return (
                  <div key={area} className="flex flex-col gap-3 rounded-lg border p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-medium">{area}</span>
                      <YesNo label={`Impact on ${area}`} value={item.identified} disabled={dis} onChange={(v) => set({ identified: v })} />
                    </div>
                    {item.identified === 'Yes' && (
                      <>
                        <TextField id={`imp-${area}`} label="Impact details" value={item.details} disabled={dis} onChange={(v) => set({ details: v })} />
                        <AttachmentPicker value={item.attachments} disabled={dis} onChange={(v) => set({ attachments: v })} />
                      </>
                    )}
                  </div>
                )
              })}
              <TextField id="imp-concl" label="Overall impact conclusion" rows={3} value={inv.impactConclusion} disabled={dis} onChange={(v) => up((i) => ({ ...i, impactConclusion: v }))} />
            </div>
          </Section>

          <Section step={5} title="CAPA decision" description="Does this deviation need corrective and preventive action?" status={<Done ok={inv.capaRequired === 'Yes' || (inv.capaRequired === 'No' && Boolean(inv.noCapaJustification.trim()))} />}>
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm font-medium">CAPA required?</span>
                <YesNo label="CAPA required" value={inv.capaRequired} disabled={dis} onChange={(v) => up((i) => ({ ...i, capaRequired: v }))} />
              </div>
              {inv.capaRequired === 'Yes' && <p className="text-sm text-muted-foreground">After QA approves the investigation, a CAPA can be initiated from this record. It is pre-filled with the root cause and linked back here.</p>}
              {inv.capaRequired === 'No' && (
                <>
                  <TextField id="nocapa" label="Justification for no CAPA" rows={3} value={inv.noCapaJustification} disabled={dis} onChange={(v) => up((i) => ({ ...i, noCapaJustification: v }))} />
                  <AttachmentPicker value={inv.noCapaAttachments} disabled={dis} onChange={(v) => up((i) => ({ ...i, noCapaAttachments: v }))} />
                </>
              )}
            </div>
          </Section>

          {canEdit && (
            <Card>
              <CardContent className="flex flex-col gap-4 pt-6">
                {missing.length > 0 && (
                  <div className="rounded-lg border border-warning/40 bg-warning/10 p-4" role="status">
                    <p className="flex items-center gap-2 text-sm font-medium">
                      <CircleAlert className="size-4" aria-hidden />
                      Before submitting, complete:
                    </p>
                    <ul className="mt-2 list-disc pl-6 text-sm text-muted-foreground">
                      {missing.map((m) => (
                        <li key={m}>{m}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="flex flex-wrap justify-end gap-2">
                  <Button variant="outline" onClick={saveDraft}>
                    Save draft
                  </Button>
                  <Button onClick={submitToQa}>Submit to QA review</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {deviation.status === 'QA review' && (
            <Card>
              <CardHeader>
                <CardTitle>QA review</CardTitle>
                <CardDescription>{isQa ? 'Review all five sections, then approve or return with comments. Both decisions are e-signed.' : 'Waiting for the QA decision.'}</CardDescription>
              </CardHeader>
              {isQa && (
                <CardContent className="flex flex-wrap gap-2">
                  <Button onClick={() => qaDecide(true)}>Approve and close</Button>
                  <Button variant="outline" onClick={() => qaDecide(false)}>
                    Return for rework
                  </Button>
                </CardContent>
              )}
            </Card>
          )}

          {deviation.status === 'Closed' && inv.capaRequired === 'Yes' && (
            <Card>
              <CardHeader>
                <CardTitle>CAPA required</CardTitle>
                <CardDescription>The approved investigation concluded that a CAPA is needed.</CardDescription>
              </CardHeader>
              <CardContent>
                <Button render={<Link href={`/quality/capa/new?deviation=${id}`} />} nativeButton={false}>
                  Initiate CAPA from {id}
                </Button>
              </CardContent>
            </Card>
          )}
        </>
      )}

      <EsignModal request={esign} onClose={() => setEsign(null)} />
    </div>
  )
}

function MethodBlock({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border bg-muted/30 p-4">
      <div>
        <h4 className="text-sm font-semibold">{title}</h4>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
      {children}
    </div>
  )
}

function ParetoBlock({ inv, disabled, onChange }: { inv: Investigation; disabled: boolean; onChange: (rows: Investigation['rca']['pareto']) => void }) {
  const rows = inv.rca.pareto
  const total = rows.reduce((s, r) => s + (Number(r.count) || 0), 0)
  const sorted = [...rows].map((r, i) => ({ ...r, i })).sort((x, y) => (Number(y.count) || 0) - (Number(x.count) || 0))
  return (
    <MethodBlock title="Pareto analysis" hint="List causes with how often each occurred. Bars show share of the total.">
      <ul className="flex flex-col gap-2">
        {sorted.map((r) => {
          const pct = total ? Math.round(((Number(r.count) || 0) / total) * 100) : 0
          return (
            <li key={r.i} className="grid gap-2 sm:grid-cols-[1fr_6rem_8rem_auto] sm:items-center">
              <Input aria-label="Cause" placeholder="Cause" value={r.cause} disabled={disabled} onChange={(e) => onChange(rows.map((x, k) => (k === r.i ? { ...x, cause: e.target.value } : x)))} />
              <Input aria-label="Occurrences" type="number" min={0} value={r.count} disabled={disabled} onChange={(e) => onChange(rows.map((x, k) => (k === r.i ? { ...x, count: e.target.value } : x)))} />
              <div className="flex items-center gap-2" aria-label={`${pct}% of total`}>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                  <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
                </div>
                <span className="w-9 text-right text-xs tabular-nums text-muted-foreground">{pct}%</span>
              </div>
              {!disabled && (
                <Button size="icon-sm" variant="ghost" aria-label="Remove cause" onClick={() => onChange(rows.filter((_, k) => k !== r.i))}>
                  <Trash2 aria-hidden />
                </Button>
              )}
            </li>
          )
        })}
      </ul>
      {!disabled && (
        <div>
          <Button size="sm" variant="outline" onClick={() => onChange([...rows, { cause: '', count: '' }])}>
            <Plus aria-hidden />
            Add cause
          </Button>
        </div>
      )}
    </MethodBlock>
  )
}
