'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Plus } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { CC_DEPARTMENTS, CC_IMPACT_CATEGORIES, newDeptReview, type ChangeFlow, type CcImpactCategory, type DeptDecision, type DeptReview } from '@/lib/change-flow'
import { ESIGN, REVIEWER_POOL, reviewersFor } from '@/lib/esign-catalog'
import { DEMO_TODAY } from '@/lib/format'
import { AttachmentPicker, ReadValue } from '../qms/qms-ui'
import { SimpleSelect } from '../simple-select'
import { StatusBadge } from '../status-badge'
import { DepartmentsEditor, ExistingSystemEditor, ImpactEditor, JustificationEditor, ProposedChangeEditor } from './change-sections'
import { DecisionLog, dueLabel, WorkAssignment, type CcOps } from './change-ops'

const QA_PEOPLE = ['Sarah Miller', 'Priya Nair']
const today = () => DEMO_TODAY.slice(0, 10)

export function validateRequest(f: Pick<ChangeFlow, 'existing' | 'proposed' | 'justification' | 'impacts' | 'impactConclusion' | 'departments'>): string[] {
  const e: string[] = []
  if (f.existing.description.trim().length < 10) e.push('Step 1: describe the existing system.')
  if (f.proposed.title.trim().length < 5) e.push('Step 2: enter a proposed change title.')
  if (f.proposed.detail.trim().length < 20) e.push('Step 2: describe the proposed change (20+ characters).')
  if (!f.proposed.proposedState.trim()) e.push('Step 2: describe the proposed state.')
  if (f.justification.reason.trim().length < 10) e.push('Step 3: give the reason for change.')
  if (CC_IMPACT_CATEGORIES.some((c) => !f.impacts[c].impact)) e.push('Step 4: assess every impact category.')
  if (!f.impactConclusion.trim()) e.push('Step 4: enter the overall impact conclusion.')
  if (!f.departments.length || f.departments.some((d) => !d.reviewer || !d.dueDate)) e.push('Step 5: select departments with a reviewer and due date.')
  return e
}

/** Impact categories most relevant to each reviewing department. */
const DEPT_FOCUS: Record<string, CcImpactCategory[]> = {
  'Quality Assurance': ['Product quality', 'SOP / documentation', 'Regulatory / compliance'],
  'Quality Control': ['Sample management', 'Testing / analytical methods', 'Data integrity'],
  Production: ['Process', 'Product quality', 'Operational impact'],
  'R&D': ['Testing / analytical methods', 'Product quality'],
  Engineering: ['Equipment', 'Process'],
  IT: ['IT / software', 'Data integrity'],
  Warehouse: ['Sample management', 'Operational impact'],
  'Regulatory Affairs': ['Regulatory / compliance', 'SOP / documentation'],
}

/** Read-only review package: steps 1–4 for reviewers and approvers. */
export function RequestSummary({ flow, focusDept }: { flow: ChangeFlow; focusDept?: string }) {
  const focus = focusDept ? (DEPT_FOCUS[focusDept] ?? []) : []
  const yes = CC_IMPACT_CATEGORIES.filter((c) => flow.impacts[c].impact === 'Yes')
  const files = [...flow.existing.attachments, ...flow.proposed.attachments, ...flow.justification.attachments, ...CC_IMPACT_CATEGORIES.flatMap((c) => flow.impacts[c].attachments)]
  return (
    <div className="flex flex-col gap-4 rounded-lg border bg-muted/20 p-4">
      <dl className="grid gap-4 sm:grid-cols-2">
        <ReadValue label="1. Existing system" value={flow.existing.description} />
        <ReadValue label="Existing limitations" value={flow.existing.limitations || '—'} />
        <ReadValue label="2. Proposed change" value={flow.proposed.detail} />
        <ReadValue label="Proposed state" value={flow.proposed.proposedState} />
        <ReadValue label="3. Reason for change" value={flow.justification.reason} />
        <ReadValue label="Expected benefits" value={flow.justification.benefits || '—'} />
        <div className="sm:col-span-2">
          <ReadValue label="4. Overall impact conclusion" value={flow.impactConclusion || '—'} />
        </div>
      </dl>
      {(yes.length > 0 || focus.length > 0) && (
        <ul className="flex flex-col gap-2 text-sm">
          {CC_IMPACT_CATEGORIES.filter((c) => yes.includes(c) || focus.includes(c)).map((c) => (
            <li key={c} className={focus.includes(c) ? 'rounded-md border border-primary/30 bg-primary/5 p-2' : 'rounded-md border p-2'}>
              <span className="font-medium">{c}</span>
              <span className="text-muted-foreground"> · {flow.impacts[c].impact || 'Not assessed'}</span>
              {focus.includes(c) && <span className="ml-2 text-xs text-primary">Relevant to {focusDept}</span>}
              {flow.impacts[c].description && <span className="block text-xs text-muted-foreground">{flow.impacts[c].description}</span>}
              {flow.impacts[c].mitigation && <span className="block text-xs text-muted-foreground">Mitigation: {flow.impacts[c].mitigation}</span>}
            </li>
          ))}
        </ul>
      )}
      {files.length > 0 && <p className="text-xs text-muted-foreground">Attachments: {files.join(', ')}</p>}
    </div>
  )
}

export function DraftStage({ ops, flow }: { ops: CcOps; flow: ChangeFlow }) {
  const editable = ops.can(flow.initiator) || ops.can(flow.owner)
  const [d, setD] = useState(() => ({ existing: flow.existing, proposed: flow.proposed, justification: flow.justification, impacts: flow.impacts, impactConclusion: flow.impactConclusion, departments: flow.departments }))
  const [errors, setErrors] = useState<string[]>([])
  const patch = <K extends keyof typeof d>(k: K) => (v: (typeof d)[K]) => setD((s) => ({ ...s, [k]: v }))
  const resubmit = flow.status === 'Modification Required'

  const save = () => {
    ops.commit({ action: 'Change request modified', detail: 'Steps 1–5 updated', update: (f) => ({ ...f, ...d }) })
    toast.success('Changes saved')
  }
  const submit = () => {
    const e = validateRequest(d)
    setErrors(e)
    if (e.length) return toast.error('Complete steps 1–5 before submitting.')
    ops.sign(ESIGN.change.submit, {
      activity: resubmit ? 'Resubmit corrected change request' : undefined,
      confirmLabel: 'Sign and submit',
      onSigned: (sig, comment) => {
        ops.commit({
          action: resubmit ? 'Change request resubmitted' : 'Change request submitted',
          to: 'Submitted',
          detail: comment,
          signatureId: sig.id,
          update: (f) => ({ ...f, ...d, returned: undefined, departments: d.departments.map((x) => ({ ...x, status: 'Not sent' as const })) }),
        })
        toast.success('Change request submitted', { description: 'Next: send for department review.' })
      },
    })
  }

  if (!editable)
    return <p className="text-sm text-muted-foreground">Waiting for {flow.initiator} to complete steps 1–5 and submit. Switch to that persona to continue.</p>

  return (
    <div className="flex flex-col gap-6">
      {flow.returned && (
        <Alert variant="destructive">
          <AlertTitle>Returned by {flow.returned.by}</AlertTitle>
          <AlertDescription>{flow.returned.reason}</AlertDescription>
        </Alert>
      )}
      {(
        [
          ['1. Existing system / current state', <ExistingSystemEditor key="e" value={d.existing} onChange={patch('existing')} sampleType={flow.linkedSample?.type} />],
          ['2. Proposed change', <ProposedChangeEditor key="p" value={d.proposed} onChange={patch('proposed')} existing={d.existing} />],
          ['3. Change justification', <JustificationEditor key="j" value={d.justification} onChange={patch('justification')} />],
          ['4. Impact assessment', <ImpactEditor key="i" value={d.impacts} onChange={patch('impacts')} conclusion={d.impactConclusion} onConclusion={patch('impactConclusion')} />],
          ['5. Other impacted departments', <DepartmentsEditor key="d" value={d.departments} onChange={patch('departments')} exclude={flow.initiator} />],
        ] as const
      ).map(([title, node]) => (
        <section key={title} className="flex flex-col gap-4 border-t pt-5 first:border-t-0 first:pt-0">
          <h3 className="text-sm font-semibold">{title}</h3>
          {node}
        </section>
      ))}
      {errors.length > 0 && (
        <Alert variant="destructive">
          <AlertTitle>Cannot submit yet</AlertTitle>
          <AlertDescription>
            <ul className="list-disc pl-4">
              {errors.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}
      <div className="flex flex-wrap justify-end gap-2 border-t pt-4">
        <Button variant="outline" onClick={save}>
          Save changes
        </Button>
        <Button onClick={submit}>{resubmit ? 'Resubmit change request' : 'Submit change request'}</Button>
      </div>
    </div>
  )
}

export function SendForReviewStage({ ops, flow }: { ops: CcOps; flow: ChangeFlow }) {
  const editable = ops.can(flow.owner) || ops.can(flow.initiator) || ops.isQa
  const [depts, setDepts] = useState(flow.departments)
  const send = () => {
    if (!depts.length || depts.some((x) => !x.reviewer || !x.dueDate)) return toast.error('Every department needs a reviewer and due date.')
    ops.sign(ESIGN.change.sendDeptReview, {
      confirmLabel: 'Sign and send',
      activity: `Send for department review – ${depts.map((x) => x.department).join(', ')}`,
      onSigned: (sig, comment) => {
        ops.commit({
          action: 'Sent for department review',
          to: 'Department Review',
          detail: comment || depts.map((x) => `${x.department}: ${x.reviewer}`).join('; '),
          signatureId: sig.id,
          update: (f) => ({ ...f, departments: depts.map((x) => ({ ...x, status: 'Pending', assignedOn: today() })) }),
        })
        toast.success(`Routed to ${depts.length} department${depts.length === 1 ? '' : 's'}`)
      },
    })
  }
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">Confirm the impacted departments and reviewers, then route the request. Each reviewer receives the full review package.</p>
      <DepartmentsEditor value={depts} onChange={setDepts} readOnly={!editable} exclude={flow.initiator} />
      {editable && (
        <div className="flex justify-end">
          <Button onClick={send}>Send for department review</Button>
        </div>
      )}
    </div>
  )
}

const DECISIONS: DeptDecision[] = ['Accepted', 'Accepted with comments', 'Modification requested', 'Rejected']
const DECISION_LABEL: Record<DeptDecision, string> = { Accepted: 'Accept / complete review', 'Accepted with comments': 'Accept with comments', 'Modification requested': 'Request modification', Rejected: 'Reject' }

function DeptReviewForm({ ops, flow, review }: { ops: CcOps; flow: ChangeFlow; review: DeptReview }) {
  const [decision, setDecision] = useState<DeptDecision | ''>('')
  const [comments, setComments] = useState('')
  const [files, setFiles] = useState<string[]>([])
  const needsComment = decision && decision !== 'Accepted'

  const submit = () => {
    if (!decision) return toast.error('Select a review decision.')
    if (needsComment && !comments.trim()) return toast.error('Comments are required for this decision.')
    const step = decision === 'Rejected' ? ESIGN.change.deptReject : decision === 'Modification requested' ? ESIGN.change.deptModify : ESIGN.change.deptAccept
    ops.sign(step, {
      activity: `${review.department} review – ${DECISION_LABEL[decision]}`,
      destructive: decision === 'Rejected',
      onSigned: (sig) => {
        const departments = flow.departments.map((x) => (x.id === review.id ? { ...x, status: decision, comments, attachments: files, reviewedOn: today(), signatureId: sig.id } : x))
        const allDone = departments.every((x) => x.status !== 'Pending' && x.status !== 'Not sent')
        ops.commit({
          action: `${review.department} review: ${decision}`,
          to: allDone ? 'Department Review Completed' : undefined,
          detail: comments,
          signatureId: sig.id,
          decision: { stage: 'Department review', decision: `${review.department}: ${decision}`, comment: comments },
          update: (f) => ({ ...f, departments }),
        })
        toast.success(allDone ? 'All department reviews completed' : `${review.department} review recorded`)
      },
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <RequestSummary flow={flow} focusDept={review.department} />
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">Review decision</legend>
        <div className="flex flex-wrap gap-2">
          {DECISIONS.map((x) => (
            <Button key={x} size="sm" type="button" variant={decision === x ? (x === 'Rejected' ? 'destructive' : 'default') : 'outline'} aria-pressed={decision === x} onClick={() => setDecision(x)}>
              {DECISION_LABEL[x]}
            </Button>
          ))}
        </div>
      </fieldset>
      <Field>
        <FieldLabel htmlFor={`dr-${review.id}`}>Comments{needsComment ? ' (required)' : ''}</FieldLabel>
        <Textarea id={`dr-${review.id}`} rows={3} value={comments} onChange={(e) => setComments(e.target.value)} />
      </Field>
      <AttachmentPicker value={files} onChange={setFiles} />
      <div className="flex justify-end">
        <Button onClick={submit}>Sign and submit review</Button>
      </div>
    </div>
  )
}

const reviewTone = (s: DeptReview['status']) => (s === 'Rejected' ? 'danger' : s === 'Modification requested' ? 'warning' : s === 'Accepted' || s === 'Accepted with comments' ? 'success' : s === 'Pending' ? 'info' : 'neutral')

export function DeptReviewSummary({ flow }: { flow: ChangeFlow }) {
  if (!flow.departments.length) return <p className="text-sm text-muted-foreground">No impacted departments selected.</p>
  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Department</TableHead>
            <TableHead>Reviewer</TableHead>
            <TableHead>Decision</TableHead>
            <TableHead>Review date</TableHead>
            <TableHead>Comments</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {flow.departments.map((d) => (
            <TableRow key={d.id}>
              <TableCell className="font-medium">{d.department}</TableCell>
              <TableCell className="text-xs">
                {d.reviewer}
                <span className="block text-muted-foreground">Due {dueLabel(d.dueDate)}</span>
              </TableCell>
              <TableCell>
                <StatusBadge tone={reviewTone(d.status)}>{d.status}</StatusBadge>
              </TableCell>
              <TableCell className="text-xs whitespace-nowrap">{dueLabel(d.reviewedOn)}</TableCell>
              <TableCell className="min-w-56 text-xs">
                {d.comments || '—'}
                {d.attachments.length > 0 && <span className="block text-muted-foreground">Files: {d.attachments.join(', ')}</span>}
                {d.previous.map((p) => (
                  <span key={p.at} className="block text-muted-foreground">
                    Earlier: {p.decision} by {p.reviewer} – {p.comments}
                  </span>
                ))}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

function AddDepartment({ ops, flow }: { ops: CcOps; flow: ChangeFlow }) {
  const [open, setOpen] = useState(false)
  const [dept, setDept] = useState('')
  const [reviewer, setReviewer] = useState('')
  const [due, setDue] = useState('')
  if (!open)
    return (
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
        <Plus data-icon="inline-start" />
        Add impacted department
      </Button>
    )
  const add = () => {
    if (!dept || !reviewer || !due) return toast.error('Select department, reviewer and due date.')
    ops.commit({
      action: `Impacted department added: ${dept}`,
      detail: `Reviewer ${reviewer}, due ${due}`,
      to: 'Department Review',
      update: (f) => ({ ...f, departments: [...f.departments, { ...newDeptReview(dept, reviewer, due), status: 'Pending', assignedOn: today() }] }),
    })
    setOpen(false)
    setDept('')
    setReviewer('')
    setDue('')
  }
  return (
    <div className="grid gap-3 rounded-lg border p-3 sm:grid-cols-4 sm:items-end">
      <Field>
        <FieldLabel htmlFor="add-dept">Department</FieldLabel>
        <SimpleSelect id="add-dept" value={dept} onChange={setDept} options={CC_DEPARTMENTS.filter((x) => x === 'Other' || !flow.departments.some((d) => d.department === x))} placeholder="Select" />
      </Field>
      <Field>
        <FieldLabel htmlFor="add-dept-rev">Reviewer</FieldLabel>
        <SimpleSelect id="add-dept-rev" value={reviewer} onChange={setReviewer} options={reviewersFor(flow.initiator)} placeholder="Select" />
      </Field>
      <Field>
        <FieldLabel htmlFor="add-dept-due">Due date</FieldLabel>
        <Input id="add-dept-due" type="date" min={today()} value={due} onChange={(e) => setDue(e.target.value)} />
      </Field>
      <div className="flex gap-2">
        <Button size="sm" onClick={add}>
          Add
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </div>
  )
}

export function DeptReviewStage({ ops, flow }: { ops: CcOps; flow: ChangeFlow }) {
  const coordinator = ops.can(flow.owner) || ops.isQa
  const pending = flow.departments.filter((d) => d.status === 'Pending')
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        {pending.length} of {flow.departments.length} department reviews outstanding. The request moves to the QA reviewer only after every review is completed or formally resolved.
      </p>
      <ul className="flex flex-col gap-4">
        {flow.departments.map((r) => (
          <li key={r.id} className="flex flex-col gap-3 rounded-lg border p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-medium">{r.department}</span>
              <span className="flex items-center gap-2 text-xs text-muted-foreground">
                Assigned {dueLabel(r.assignedOn)} · due {dueLabel(r.dueDate)}
                <StatusBadge tone={reviewTone(r.status)}>{r.status}</StatusBadge>
              </span>
            </div>
            <WorkAssignment
              ops={ops}
              flow={flow}
              akey={`dept:${r.id}`}
              assignee={r.reviewer}
              department={r.department}
              label={`${r.department} review`}
              disabled={r.status !== 'Pending'}
              onTransfer={(f, to) => ({ ...f, departments: f.departments.map((x) => (x.id === r.id ? { ...x, reviewer: to } : x)) })}
            />
            {r.status === 'Pending' && ops.can(r.reviewer) ? (
              <DeptReviewForm ops={ops} flow={flow} review={r} />
            ) : r.status === 'Pending' ? (
              <p className="text-xs text-muted-foreground">Awaiting {r.reviewer}. Switch to that persona to complete the review.</p>
            ) : (
              <p className="text-sm">{r.comments || 'No comments.'}</p>
            )}
          </li>
        ))}
      </ul>
      {coordinator && <AddDepartment ops={ops} flow={flow} />}
    </div>
  )
}

export function DeptCompletedStage({ ops, flow }: { ops: CcOps; flow: ChangeFlow }) {
  const coordinator = ops.can(flow.owner) || ops.isQa
  const unresolved = flow.departments.filter((d) => d.status === 'Modification requested' || d.status === 'Rejected')

  const forward = (resolution: boolean) =>
    ops.sign(ESIGN.change.sendQa, {
      confirmLabel: 'Sign and forward',
      commentLabel: resolution ? 'How the department comments were resolved' : undefined,
      commentRequired: resolution,
      selectPerson: { label: 'QA reviewer', options: QA_PEOPLE, initial: flow.qaReviewer || QA_PEOPLE[0] },
      onSigned: (sig, comment, person) => {
        ops.commit({ action: 'Forwarded to QA reviewer', to: 'Pending QA Review', detail: comment, signatureId: sig.id, update: (f) => ({ ...f, qaReviewer: person || QA_PEOPLE[0] }) })
        toast.success(`Forwarded to ${person || QA_PEOPLE[0]}`)
      },
    })
  const returnToInitiator = () =>
    ops.sign(ESIGN.change.deptModify, {
      activity: 'Return change request to initiator for modification',
      commentLabel: 'Modifications required',
      commentRequired: true,
      onSigned: (sig, comment) => {
        ops.commit({
          action: 'Returned to initiator after department review',
          to: 'Modification Required',
          detail: comment,
          signatureId: sig.id,
          update: (f) => ({
            ...f,
            returned: { by: ops.signer.name, reason: comment, at: new Date().toISOString(), toStage: 'Existing system' },
            departments: f.departments.map((x) =>
              x.status === 'Pending' || x.status === 'Not sent' ? x : { ...x, previous: [...x.previous, { decision: x.status, comments: x.comments, at: x.reviewedOn ?? '', reviewer: x.reviewer }], comments: '', attachments: [], status: 'Not sent' },
            ),
          }),
        })
        toast.success('Returned to initiator')
      },
    })

  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-sm font-semibold">Department review summary</h3>
      <DeptReviewSummary flow={flow} />
      {unresolved.length > 0 && (
        <Alert>
          <AlertTitle>{unresolved.length} review{unresolved.length === 1 ? '' : 's'} need resolution</AlertTitle>
          <AlertDescription>{unresolved.map((d) => `${d.department}: ${d.status}`).join(' · ')}. Return the request for modification, or document how the comments were resolved before forwarding to QA.</AlertDescription>
        </Alert>
      )}
      {coordinator && (
        <div className="flex flex-wrap justify-end gap-2">
          {unresolved.length > 0 ? (
            <>
              <Button variant="outline" onClick={returnToInitiator}>
                Return for modification
              </Button>
              <Button onClick={() => forward(true)}>Resolve and forward to QA</Button>
            </>
          ) : (
            <Button onClick={() => forward(false)}>Forward to QA reviewer</Button>
          )}
        </div>
      )}
    </div>
  )
}

type QaChoice = 'Accept' | 'Reject' | 'Request modification' | 'Send back for clarification'

export function QaReviewStage({ ops, flow }: { ops: CcOps; flow: ChangeFlow }) {
  const [comment, setComment] = useState('')
  const mayAct = ops.isQa && ops.can(flow.qaReviewer)

  const act = (choice: QaChoice) => {
    if (choice !== 'Accept' && !comment.trim()) return toast.error('Enter QA comments for this decision.')
    const step = { Accept: ESIGN.change.qaAccept, Reject: ESIGN.change.qaReject, 'Request modification': ESIGN.change.qaModify, 'Send back for clarification': ESIGN.change.qaClarify }[choice]
    ops.sign(step, {
      destructive: choice === 'Reject',
      onSigned: (sig, extra) => {
        const text = [comment, extra].filter(Boolean).join(' · ')
        const decision = { stage: 'QA review', decision: choice === 'Accept' ? 'Accepted' : choice, comment: text }
        if (choice === 'Accept') ops.commit({ action: 'QA review completed – accepted', to: 'QA Review Completed', detail: text, signatureId: sig.id, decision })
        else if (choice === 'Reject') ops.commit({ action: 'Change request rejected by QA', to: 'Rejected', detail: text, signatureId: sig.id, decision })
        else if (choice === 'Request modification')
          ops.commit({ action: 'QA requested modification', to: 'Modification Required', detail: text, signatureId: sig.id, decision, update: (f) => ({ ...f, returned: { by: ops.signer.name, reason: text, at: new Date().toISOString(), toStage: 'Existing system' } }) })
        else
          ops.commit({
            action: 'QA sent back to departments for clarification',
            to: 'Department Review',
            detail: text,
            signatureId: sig.id,
            decision,
            update: (f) => ({
              ...f,
              departments: f.departments.map((x) => ({ ...x, previous: x.status === 'Pending' || x.status === 'Not sent' ? x.previous : [...x.previous, { decision: x.status, comments: x.comments, at: x.reviewedOn ?? '', reviewer: x.reviewer }], status: 'Pending', comments: '', assignedOn: today() })),
            }),
          })
        toast.success(`QA decision recorded: ${decision.decision}`)
      },
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <WorkAssignment ops={ops} flow={flow} akey="qa" assignee={flow.qaReviewer} label="QA review" department="Quality Assurance" onTransfer={(f, to) => ({ ...f, qaReviewer: to })} />
      <RequestSummary flow={flow} />
      <h3 className="text-sm font-semibold">Department review comments</h3>
      <DeptReviewSummary flow={flow} />
      {mayAct ? (
        <>
          <Field>
            <FieldLabel htmlFor="qa-comment">QA comments</FieldLabel>
            <Textarea id="qa-comment" rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Required unless accepting" />
          </Field>
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="outline" onClick={() => act('Send back for clarification')}>
              Send back for clarification
            </Button>
            <Button variant="outline" onClick={() => act('Request modification')}>
              Request modification
            </Button>
            <Button variant="destructive" onClick={() => act('Reject')}>
              Reject
            </Button>
            <Button onClick={() => act('Accept')}>Accept</Button>
          </div>
        </>
      ) : (
        <p className="text-xs text-muted-foreground">Awaiting QA reviewer {flow.qaReviewer}. Switch to the QA Manager persona to act.</p>
      )}
      <DecisionLog flow={flow} stage="QA review" />
    </div>
  )
}

export { QA_PEOPLE, REVIEWER_POOL }
