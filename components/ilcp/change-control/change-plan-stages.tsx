'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Lock, Plus, Trash2 } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { CC_DEPARTMENTS, emptyAction, type CcAction, type ChangeFlow } from '@/lib/change-flow'
import { ESIGN, REVIEWER_POOL } from '@/lib/esign-catalog'
import { DEMO_TODAY } from '@/lib/format'
import { AttachmentPicker, fmtDateTime } from '../qms/qms-ui'
import { SimpleSelect } from '../simple-select'
import { StatusBadge } from '../status-badge'
import { TextField } from './change-sections'
import { DecisionLog, dueLabel, type CcOps } from './change-ops'
import { DeptReviewSummary, QA_PEOPLE } from './change-review-stages'

export function PlanTable({ actions, showImpl }: { actions: CcAction[]; showImpl?: boolean }) {
  if (!actions.length) return <p className="text-sm text-muted-foreground">No action items yet.</p>
  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Action</TableHead>
            <TableHead>Owner</TableHead>
            <TableHead>Dates</TableHead>
            <TableHead>Resources / outcome</TableHead>
            <TableHead>Verification</TableHead>
            {showImpl && <TableHead>Progress</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {actions.map((a) => (
            <TableRow key={a.id}>
              <TableCell className="font-mono text-xs">
                {a.id}
                {a.approved && <Lock className="mt-1 size-3 text-muted-foreground" aria-label="Approved and locked" />}
              </TableCell>
              <TableCell className="min-w-56 text-sm">
                {a.description}
                {a.comments && <span className="block text-xs text-muted-foreground">{a.comments}</span>}
                {a.attachments.length > 0 && <span className="block text-xs text-muted-foreground">Files: {a.attachments.join(', ')}</span>}
              </TableCell>
              <TableCell className="text-xs">
                {a.responsible}
                <span className="block text-muted-foreground">{a.department}</span>
              </TableCell>
              <TableCell className="text-xs whitespace-nowrap">
                {dueLabel(a.startDate)}
                <span className="block text-muted-foreground">to {dueLabel(a.targetDate)}</span>
              </TableCell>
              <TableCell className="min-w-44 text-xs">
                {a.resources || '—'}
                <span className="block text-muted-foreground">{a.expectedOutcome}</span>
              </TableCell>
              <TableCell className="min-w-44 text-xs">
                {a.verificationRequirement}
                <span className="block text-muted-foreground">Verifier: {a.verifier}</span>
              </TableCell>
              {showImpl && (
                <TableCell className="text-xs">
                  <StatusBadge tone={a.impl.status === 'Completed' ? 'success' : a.impl.status === 'Delayed' ? 'danger' : 'neutral'}>{a.impl.status}</StatusBadge>
                  <span className="mt-1 block text-muted-foreground">{a.impl.verification}</span>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

const actionErrors = (a: CcAction) => {
  const e: string[] = []
  if (a.description.trim().length < 5) e.push('description')
  if (!a.responsible) e.push('responsible person')
  if (!a.department) e.push('department')
  if (!a.startDate || !a.targetDate) e.push('start and target dates')
  else if (a.targetDate < a.startDate) e.push('target date after start date')
  if (!a.verificationRequirement.trim()) e.push('verification requirement')
  if (!a.verifier) e.push('verifier')
  else if (a.verifier === a.responsible) e.push('a verifier other than the owner')
  return e
}

function ActionEditor({ value, onChange, onRemove }: { value: CcAction; onChange: (a: CcAction) => void; onRemove: () => void }) {
  const p = (k: keyof CcAction) => (v: string) => onChange({ ...value, [k]: v })
  return (
    <li className="flex flex-col gap-4 rounded-lg border p-4">
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs font-medium">{value.id}</span>
        <Button size="sm" variant="ghost" onClick={onRemove} aria-label={`Remove ${value.id}`}>
          <Trash2 />
        </Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField className="sm:col-span-2" label="Action description" value={value.description} onChange={p('description')} rows={2} />
        <Field>
          <FieldLabel htmlFor={`${value.id}-resp`}>Responsible person</FieldLabel>
          <SimpleSelect id={`${value.id}-resp`} value={value.responsible} onChange={p('responsible')} options={REVIEWER_POOL} placeholder="Select person" />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${value.id}-dept`}>Responsible department</FieldLabel>
          <SimpleSelect id={`${value.id}-dept`} value={value.department} onChange={p('department')} options={CC_DEPARTMENTS} placeholder="Select department" />
        </Field>
        <TextField label="Start date" type="date" value={value.startDate} onChange={p('startDate')} />
        <TextField label="Target completion date" type="date" value={value.targetDate} onChange={p('targetDate')} />
        <TextField label="Required resources" value={value.resources} onChange={p('resources')} />
        <TextField label="Expected outcome" value={value.expectedOutcome} onChange={p('expectedOutcome')} />
        <TextField label="Verification requirement" value={value.verificationRequirement} onChange={p('verificationRequirement')} />
        <Field>
          <FieldLabel htmlFor={`${value.id}-ver`}>Verifier</FieldLabel>
          <SimpleSelect id={`${value.id}-ver`} value={value.verifier} onChange={p('verifier')} options={REVIEWER_POOL.filter((x) => x !== value.responsible)} placeholder="Select verifier" />
        </Field>
        <TextField className="sm:col-span-2" label="Comments" value={value.comments} onChange={p('comments')} />
      </div>
      <AttachmentPicker value={value.attachments} onChange={(attachments) => onChange({ ...value, attachments })} />
    </li>
  )
}

export function ActionPlanStage({ ops, flow }: { ops: CcOps; flow: ChangeFlow }) {
  const editable = ops.can(flow.owner) || ops.can(flow.initiator)
  const [actions, setActions] = useState<CcAction[]>(() => (flow.actions.length ? flow.actions : [emptyAction()]))
  const [errors, setErrors] = useState<string[]>([])
  const locked = actions.filter((a) => a.approved)
  const draft = actions.filter((a) => !a.approved)
  const lastReturn = [...flow.planVersions].reverse().find((v) => v.decision && v.decision !== 'Accepted')

  const replace = (id: string, next: CcAction) => setActions((s) => s.map((a) => (a.id === id ? next : a)))
  const save = () => {
    ops.commit({ action: 'Action plan saved as draft', to: flow.status === 'QA Review Completed' ? 'Action Plan Draft' : undefined, update: (f) => ({ ...f, actions }) })
    toast.success('Action plan saved')
  }
  const send = () => {
    const e = draft.flatMap((a) => {
      const missing = actionErrors(a)
      return missing.length ? [`${a.id}: add ${missing.join(', ')}.`] : []
    })
    if (!draft.length) e.push('Add at least one new action item.')
    setErrors(e)
    if (e.length) return toast.error('Complete every action item before sending for approval.')
    ops.sign(ESIGN.change.submitPlan, {
      activity: 'Send for approval – action plan',
      confirmLabel: 'Sign and send',
      selectPerson: { label: 'QA approver', options: QA_PEOPLE, initial: flow.qaApprover || QA_PEOPLE[0] },
      onSigned: (sig, comment, person) => {
        ops.commit({
          action: `Action plan v${flow.planVersions.length + 1} sent for QA approval`,
          to: 'Pending Action Plan Approval',
          detail: comment,
          signatureId: sig.id,
          update: (f) => ({
            ...f,
            actions,
            qaApprover: person || QA_PEOPLE[0],
            planVersions: [...f.planVersions, { version: f.planVersions.length + 1, submittedAt: new Date().toISOString(), submittedBy: ops.signer.name, actions }],
          }),
        })
        toast.success('Action plan sent for QA approval', { description: 'Status: Pending QA Action Plan Approval' })
      },
    })
  }

  if (!editable)
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">Waiting for change owner {flow.owner} to prepare the action plan.</p>
        <PlanTable actions={flow.actions} />
      </div>
    )

  return (
    <div className="flex flex-col gap-4">
      {lastReturn && flow.status === 'Action Plan Modification Required' && (
        <Alert variant="destructive">
          <AlertTitle>
            Plan v{lastReturn.version} {lastReturn.decision?.toLowerCase()} by {lastReturn.decidedBy}
          </AlertTitle>
          <AlertDescription>{lastReturn.comment}</AlertDescription>
        </Alert>
      )}
      {locked.length > 0 && (
        <section className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold">Approved actions (locked)</h3>
          <PlanTable actions={locked} showImpl />
        </section>
      )}
      <ul className="flex flex-col gap-4">
        {draft.map((a) => (
          <ActionEditor key={a.id} value={a} onChange={(n) => replace(a.id, n)} onRemove={() => setActions((s) => s.filter((x) => x.id !== a.id))} />
        ))}
      </ul>
      <Button variant="outline" className="self-start" onClick={() => setActions((s) => [...s, { ...emptyAction(), startDate: DEMO_TODAY.slice(0, 10) }])}>
        <Plus data-icon="inline-start" />
        Add action item
      </Button>
      {errors.length > 0 && (
        <Alert variant="destructive">
          <AlertTitle>Action plan incomplete</AlertTitle>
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
          Save draft
        </Button>
        <Button onClick={send}>Send for approval – action plan</Button>
      </div>
    </div>
  )
}

export function PlanVersions({ flow }: { flow: ChangeFlow }) {
  if (!flow.planVersions.length) return null
  return (
    <ol className="flex flex-col gap-2">
      {[...flow.planVersions].reverse().map((v) => (
        <li key={v.version} className="flex flex-col gap-1 rounded-lg border p-3 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium">Version {v.version}</span>
            <StatusBadge tone={v.decision === 'Accepted' ? 'success' : v.decision ? 'danger' : 'warning'}>{v.decision ?? 'Pending'}</StatusBadge>
            <span className="text-xs text-muted-foreground">
              {v.actions.length} actions · submitted by {v.submittedBy} {fmtDateTime(v.submittedAt)}
            </span>
          </div>
          {v.comment && (
            <p className="text-xs text-muted-foreground">
              {v.decidedBy}: {v.comment}
            </p>
          )}
        </li>
      ))}
    </ol>
  )
}

export function PlanApprovalStage({ ops, flow }: { ops: CcOps; flow: ChangeFlow }) {
  const [comment, setComment] = useState('')
  const mayAct = ops.isQa && ops.can(flow.qaApprover)
  const version = flow.planVersions.at(-1)?.version ?? 1

  const decide = (choice: 'Accepted' | 'Rejected' | 'Modification requested') => {
    if (choice !== 'Accepted' && !comment.trim()) return toast.error('Comments are required to reject or request modification.')
    const step = choice === 'Accepted' ? ESIGN.change.planAccept : choice === 'Rejected' ? ESIGN.change.planReject : ESIGN.change.planModify
    ops.sign(step, {
      destructive: choice === 'Rejected',
      onSigned: (sig, extra) => {
        const text = [comment, extra].filter(Boolean).join(' · ')
        const stamp = (f: ChangeFlow) => f.planVersions.map((v, i) => (i === f.planVersions.length - 1 ? { ...v, decision: choice, decidedBy: ops.signer.name, comment: text } : v))
        ops.commit({
          action: `Action plan v${version} ${choice.toLowerCase()} by QA`,
          to: choice === 'Accepted' ? 'Action Plan Approved' : 'Action Plan Modification Required',
          detail: text,
          signatureId: sig.id,
          decision: { stage: 'Action plan approval', decision: choice === 'Accepted' ? 'Accepted' : choice, comment: text },
          update: (f) => ({ ...f, planVersions: stamp(f), actions: choice === 'Accepted' ? f.actions.map((a) => ({ ...a, approved: true })) : f.actions }),
        })
        toast.success(choice === 'Accepted' ? 'Action plan approved – implementation can begin' : 'Action plan returned to owner')
      },
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <StatusBadge tone="warning">Pending QA Action Plan Approval</StatusBadge>
        <span className="text-xs text-muted-foreground">Version {version} is locked against editing while under review.</span>
      </div>
      <PlanTable actions={flow.actions} />
      <h3 className="text-sm font-semibold">Department comments</h3>
      <DeptReviewSummary flow={flow} />
      <h3 className="text-sm font-semibold">Previous QA comments and plan versions</h3>
      <DecisionLog flow={flow} stage={['QA review', 'Action plan approval']} empty={<p className="text-xs text-muted-foreground">None.</p>} />
      <PlanVersions flow={flow} />
      {mayAct ? (
        <>
          <Field>
            <FieldLabel htmlFor="plan-comment">QA comments</FieldLabel>
            <Textarea id="plan-comment" rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Required to reject or request modification" />
          </Field>
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="outline" onClick={() => decide('Modification requested')}>
              Request modification
            </Button>
            <Button variant="destructive" onClick={() => decide('Rejected')}>
              Reject action plan
            </Button>
            <Button onClick={() => decide('Accepted')}>Accept action plan</Button>
          </div>
        </>
      ) : (
        <p className="text-xs text-muted-foreground">Awaiting QA approver {flow.qaApprover}. Switch to the QA Manager persona to act.</p>
      )}
    </div>
  )
}
