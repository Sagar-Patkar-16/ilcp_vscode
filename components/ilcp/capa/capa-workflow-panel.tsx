'use client'

import { useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { Check, Circle, CircleDot, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import type { Capa } from '@/lib/types'
import { getPlan, logFlow, newId, updatePlan, useQmsFlow, type ActionDetail, type CapaPlan, type ImplementationRecord, type ImplementationStatus } from '@/lib/qms-flow'
import { useWorkspace } from '../workspace-store'
import { SimpleSelect } from '../simple-select'
import { StatusBadge } from '../status-badge'
import { EsignModal, useSigner, type EsignRequest } from '../qms/esign-modal'
import { ESIGN } from '@/lib/esign-catalog'
import { AttachmentPicker, ReadValue, Section, fmtDateTime } from '../qms/qms-ui'

const IMPL_STATUSES: ImplementationStatus[] = ['Not started', 'In progress', 'Completed']

function ActionSummary({ title, a }: { title: string; a: ActionDetail }) {
  if (!a.description.trim()) return null
  return (
    <div className="flex flex-col gap-3 rounded-lg border p-4">
      <h4 className="text-sm font-semibold">{title}</h4>
      <dl className="grid gap-3 sm:grid-cols-2">
        <ReadValue label="Description" value={a.description} />
        <ReadValue label="Measures" value={a.measures} />
        <ReadValue label="Steps" value={<span className="whitespace-pre-line">{a.steps || '—'}</span>} />
        <ReadValue label="Expected outcome" value={a.outcome} />
        <ReadValue label="Responsible" value={a.owner} />
        <ReadValue label="Target date" value={a.targetDate} />
      </dl>
      {a.attachments.length > 0 && <p className="text-xs text-muted-foreground">Attachments: {a.attachments.join(', ')}</p>}
    </div>
  )
}

function ImplementationFields({ prefix, value, onChange, disabled }: { prefix: string; value: ImplementationRecord; onChange: (v: ImplementationRecord) => void; disabled: boolean }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor={`${prefix}-status`}>Implementation status</FieldLabel>
          <SimpleSelect id={`${prefix}-status`} value={value.status} onChange={(v) => onChange({ ...value, status: v as ImplementationStatus })} options={IMPL_STATUSES} placeholder="Select status" disabled={disabled} />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${prefix}-date`}>Actual completion date</FieldLabel>
          <Input id={`${prefix}-date`} type="date" value={value.actualDate} disabled={disabled} onChange={(e) => onChange({ ...value, actualDate: e.target.value })} />
        </Field>
      </div>
      <Field>
        <FieldLabel htmlFor={`${prefix}-details`}>What was implemented</FieldLabel>
        <Textarea id={`${prefix}-details`} rows={2} value={value.details} disabled={disabled} onChange={(e) => onChange({ ...value, details: e.target.value })} />
      </Field>
      <AttachmentPicker label="Attach evidence" value={value.attachments} disabled={disabled} onChange={(attachments) => onChange({ ...value, attachments })} />
    </div>
  )
}

export function CapaWorkflowPanel({ capa }: { capa: Capa }) {
  const flow = useQmsFlow()
  const signer = useSigner()
  const { transitionCapa, completeCapaAction } = useWorkspace()
  const [esign, setEsign] = useState<EsignRequest | null>(null)
  const plan = getPlan(flow, capa.id)
  if (!plan || capa.status === 'Cancelled') return null

  const id = capa.id
  const o = plan.ownership
  const chain = [...o.reviewers.map((r, n) => ({ stage: `Reviewer ${n + 1}`, person: r })), { stage: 'QA approval', person: o.qaApprover }]
  const current = capa.status === 'Plan approval' ? chain[plan.reviewStep] : undefined
  const isAdmin = signer.role === 'Super Admin'
  const canReview = Boolean(current && (current.person === signer.name || isAdmin))
  const isOwner = signer.name === o.capaOwner || isAdmin
  const canImplement = capa.status === 'Implementation' && (signer.name === o.actionOwner || signer.name === plan.corrective.owner || signer.name === plan.preventive.owner || isOwner)
  const canVerify = capa.status === 'Effectiveness check' && (signer.name === o.qaApprover || signer.role === 'QA Manager' || isAdmin)
  const hasPreventive = Boolean(plan.preventive.description.trim())
  const up = (fn: (p: CapaPlan) => CapaPlan) => updatePlan(id, fn)
  const lastReturn = [...plan.decisions].reverse().find((d) => d.decision !== 'Approved')

  const decide = (approve: boolean) => {
    if (!current) return
    const isFinalQa = plan.reviewStep >= chain.length - 1 && /qa/i.test(current.stage)
    setEsign({
      ...(approve ? (isFinalQa ? ESIGN.capa.qaApprove : ESIGN.capa.reviewApprove) : ESIGN.capa.reviewReturn),
      recordId: id,
      activity: `${current.stage}: ${approve ? 'complete review of' : 'return'} CAPA plan`,
      destructive: !approve,
      commentLabel: approve ? 'Review comment' : 'Changes required',
      commentRequired: !approve,
      confirmLabel: approve ? 'Sign and approve' : 'Sign and return',
      onSigned: (sig, comment) => {
        const last = plan.reviewStep >= chain.length - 1
        up((p) => ({
          ...p,
          reviewStep: approve ? p.reviewStep + 1 : 0,
          decisions: [...p.decisions, { id: newId('RD'), stage: current.stage, reviewer: signer.name, decision: approve ? 'Approved' : 'Changes requested', comment, at: sig.at, signatureId: sig.id }],
        }))
        if (!approve) transitionCapa(id, 'return-plan', comment)
        else if (last) transitionCapa(id, 'approve-plan', comment)
        logFlow({
          recordId: id,
          user: signer.name,
          role: signer.role,
          action: `${current.stage} ${approve ? 'approved' : 'requested changes'}`,
          detail: comment || (approve && !last ? `Routed to ${chain[plan.reviewStep + 1].stage}: ${chain[plan.reviewStep + 1].person}` : undefined),
          fromStatus: 'Plan approval',
          toStatus: !approve ? 'Draft' : last ? 'Implementation' : 'Plan approval',
          signatureId: sig.id,
        })
        toast.success(!approve ? 'Returned to the CAPA owner' : last ? 'Plan approved. Implementation can start.' : `Sent to ${chain[plan.reviewStep + 1].person}`)
      },
    })
  }

  const resubmit = () =>
    setEsign({
      ...ESIGN.capa.resubmit,
      recordId: id,
      confirmLabel: 'Sign and submit',
      onSigned: (sig, comment) => {
        up((p) => ({ ...p, reviewStep: 0 }))
        transitionCapa(id, 'submit-plan', comment)
        logFlow({ recordId: id, user: signer.name, role: signer.role, action: 'CAPA resubmitted for review', detail: comment || undefined, fromStatus: 'Draft', toStatus: 'Plan approval', signatureId: sig.id })
        toast.success(`Sent to ${chain[0].person}`)
      },
    })

  const implDone = (r: ImplementationRecord) => r.status === 'Completed' && Boolean(r.actualDate) && Boolean(r.details.trim())
  const completeImplementation = () => {
    if (!implDone(plan.implementation.corrective) || (hasPreventive && !implDone(plan.implementation.preventive))) {
      toast.error('Mark each action Completed with an actual date and details first.')
      return
    }
    setEsign({
      ...ESIGN.capa.implementation,
      recordId: id,
      confirmLabel: 'Sign and confirm',
      onSigned: (sig) => {
        capa.actions.filter((a) => !a.completedOn).forEach((a) => completeCapaAction(id, a.id))
        transitionCapa(id, 'start-effectiveness', '')
        up((p) => ({ ...p, effectiveness: { ...p.effectiveness, status: 'Under review' } }))
        logFlow({ recordId: id, user: signer.name, role: signer.role, action: 'Implementation completed', fromStatus: 'Implementation', toStatus: 'Effectiveness check', signatureId: sig.id })
        toast.success('Sent for effectiveness check')
      },
    })
  }

  const verify = (effective: boolean) => {
    if (!plan.effectiveness.evidence.trim()) {
      toast.error('Record the evidence reviewed before deciding.')
      return
    }
    setEsign({
      ...(effective ? ESIGN.capa.effective : ESIGN.capa.notEffective),
      recordId: id,
      destructive: !effective,
      commentLabel: effective ? 'Closure comment' : 'Why it was not effective',
      commentRequired: !effective,
      confirmLabel: effective ? 'Sign and close' : 'Sign and reopen',
      onSigned: (sig, comment) => {
        up((p) => ({
          ...p,
          effectiveness: { ...p.effectiveness, status: effective ? 'Effective' : 'Not effective', outcome: comment || p.effectiveness.outcome },
          implementation: effective ? p.implementation : { corrective: { ...p.implementation.corrective, status: 'In progress' }, preventive: { ...p.implementation.preventive, status: hasPreventive ? 'In progress' : p.implementation.preventive.status } },
        }))
        transitionCapa(id, effective ? 'confirm-effective' : 'not-effective', comment)
        logFlow({ recordId: id, user: signer.name, role: signer.role, action: effective ? 'CAPA verified effective' : 'CAPA not effective', detail: comment || undefined, fromStatus: 'Effectiveness check', toStatus: effective ? 'Closed' : 'Implementation', signatureId: sig.id })
        toast.success(effective ? `${id} closed` : 'Returned to implementation')
      },
    })
  }

  const eff = plan.effectiveness
  const approved = ['Implementation', 'Effectiveness check', 'Closed'].includes(capa.status)

  return (
    <div className="mb-6 flex flex-col gap-6">
      <Section step={1} title="Plan" description={`Initiated ${plan.initiatedOn || '—'}${plan.department ? ` · ${plan.department}` : ''}`} status={plan.linkedDeviation ? <Link className="text-sm font-medium text-primary underline-offset-4 hover:underline" href={`/quality/deviations/${plan.linkedDeviation}`}>{plan.linkedDeviation}</Link> : undefined}>
        <div className="flex flex-col gap-4">
          <ActionSummary title="Corrective action" a={plan.corrective} />
          <ActionSummary title="Preventive action" a={plan.preventive} />
          <dl className="grid gap-3 sm:grid-cols-4">
            <ReadValue label="CAPA owner" value={o.capaOwner} />
            <ReadValue label="Action owner" value={o.actionOwner} />
            <ReadValue label="QA approver" value={o.qaApprover} />
            <ReadValue label="Target completion" value={o.targetDate} />
          </dl>
        </div>
      </Section>

      <Section step={2} title="Review and approval" description="Each reviewer signs in order. Requesting changes sends the plan back to the owner." status={<StatusBadge tone={approved ? 'success' : capa.status === 'Plan approval' ? 'warning' : 'neutral'}>{approved ? 'Approved' : capa.status === 'Plan approval' ? `With ${current?.person}` : 'Not submitted'}</StatusBadge>}>
        <div className="flex flex-col gap-4">
          <ol className="flex flex-col gap-2" aria-label="Review chain">
            {chain.map((c, n) => {
              const done = approved || (capa.status === 'Plan approval' && n < plan.reviewStep)
              const active = capa.status === 'Plan approval' && n === plan.reviewStep
              const Icon = done ? Check : active ? CircleDot : Circle
              return (
                <li key={c.stage} className={cn('flex items-center gap-3 rounded-md border px-3 py-2 text-sm', active && 'border-primary bg-primary/5')} aria-current={active ? 'step' : undefined}>
                  <Icon className={cn('size-4 shrink-0', done ? 'text-success' : active ? 'text-primary' : 'text-muted-foreground')} aria-hidden />
                  <span className="w-28 shrink-0 font-medium">{c.stage}</span>
                  <span className="flex-1">{c.person}</span>
                  <span className="text-xs text-muted-foreground">{done ? 'Approved' : active ? 'Pending' : 'Waiting'}</span>
                </li>
              )
            })}
          </ol>

          {canReview && (
            <div className="flex flex-wrap gap-2 rounded-lg border bg-muted/40 p-4">
              <p className="w-full text-sm">You are {current?.stage === 'QA approval' ? 'the QA approver' : current?.stage.toLowerCase()} for this plan.</p>
              <Button onClick={() => decide(true)}>{current?.stage === 'QA approval' ? 'Approve plan' : 'Approve and forward'}</Button>
              <Button variant="outline" onClick={() => decide(false)}>
                Request changes
              </Button>
            </div>
          )}
          {capa.status === 'Plan approval' && !canReview && <p className="text-sm text-muted-foreground">Waiting for {current?.person}. Switch role to act as them.</p>}

          {capa.status === 'Draft' && (
            <div className="flex flex-col gap-3 rounded-lg border bg-muted/40 p-4">
              {lastReturn && (
                <p className="text-sm">
                  <span className="font-medium">{lastReturn.reviewer}</span> requested changes: {lastReturn.comment}
                </p>
              )}
              {isOwner ? (
                <div>
                  <Button onClick={resubmit}>{plan.decisions.length ? 'Resubmit for review' : 'Submit for review'}</Button>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Only the CAPA owner ({o.capaOwner}) can submit this plan.</p>
              )}
            </div>
          )}

          {plan.decisions.length > 0 && (
            <ul className="flex flex-col gap-2 border-t pt-4" aria-label="Review decisions">
              {[...plan.decisions].reverse().map((d) => (
                <li key={d.id} className="flex flex-wrap items-baseline gap-x-2 text-sm">
                  {d.decision === 'Approved' ? <Check className="size-3.5 text-success" aria-hidden /> : <X className="size-3.5 text-destructive" aria-hidden />}
                  <span className="font-medium">{d.stage}</span>
                  <span>
                    {d.reviewer} · {d.decision}
                  </span>
                  <span className="text-xs text-muted-foreground">{fmtDateTime(d.at)}</span>
                  {d.comment && <span className="w-full pl-5 text-muted-foreground">{d.comment}</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </Section>

      {approved && (
        <Section step={3} title="Implementation" description="Evidence that each approved action was carried out." status={<StatusBadge tone={capa.status === 'Implementation' ? 'warning' : 'success'}>{capa.status === 'Implementation' ? 'In progress' : 'Completed'}</StatusBadge>}>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-3 rounded-lg border p-4">
              <h4 className="text-sm font-semibold">Corrective action</h4>
              <ImplementationFields prefix="impl-c" value={plan.implementation.corrective} disabled={!canImplement} onChange={(v) => up((p) => ({ ...p, implementation: { ...p.implementation, corrective: v } }))} />
            </div>
            {hasPreventive && (
              <div className="flex flex-col gap-3 rounded-lg border p-4">
                <h4 className="text-sm font-semibold">Preventive action</h4>
                <ImplementationFields prefix="impl-p" value={plan.implementation.preventive} disabled={!canImplement} onChange={(v) => up((p) => ({ ...p, implementation: { ...p.implementation, preventive: v } }))} />
              </div>
            )}
            {canImplement ? (
              <div className="flex justify-end">
                <Button onClick={completeImplementation}>Confirm implementation complete</Button>
              </div>
            ) : (
              capa.status === 'Implementation' && <p className="text-sm text-muted-foreground">Only the action owner ({o.actionOwner}) or CAPA owner can record implementation.</p>
            )}
          </div>
        </Section>
      )}

      {(capa.status === 'Effectiveness check' || capa.status === 'Closed' || eff.status === 'Not effective') && (
        <Section step={4} title="Effectiveness check" description="Verify the actions achieved the success criteria." status={<StatusBadge tone={eff.status === 'Effective' ? 'success' : eff.status === 'Not effective' ? 'danger' : 'warning'}>{eff.status}</StatusBadge>}>
          <div className="flex flex-col gap-4">
            <dl className="grid gap-3 sm:grid-cols-2">
              <ReadValue label="Success criteria" value={eff.criteria || capa.effectivenessCriteria} />
              <ReadValue label="Verification method" value={eff.method || '—'} />
            </dl>
            <Field>
              <FieldLabel htmlFor="eff-evidence">Evidence reviewed</FieldLabel>
              <Textarea id="eff-evidence" rows={2} value={eff.evidence} disabled={!canVerify} onChange={(e) => up((p) => ({ ...p, effectiveness: { ...p.effectiveness, evidence: e.target.value } }))} />
            </Field>
            <Field>
              <FieldLabel htmlFor="eff-comments">Reviewer comments</FieldLabel>
              <Textarea id="eff-comments" rows={2} value={eff.comments} disabled={!canVerify} onChange={(e) => up((p) => ({ ...p, effectiveness: { ...p.effectiveness, comments: e.target.value } }))} />
            </Field>
            <AttachmentPicker label="Attach evidence" value={eff.attachments} disabled={!canVerify} onChange={(attachments) => up((p) => ({ ...p, effectiveness: { ...p.effectiveness, attachments } }))} />
            {eff.outcome && <ReadValue label="Outcome" value={eff.outcome} />}
            {canVerify && (
              <div className="flex flex-wrap justify-end gap-2">
                <Button variant="outline" onClick={() => verify(false)}>
                  Not effective
                </Button>
                <Button onClick={() => verify(true)}>Effective, close CAPA</Button>
              </div>
            )}
            {capa.status === 'Effectiveness check' && !canVerify && <p className="text-sm text-muted-foreground">Waiting for QA ({o.qaApprover}) to verify effectiveness.</p>}
          </div>
        </Section>
      )}

      <EsignModal request={esign} onClose={() => setEsign(null)} />
    </div>
  )
}
