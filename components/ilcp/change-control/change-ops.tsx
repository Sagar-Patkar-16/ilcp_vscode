'use client'

import { useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { ArrowRightLeft, CheckCheck, UserRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { newAssignment, pushHistory, updateFlow, type ChangeFlow, type CcStatus } from '@/lib/change-flow'
import { ESIGN, reviewersFor, type EsignStep } from '@/lib/esign-catalog'
import { formatDate } from '@/lib/format'
import { logFlow, newId } from '@/lib/qms-flow'
import type { ChangeRequest } from '@/lib/types'
import { EsignModal, useSigner, type EsignRequest } from '../qms/esign-modal'
import { AssignmentHistory, fmtDateTime } from '../qms/qms-ui'
import { StatusBadge } from '../status-badge'

type SignOptions = Omit<EsignRequest, 'recordId' | 'reasons' | 'activity' | 'module'> & { activity?: string }

export interface CommitOptions {
  action: string
  to?: CcStatus
  detail?: string
  signatureId?: string
  /** Records a stage decision in the decision log shown on review tabs. */
  decision?: { stage: string; decision: string; comment: string }
  update?: (f: ChangeFlow) => ChangeFlow
}

export function useCcOps(change: ChangeRequest, flow: ChangeFlow) {
  const signer = useSigner()
  const [request, setRequest] = useState<EsignRequest | null>(null)
  const isQa = signer.canSign && (signer.role === 'QA Manager' || signer.role === 'Super Admin')
  /** The named person (or a Super Admin) can act; read-only roles never can. */
  const can = (name?: string) => signer.canSign && Boolean(name) && (signer.name === name || signer.role === 'Super Admin')

  const commit = ({ action, to, detail, signatureId, decision, update }: CommitOptions) => {
    updateFlow(change, (f) => {
      let next = update ? update(f) : f
      if (to) next = { ...next, status: to }
      if (decision)
        next = {
          ...next,
          decisions: [...next.decisions, { id: newId('DC'), ...decision, by: signer.name, at: new Date().toISOString(), signatureId: signatureId ?? '' }],
        }
      return next
    })
    logFlow({ recordId: flow.id, user: signer.name, role: signer.role, action, detail: detail || undefined, fromStatus: to && to !== flow.status ? flow.status : undefined, toStatus: to && to !== flow.status ? to : undefined, signatureId })
  }

  const sign = (step: EsignStep, opts: SignOptions) => setRequest({ ...step, ...opts, activity: opts.activity ?? step.activity, recordId: flow.id })

  const modal = <EsignModal request={request} onClose={() => setRequest(null)} />
  return { signer, isQa, can, commit, sign, modal }
}

export type CcOps = ReturnType<typeof useCcOps>

/**
 * Accept / transfer control for one work item. The assignee lives on the underlying
 * record (reviewer, action owner, verifier...); this stores status and history.
 */
export function WorkAssignment({
  ops,
  flow,
  akey,
  assignee,
  label,
  department,
  onTransfer,
  disabled,
}: {
  ops: CcOps
  flow: ChangeFlow
  akey: string
  assignee: string
  label: string
  department?: string
  onTransfer: (f: ChangeFlow, to: string) => ChangeFlow
  disabled?: boolean
}) {
  const record = flow.assignments[akey]
  const status = record && record.assignee === assignee ? record.status : 'Assigned'
  const mayTransfer = !disabled && (ops.can(assignee) || ops.isQa)

  const accept = () =>
    ops.sign(ESIGN.change.accept, {
      activity: `Accept work – ${label}`,
      confirmLabel: 'Sign and accept',
      onSigned: (sig) => {
        ops.commit({
          action: `Work accepted – ${label}`,
          signatureId: sig.id,
          update: (f) => {
            const base = f.assignments[akey]?.assignee === assignee ? f.assignments[akey] : newAssignment(assignee, 'System', department)
            return { ...f, assignments: { ...f.assignments, [akey]: { ...base, status: 'Accepted', history: pushHistory(base, { by: ops.signer.name, action: 'Accepted', to: ops.signer.name, signatureId: sig.id }) } } }
          },
        })
        toast.success('Work accepted')
      },
    })

  const transfer = () =>
    ops.sign(ESIGN.change.transfer, {
      activity: `Transfer work – ${label}`,
      confirmLabel: 'Sign and transfer',
      commentLabel: 'Transfer reason and comments',
      commentRequired: true,
      selectPerson: { label: 'Transfer to', options: reviewersFor(assignee) },
      extra: (
        <dl className="grid grid-cols-2 gap-3 rounded-lg border bg-muted/40 p-3 text-sm">
          <div>
            <dt className="text-xs text-muted-foreground">Current assigned user</dt>
            <dd className="font-medium">{assignee || 'Unassigned'}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Work item</dt>
            <dd className="font-medium">{label}</dd>
          </div>
        </dl>
      ),
      onSigned: (sig, comment, to) => {
        if (!to) return toast.error('Select the user to transfer to.')
        ops.commit({
          action: `Work transferred – ${label}`,
          detail: `${assignee} → ${to}. Reason: ${comment}`,
          signatureId: sig.id,
          update: (f) => {
            const base = f.assignments[akey] ?? newAssignment(assignee, 'System', department)
            const moved = onTransfer(f, to)
            return {
              ...moved,
              assignments: { ...moved.assignments, [akey]: { ...base, assignee: to, status: 'Transferred', history: pushHistory(base, { by: ops.signer.name, action: 'Transferred', from: assignee, to, reason: comment, signatureId: sig.id }) } },
            }
          },
        })
        toast.success(`Work transferred to ${to}`)
      },
    })

  return (
    <div className="flex flex-col gap-2 rounded-lg border bg-muted/30 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2 text-sm">
          <UserRound className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <span className="truncate">
            <span className="text-muted-foreground">Assigned to </span>
            <span className="font-medium">{assignee || 'Unassigned'}</span>
          </span>
          <StatusBadge tone={status === 'Accepted' ? 'success' : status === 'Transferred' ? 'info' : 'neutral'}>{status}</StatusBadge>
        </div>
        {!disabled && (
          <div className="flex gap-2">
            {ops.can(assignee) && status !== 'Accepted' && (
              <Button size="sm" variant="outline" onClick={accept}>
                <CheckCheck data-icon="inline-start" />
                Accept work
              </Button>
            )}
            {mayTransfer && (
              <Button size="sm" variant="ghost" onClick={transfer}>
                <ArrowRightLeft data-icon="inline-start" />
                Transfer work
              </Button>
            )}
          </div>
        )}
      </div>
      {record && record.history.length > 0 && <AssignmentHistory history={record.history} />}
    </div>
  )
}

export function DecisionLog({ flow, stage, empty }: { flow: ChangeFlow; stage: string | string[]; empty?: ReactNode }) {
  const stages = Array.isArray(stage) ? stage : [stage]
  const items = flow.decisions.filter((d) => stages.includes(d.stage))
  if (!items.length) return empty ? <>{empty}</> : null
  return (
    <ol className="flex flex-col gap-3">
      {[...items].reverse().map((d) => (
        <li key={d.id} className="flex flex-col gap-1 rounded-lg border p-3 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge tone={/reject|not effective/i.test(d.decision) ? 'danger' : /modif|clarif|additional|rework|reassess|return/i.test(d.decision) ? 'warning' : 'success'}>{d.decision}</StatusBadge>
            <span className="text-xs text-muted-foreground">
              {d.stage} · {d.by} · {fmtDateTime(d.at)}
            </span>
          </div>
          {d.comment && <p className="text-pretty">{d.comment}</p>}
          {d.signatureId && <p className="font-mono text-[11px] text-muted-foreground">E-signature {d.signatureId}</p>}
        </li>
      ))}
    </ol>
  )
}

export const dueLabel = (d?: string) => (d ? formatDate(d) : '—')
