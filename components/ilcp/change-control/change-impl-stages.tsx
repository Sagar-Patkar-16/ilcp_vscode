'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import { CC_IMPACT_CATEGORIES, implementationStatus, IMPL_STATUSES, type CcAction, type ChangeFlow, type Effectiveness, type ImplStatus } from '@/lib/change-flow'
import { ESIGN, REVIEWER_POOL } from '@/lib/esign-catalog'
import { DEMO_TODAY, formatDate } from '@/lib/format'
import { AttachmentPicker, ReadValue } from '../qms/qms-ui'
import { SimpleSelect } from '../simple-select'
import { StatusBadge } from '../status-badge'
import { TextField } from './change-sections'
import { DecisionLog, dueLabel, WorkAssignment, type CcOps } from './change-ops'
import { PlanTable } from './change-plan-stages'
import { DeptReviewSummary, RequestSummary } from './change-review-stages'

const today = () => DEMO_TODAY.slice(0, 10)
const OWNER_EDITABLE = ['Not submitted', 'Verification rejected', 'Rework requested']
const verifTone = (v: CcAction['impl']['verification']) => (v === 'Verified' ? 'success' : v === 'Pending verification' ? 'warning' : v === 'Not submitted' ? 'neutral' : 'danger')

function ImplActionCard({ ops, flow, action }: { ops: CcOps; flow: ChangeFlow; action: CcAction }) {
  const [impl, setImpl] = useState(action.impl)
  const [verComment, setVerComment] = useState('')
  const ownerMode = OWNER_EDITABLE.includes(action.impl.verification) && ops.can(action.responsible)
  const verifierMode = action.impl.verification === 'Pending verification' && ops.can(action.verifier)

  const write = (next: CcAction['impl'], opts: { action: string; detail?: string; signatureId?: string }) => {
    const actions = flow.actions.map((a) => (a.id === action.id ? { ...a, impl: next } : a))
    const derived = implementationStatus(actions)
    ops.commit({ ...opts, to: derived === flow.status ? undefined : derived, update: (f) => ({ ...f, actions }) })
  }

  const saveProgress = () => {
    write(impl, { action: `${action.id} progress updated: ${impl.status}`, detail: impl.details })
    toast.success('Progress saved')
  }
  const submit = () => {
    if (impl.status !== 'Completed') return toast.error('Set the implementation status to Completed first.')
    if (!impl.actualDate || !impl.details.trim() || !impl.evidence.length) return toast.error('Add the actual completion date, implementation details and evidence.')
    ops.sign(ESIGN.change.submitImpl, {
      activity: `Submit ${action.id} for verification`,
      onSigned: (sig, comment) => {
        write({ ...impl, verification: 'Pending verification' }, { action: `${action.id} submitted for verification`, detail: comment, signatureId: sig.id })
        toast.success(`${action.id} sent to ${action.verifier} for verification`)
      },
    })
  }
  const verify = (outcome: 'Verified' | 'Verification rejected' | 'Rework requested') => {
    if (outcome !== 'Verified' && !verComment.trim()) return toast.error('Verification comments are required.')
    const step = outcome === 'Verified' ? ESIGN.change.verifyAccept : outcome === 'Rework requested' ? ESIGN.change.verifyRework : ESIGN.change.verifyReject
    ops.sign(step, {
      activity: `${step.activity} – ${action.id}`,
      destructive: outcome === 'Verification rejected',
      onSigned: (sig, extra) => {
        const text = [verComment, extra].filter(Boolean).join(' · ')
        write(
          { ...action.impl, verification: outcome, verificationDate: today(), verificationComments: text, status: outcome === 'Verified' ? 'Completed' : 'In Progress' },
          { action: `${action.id}: ${outcome}`, detail: text, signatureId: sig.id },
        )
        toast.success(outcome === 'Verified' ? `${action.id} verified` : `${action.id} returned to ${action.responsible}`)
      },
    })
  }

  return (
    <li className="flex flex-col gap-4 rounded-lg border p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <span className="font-mono text-xs text-muted-foreground">{action.id}</span>
          <p className="text-sm font-medium text-pretty">{action.description}</p>
        </div>
        <div className="flex gap-2">
          <StatusBadge tone={action.impl.status === 'Completed' ? 'success' : action.impl.status === 'Delayed' ? 'danger' : 'neutral'}>{action.impl.status}</StatusBadge>
          <StatusBadge tone={verifTone(action.impl.verification)}>{action.impl.verification}</StatusBadge>
        </div>
      </div>
      <dl className="grid gap-3 text-sm sm:grid-cols-4">
        <ReadValue label="Responsible" value={action.responsible} />
        <ReadValue label="Planned start" value={dueLabel(action.startDate)} />
        <ReadValue label="Target completion" value={dueLabel(action.targetDate)} />
        <ReadValue label="Verifier" value={action.verifier} />
        <div className="sm:col-span-4">
          <ReadValue label="Verification requirement" value={action.verificationRequirement} />
        </div>
      </dl>

      <WorkAssignment
        ops={ops}
        flow={flow}
        akey={verifierMode || action.impl.verification === 'Pending verification' ? `verify:${action.id}` : `impl:${action.id}`}
        assignee={action.impl.verification === 'Pending verification' ? action.verifier : action.responsible}
        label={action.impl.verification === 'Pending verification' ? `Verification of ${action.id}` : `Implementation of ${action.id}`}
        department={action.department}
        disabled={action.impl.verification === 'Verified'}
        onTransfer={(f, to) => ({
          ...f,
          actions: f.actions.map((a) => (a.id !== action.id ? a : a.impl.verification === 'Pending verification' ? { ...a, verifier: to } : { ...a, responsible: to })),
        })}
      />

      {ownerMode ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {action.impl.verificationComments && (
            <Alert variant="destructive" className="sm:col-span-2">
              <AlertTitle>{action.impl.verification}</AlertTitle>
              <AlertDescription>{action.impl.verificationComments}</AlertDescription>
            </Alert>
          )}
          <Field>
            <FieldLabel htmlFor={`${action.id}-status`}>Implementation status</FieldLabel>
            <SimpleSelect id={`${action.id}-status`} value={impl.status} onChange={(v) => setImpl((s) => ({ ...s, status: v as ImplStatus }))} options={IMPL_STATUSES} placeholder="Select status" />
          </Field>
          <TextField label="Actual completion date" type="date" value={impl.actualDate} onChange={(v) => setImpl((s) => ({ ...s, actualDate: v }))} />
          <TextField className="sm:col-span-2" label="Implementation details" rows={3} value={impl.details} onChange={(v) => setImpl((s) => ({ ...s, details: v }))} />
          <div className="sm:col-span-2">
            <AttachmentPicker label="Attach evidence" value={impl.evidence} onChange={(evidence) => setImpl((s) => ({ ...s, evidence }))} />
          </div>
          <div className="flex flex-wrap justify-end gap-2 sm:col-span-2">
            <Button variant="outline" onClick={saveProgress}>
              Save progress
            </Button>
            <Button onClick={submit}>Submit for verification</Button>
          </div>
        </div>
      ) : (
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <ReadValue label="Actual completion" value={dueLabel(action.impl.actualDate)} />
          <ReadValue label="Evidence" value={action.impl.evidence.join(', ') || '—'} />
          <div className="sm:col-span-2">
            <ReadValue label="Implementation details" value={action.impl.details || '—'} />
          </div>
          {action.impl.verificationDate && <ReadValue label="Verification date" value={formatDate(action.impl.verificationDate)} />}
          {action.impl.verificationComments && <ReadValue label="Verification comments" value={action.impl.verificationComments} />}
        </dl>
      )}

      {verifierMode && (
        <div className="flex flex-col gap-3 border-t pt-4">
          <Field>
            <FieldLabel htmlFor={`${action.id}-vc`}>Verification comments</FieldLabel>
            <Textarea id={`${action.id}-vc`} rows={2} value={verComment} onChange={(e) => setVerComment(e.target.value)} placeholder="Required to reject or request rework" />
          </Field>
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="outline" onClick={() => verify('Rework requested')}>
              Request rework
            </Button>
            <Button variant="destructive" onClick={() => verify('Verification rejected')}>
              Reject verification
            </Button>
            <Button onClick={() => verify('Verified')}>Verify and accept</Button>
          </div>
        </div>
      )}
      {!ownerMode && !verifierMode && action.impl.verification !== 'Verified' && (
        <p className="text-xs text-muted-foreground">
          Awaiting {action.impl.verification === 'Pending verification' ? `verifier ${action.verifier}` : `owner ${action.responsible}`}. Switch persona to act.
        </p>
      )}
    </li>
  )
}

export function ImplementationStage({ ops, flow }: { ops: CcOps; flow: ChangeFlow }) {
  const approved = flow.actions.filter((a) => a.approved)
  const verified = approved.filter((a) => a.impl.verification === 'Verified').length
  const [deviations, setDeviations] = useState(flow.deviationsFromPlan)
  const allDone = flow.status === 'Verification Completed'
  const mayForward = ops.can(flow.owner) || ops.isQa

  const forward = () =>
    ops.sign(ESIGN.change.submitCra, {
      confirmLabel: 'Sign and submit',
      onSigned: (sig, comment) => {
        ops.commit({ action: 'Submitted for change request approval', to: 'Pending Change Request Approval', detail: comment, signatureId: sig.id, update: (f) => ({ ...f, deviationsFromPlan: deviations }) })
        toast.success('Submitted for change request approval')
      },
    })

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        {verified} of {approved.length} approved actions verified. The change request is marked implemented only when every action is completed and verified.
      </p>
      <ul className="flex flex-col gap-4">
        {approved.map((a) => (
          <ImplActionCard key={`${a.id}-${a.impl.verification}-${a.responsible}`} ops={ops} flow={flow} action={a} />
        ))}
      </ul>
      {allDone && mayForward && (
        <div className="flex flex-col gap-3 rounded-lg border border-primary/25 bg-primary/5 p-4">
          <TextField label="Deviations from the approved plan (if any)" rows={2} value={deviations} onChange={setDeviations} hint="Leave blank if implementation followed the plan." />
          <div className="flex justify-end">
            <Button onClick={forward}>Submit for change request approval</Button>
          </div>
        </div>
      )}
    </div>
  )
}

function ImplementationRecord({ flow }: { flow: ChangeFlow }) {
  return (
    <ul className="flex flex-col gap-2 text-sm">
      {flow.actions
        .filter((a) => a.approved)
        .map((a) => (
          <li key={a.id} className="rounded-md border p-2">
            <span className="font-mono text-xs">{a.id}</span> {a.description}
            <span className="block text-xs text-muted-foreground">
              {a.impl.status} {dueLabel(a.impl.actualDate)} · {a.impl.details || 'No details'} · evidence: {a.impl.evidence.join(', ') || '—'}
            </span>
            <span className="block text-xs text-muted-foreground">
              {a.impl.verification} by {a.verifier} {a.impl.verificationDate ? formatDate(a.impl.verificationDate) : ''} {a.impl.verificationComments && `– ${a.impl.verificationComments}`}
            </span>
          </li>
        ))}
    </ul>
  )
}

export function CraStage({ ops, flow }: { ops: CcOps; flow: ChangeFlow }) {
  const [comment, setComment] = useState('')
  const mayAct = ops.isQa && ops.can(flow.qaApprover)
  const decide = (choice: 'Approved' | 'Rejected' | 'Additional action required') => {
    if (choice !== 'Approved' && !comment.trim()) return toast.error('QA comments are required for this decision.')
    const step = choice === 'Approved' ? ESIGN.change.craApprove : choice === 'Rejected' ? ESIGN.change.craReject : ESIGN.change.craMoreAction
    ops.sign(step, {
      destructive: choice === 'Rejected',
      onSigned: (sig, extra) => {
        const text = [comment, extra].filter(Boolean).join(' · ')
        ops.commit({
          action: `Change request approval: ${choice}`,
          to: choice === 'Approved' ? 'Change Request Approved' : choice === 'Rejected' ? 'Rejected' : 'Action Plan Modification Required',
          detail: text,
          signatureId: sig.id,
          decision: { stage: 'Change request approval', decision: choice, comment: text },
        })
        toast.success(choice === 'Approved' ? 'Change request approved' : `Recorded: ${choice}`)
      },
    })
  }
  return (
    <div className="flex flex-col gap-4">
      <WorkAssignment ops={ops} flow={flow} akey="cra" assignee={flow.qaApprover} label="Change request approval" department="Quality Assurance" onTransfer={(f, to) => ({ ...f, qaApprover: to })} />
      <RequestSummary flow={flow} />
      <h3 className="text-sm font-semibold">Department and QA reviews</h3>
      <DeptReviewSummary flow={flow} />
      <DecisionLog flow={flow} stage={['QA review', 'Action plan approval']} />
      <h3 className="text-sm font-semibold">Approved action plan, implementation and verification</h3>
      <ImplementationRecord flow={flow} />
      <ReadValue label="Deviations from the approved plan" value={flow.deviationsFromPlan || 'None reported'} />
      {mayAct ? (
        <>
          <Field>
            <FieldLabel htmlFor="cra-comment">QA comments</FieldLabel>
            <Textarea id="cra-comment" rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Required to reject or request additional action" />
          </Field>
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="outline" onClick={() => decide('Additional action required')}>
              Request additional action
            </Button>
            <Button variant="destructive" onClick={() => decide('Rejected')}>
              Reject
            </Button>
            <Button onClick={() => decide('Approved')}>Approve change request</Button>
          </div>
        </>
      ) : (
        <p className="text-xs text-muted-foreground">Awaiting QA approver {flow.qaApprover}.</p>
      )}
    </div>
  )
}

export function EffectivenessPlanStage({ ops, flow }: { ops: CcOps; flow: ChangeFlow }) {
  const [e, setE] = useState<Effectiveness>(flow.effectiveness)
  const p = (k: keyof Effectiveness) => (v: string) => setE((s) => ({ ...s, [k]: v }))
  const mayAct = ops.can(flow.owner) || ops.isQa

  const submit = () => {
    if (!e.required) return toast.error('State whether an effectiveness check is required.')
    if (e.required === 'Yes') {
      if (!e.criteria.trim() || !e.method.trim() || !e.date || !e.evaluator) return toast.error('Enter criteria, method, check date and evaluator.')
      ops.sign(ESIGN.change.effAssign, {
        activity: `Assign effectiveness check to ${e.evaluator}`,
        onSigned: (sig, comment) => {
          ops.commit({ action: `Effectiveness check assigned to ${e.evaluator}`, to: 'Pending Effectiveness Check', detail: comment, signatureId: sig.id, update: (f) => ({ ...f, effectiveness: { ...e, outcome: '' } }) })
          toast.success('Effectiveness check assigned')
        },
      })
    } else {
      if (e.noJustification.trim().length < 10) return toast.error('Justify why no effectiveness check is required.')
      ops.sign(ESIGN.change.effNotRequired, {
        onSigned: (sig) => {
          ops.commit({ action: 'Effectiveness check not required – sent to QA', to: 'Effectiveness Review', detail: e.noJustification, signatureId: sig.id, update: (f) => ({ ...f, effectiveness: e }) })
          toast.success('Decision routed to QA for review')
        },
      })
    }
  }

  if (!mayAct) return <p className="text-sm text-muted-foreground">Waiting for {flow.owner} to plan the effectiveness check.</p>
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field className="sm:col-span-2">
        <FieldLabel htmlFor="eff-req">Effectiveness check required?</FieldLabel>
        <SimpleSelect id="eff-req" value={e.required} onChange={(v) => setE((s) => ({ ...s, required: v as Effectiveness['required'] }))} options={['Yes', 'No']} placeholder="Select" />
      </Field>
      {e.required === 'Yes' && (
        <>
          <TextField label="Effectiveness criteria" rows={2} value={e.criteria} onChange={p('criteria')} />
          <TextField label="Verification method" rows={2} value={e.method} onChange={p('method')} />
          <TextField label="Effectiveness check date" type="date" value={e.date} onChange={p('date')} />
          <Field>
            <FieldLabel htmlFor="eff-evaluator">Assigned evaluator</FieldLabel>
            <SimpleSelect id="eff-evaluator" value={e.evaluator} onChange={p('evaluator')} options={REVIEWER_POOL} placeholder="Select evaluator" />
          </Field>
        </>
      )}
      {e.required === 'No' && <TextField className="sm:col-span-2" label="Justification for no effectiveness check" rows={3} value={e.noJustification} onChange={p('noJustification')} />}
      <div className="flex justify-end sm:col-span-2">
        <Button onClick={submit}>{e.required === 'No' ? 'Send decision to QA' : 'Assign effectiveness check'}</Button>
      </div>
    </div>
  )
}

export function EffectivenessEvalStage({ ops, flow }: { ops: CcOps; flow: ChangeFlow }) {
  const [e, setE] = useState<Effectiveness>(flow.effectiveness)
  const p = (k: keyof Effectiveness) => (v: string) => setE((s) => ({ ...s, [k]: v }))
  const mayAct = ops.can(e.evaluator)
  const submit = () => {
    if (!e.outcome || !e.results.trim() || !e.conclusion.trim() || !e.evidence.length) return toast.error('Enter results, conclusion, outcome and supporting evidence.')
    ops.sign(ESIGN.change.effSubmit, {
      onSigned: (sig) => {
        ops.commit({ action: `Effectiveness check completed: ${e.outcome}`, to: 'Effectiveness Review', detail: e.conclusion, signatureId: sig.id, decision: { stage: 'Effectiveness check', decision: e.outcome, comment: e.conclusion }, update: (f) => ({ ...f, effectiveness: e }) })
        toast.success('Effectiveness result submitted to QA')
      },
    })
  }
  return (
    <div className="flex flex-col gap-4">
      <WorkAssignment ops={ops} flow={flow} akey="eff" assignee={flow.effectiveness.evaluator} label="Effectiveness check" onTransfer={(f, to) => ({ ...f, effectiveness: { ...f.effectiveness, evaluator: to } })} />
      <dl className="grid gap-3 text-sm sm:grid-cols-3">
        <ReadValue label="Criteria" value={e.criteria} />
        <ReadValue label="Method" value={e.method} />
        <ReadValue label="Check date" value={dueLabel(e.date)} />
      </dl>
      {mayAct ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Evaluation results" rows={3} value={e.results} onChange={p('results')} />
          <TextField label="Observations" rows={3} value={e.observations} onChange={p('observations')} />
          <TextField label="Conclusion" rows={2} value={e.conclusion} onChange={p('conclusion')} />
          <Field>
            <FieldLabel htmlFor="eff-outcome">Outcome</FieldLabel>
            <SimpleSelect id="eff-outcome" value={e.outcome} onChange={(v) => setE((s) => ({ ...s, outcome: v as Effectiveness['outcome'] }))} options={['Effective', 'Not effective']} placeholder="Select outcome" />
          </Field>
          <div className="sm:col-span-2">
            <AttachmentPicker label="Attach supporting evidence" value={e.evidence} onChange={(evidence) => setE((s) => ({ ...s, evidence }))} />
          </div>
          <div className="flex justify-end sm:col-span-2">
            <Button onClick={submit}>Sign and submit result</Button>
          </div>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">Awaiting evaluator {e.evaluator}. Switch persona to act.</p>
      )}
    </div>
  )
}

export function EffectivenessReviewStage({ ops, flow }: { ops: CcOps; flow: ChangeFlow }) {
  const e = flow.effectiveness
  const [comment, setComment] = useState('')
  const notEffective = e.required === 'Yes' && e.outcome === 'Not effective'
  const act = (choice: 'Accept' | 'Reassess' | 'Additional action') => {
    if (choice !== 'Accept' && !comment.trim()) return toast.error('QA comments are required.')
    ops.sign(choice === 'Accept' ? ESIGN.change.effQaAccept : ESIGN.change.effQaReassess, {
      activity: choice === 'Additional action' ? 'Not effective – require further action' : undefined,
      onSigned: (sig, extra) => {
        const text = [comment, extra].filter(Boolean).join(' · ')
        const to = choice === 'Accept' ? 'Pending Closure' : choice === 'Additional action' ? 'Action Plan Modification Required' : e.required === 'Yes' ? 'Pending Effectiveness Check' : 'Change Request Approved'
        ops.commit({ action: `QA effectiveness review: ${choice}`, to, detail: text, signatureId: sig.id, decision: { stage: 'Effectiveness check', decision: choice === 'Accept' ? 'QA accepted' : choice === 'Reassess' ? 'Reassessment requested' : 'Additional action required', comment: text } })
        toast.success('QA decision recorded')
      },
    })
  }
  return (
    <div className="flex flex-col gap-4">
      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        <ReadValue label="Effectiveness check required" value={e.required} />
        {e.required === 'No' ? (
          <ReadValue label="Justification" value={e.noJustification} />
        ) : (
          <>
            <ReadValue label="Outcome" value={<StatusBadge tone={e.outcome === 'Effective' ? 'success' : 'danger'}>{e.outcome}</StatusBadge>} />
            <ReadValue label="Results" value={e.results} />
            <ReadValue label="Observations" value={e.observations || '—'} />
            <ReadValue label="Conclusion" value={e.conclusion} />
            <ReadValue label="Evidence" value={e.evidence.join(', ')} />
          </>
        )}
      </dl>
      {notEffective && (
        <Alert variant="destructive">
          <AlertTitle>Change not effective</AlertTitle>
          <AlertDescription>Normal closure is blocked. Request a reassessment or require further action through the action plan.</AlertDescription>
        </Alert>
      )}
      {ops.isQa ? (
        <>
          <Field>
            <FieldLabel htmlFor="eff-qa">QA comments</FieldLabel>
            <Textarea id="eff-qa" rows={2} value={comment} onChange={(ev) => setComment(ev.target.value)} />
          </Field>
          <div className="flex flex-wrap justify-end gap-2">
            {notEffective && (
              <Button variant="outline" onClick={() => act('Additional action')}>
                Require further action
              </Button>
            )}
            <Button variant="outline" onClick={() => act('Reassess')}>
              Request reassessment
            </Button>
            {!notEffective && <Button onClick={() => act('Accept')}>Accept and move to closure</Button>}
          </div>
        </>
      ) : (
        <p className="text-xs text-muted-foreground">Awaiting QA review of the effectiveness decision.</p>
      )}
    </div>
  )
}

export function ClosureSummary({ flow }: { flow: ChangeFlow }) {
  const yes = CC_IMPACT_CATEGORIES.filter((c) => flow.impacts[c].impact === 'Yes')
  const last = (stage: string) => flow.decisions.filter((d) => d.stage === stage).at(-1)
  const approved = flow.actions.filter((a) => a.approved)
  const plan = flow.planVersions.findLast((v) => v.decision === 'Accepted')
  const rows: [string, string][] = [
    ['Existing system', flow.existing.description],
    ['Proposed change', `${flow.proposed.title} – ${flow.proposed.proposedState || flow.proposed.detail}`],
    ['Justification', flow.justification.reason],
    ['Impact assessment', `${yes.length ? `Impacted: ${yes.join(', ')}.` : 'No impacted categories.'} ${flow.impactConclusion}`],
    ['Impacted departments', flow.departments.map((d) => d.department).join(', ') || '—'],
    ['Department reviews', flow.departments.map((d) => `${d.department}: ${d.status}`).join(' · ') || '—'],
    ['QA reviewer', last('QA review') ? `${last('QA review')!.decision} by ${last('QA review')!.by}` : '—'],
    ['Action plan', `${approved.length} approved action item${approved.length === 1 ? '' : 's'}`],
    ['Action plan approval', plan ? `v${plan.version} accepted by ${plan.decidedBy}` : '—'],
    ['Implementation', `${approved.filter((a) => a.impl.status === 'Completed').length}/${approved.length} completed${flow.deviationsFromPlan ? ` · deviations: ${flow.deviationsFromPlan}` : ''}`],
    ['Verification', `${approved.filter((a) => a.impl.verification === 'Verified').length}/${approved.length} verified`],
    ['Change request approval', last('Change request approval') ? `${last('Change request approval')!.decision} by ${last('Change request approval')!.by}` : '—'],
    ['Effectiveness check', flow.effectiveness.required === 'No' ? `Not required – ${flow.effectiveness.noJustification}` : flow.effectiveness.outcome ? `${flow.effectiveness.outcome} – ${flow.effectiveness.conclusion}` : '—'],
  ]
  return (
    <ol className="flex flex-col divide-y rounded-lg border">
      {rows.map(([k, v], i) => (
        <li key={k} className="flex gap-3 p-3 text-sm">
          <span className="w-5 shrink-0 text-xs tabular-nums text-muted-foreground">{i + 1}</span>
          <div className="min-w-0">
            <span className="font-medium">{k}</span>
            <p className="text-pretty text-muted-foreground">{v || '—'}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

export function ClosureStage({ ops, flow }: { ops: CcOps; flow: ChangeFlow }) {
  const close = () =>
    ops.sign(ESIGN.change.close, {
      confirmLabel: 'Sign and close',
      onSigned: (sig, comment) => {
        ops.commit({ action: 'Change request closed', to: 'Closed', detail: comment, signatureId: sig.id, decision: { stage: 'Closure', decision: 'Closed', comment } })
        toast.success(`${flow.id} closed`, { description: 'Workflow records are now read-only.' })
      },
    })
  return (
    <div className="flex flex-col gap-4">
      <ClosureSummary flow={flow} />
      {flow.linkedSample && <p className="text-xs text-muted-foreground">Linked sample {flow.linkedSample.id} stays linked after closure. Sample fields change only through the controlled update in Sample Management.</p>}
      {ops.isQa ? (
        <div className="flex justify-end">
          <Button onClick={close}>Close change request</Button>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">Awaiting final QA closure.</p>
      )}
    </div>
  )
}
