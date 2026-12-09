'use client'

import Link from 'next/link'
import { useState, type ReactNode } from 'react'
import { FileQuestion, Link2, Lock } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CC_IMPACT_CATEGORIES, CC_STAGES, CC_TONES, currentStageIndex, flowFor, isCcTerminal, useChangeFlowState, type ChangeFlow } from '@/lib/change-flow'
import { ESIGN } from '@/lib/esign-catalog'
import { formatDate } from '@/lib/format'
import type { ChangeRequest } from '@/lib/types'
import { DemoNotice } from '../demo-notice'
import { PageHeader } from '../page-header'
import { CombinedAuditTrail, ReadValue } from '../qms/qms-ui'
import { SeverityBadge, StatusBadge } from '../status-badge'
import { useWorkspace } from '../workspace-store'
import { ClosureStage, ClosureSummary, CraStage, EffectivenessEvalStage, EffectivenessPlanStage, EffectivenessReviewStage, ImplementationStage } from './change-impl-stages'
import { DecisionLog, useCcOps, type CcOps } from './change-ops'
import { ActionPlanStage, PlanApprovalStage, PlanTable, PlanVersions } from './change-plan-stages'
import { DeptCompletedStage, DeptReviewStage, DeptReviewSummary, DraftStage, QaReviewStage, SendForReviewStage } from './change-review-stages'
import { DepartmentsEditor, ExistingSystemEditor, ImpactEditor, JustificationEditor, ProposedChangeEditor } from './change-sections'
import { ChangeStepper } from './change-stepper'

const crumbs = [
  { label: 'Quality management', href: '/quality' },
  { label: 'Change control', href: '/quality/change-control' },
]
const noop = () => {}

function ActiveStage({ ops, flow }: { ops: CcOps; flow: ChangeFlow }) {
  switch (flow.status) {
    case 'Draft':
    case 'Modification Required':
      return <DraftStage ops={ops} flow={flow} />
    case 'Submitted':
      return <SendForReviewStage ops={ops} flow={flow} />
    case 'Department Review':
      return <DeptReviewStage ops={ops} flow={flow} />
    case 'Department Review Completed':
      return <DeptCompletedStage ops={ops} flow={flow} />
    case 'Pending QA Review':
      return <QaReviewStage ops={ops} flow={flow} />
    case 'QA Review Completed':
    case 'Action Plan Draft':
    case 'Action Plan Modification Required':
      return <ActionPlanStage ops={ops} flow={flow} />
    case 'Pending Action Plan Approval':
      return <PlanApprovalStage ops={ops} flow={flow} />
    case 'Action Plan Approved':
    case 'Implementation In Progress':
    case 'Pending Verification':
    case 'Verification Completed':
      return <ImplementationStage ops={ops} flow={flow} />
    case 'Pending Change Request Approval':
      return <CraStage ops={ops} flow={flow} />
    case 'Change Request Approved':
      return <EffectivenessPlanStage ops={ops} flow={flow} />
    case 'Pending Effectiveness Check':
      return <EffectivenessEvalStage ops={ops} flow={flow} />
    case 'Effectiveness Review':
      return <EffectivenessReviewStage ops={ops} flow={flow} />
    case 'Pending Closure':
      return <ClosureStage ops={ops} flow={flow} />
    case 'Closed':
      return (
        <div className="flex flex-col gap-4">
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Lock className="size-4" aria-hidden />
            Closed. All workflow records are read-only; comments, attachments and the audit trail are retained.
          </p>
          <ClosureSummary flow={flow} />
        </div>
      )
    case 'On Hold':
      return <p className="text-sm text-muted-foreground">On hold from &quot;{flow.heldFrom}&quot;. QA can resume the workflow from the header.</p>
    default:
      return <p className="text-sm text-muted-foreground">This change request is {flow.status.toLowerCase()} and no further workflow actions are available.</p>
  }
}

function stageTitle(flow: ChangeFlow) {
  const i = currentStageIndex(flow.status)
  if (i === 0) return 'Steps 1–5 · Existing system to impacted departments'
  if (i < 0) return flow.status
  if (i >= CC_STAGES.length) return 'Workflow complete'
  return `Step ${i + 1} · ${CC_STAGES[i]}`
}

function collectAttachments(flow: ChangeFlow) {
  const rows: { file: string; source: string }[] = []
  const add = (files: string[], source: string) => files.forEach((file) => rows.push({ file, source }))
  add(flow.existing.attachments, 'Existing system')
  add(flow.proposed.attachments, 'Proposed change')
  add(flow.justification.attachments, 'Justification')
  CC_IMPACT_CATEGORIES.forEach((c) => add(flow.impacts[c].attachments, `Impact – ${c}`))
  flow.departments.forEach((d) => add(d.attachments, `${d.department} review`))
  flow.actions.forEach((a) => {
    add(a.attachments, `${a.id} plan`)
    add(a.impl.evidence, `${a.id} implementation evidence`)
  })
  add(flow.effectiveness.evidence, 'Effectiveness check')
  return rows
}

function TabCard({ children, title }: { children: ReactNode; title?: string }) {
  return (
    <Card>
      {title && (
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
      )}
      <CardContent className="flex flex-col gap-4">{children}</CardContent>
    </Card>
  )
}

export function ChangeDetail({ id }: { id: string }) {
  const { changes } = useWorkspace()
  const change = changes.find((c) => c.id === id)
  if (!change) {
    return (
      <>
        <PageHeader breadcrumbs={[...crumbs, { label: id }]} title="Record not found" />
        <Empty className="border border-dashed bg-card py-14">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileQuestion />
            </EmptyMedia>
            <EmptyTitle>No change request with ID {id}</EmptyTitle>
            <EmptyDescription>Records created in an earlier session are not persisted and reset on reload.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button render={<Link href="/quality/change-control" />} nativeButton={false}>
              Back to change control
            </Button>
          </EmptyContent>
        </Empty>
      </>
    )
  }
  return <ChangeRecord change={change} />
}

function ChangeRecord({ change }: { change: ChangeRequest }) {
  const state = useChangeFlowState()
  const flow = flowFor(state, change)
  const ops = useCcOps(change, flow)
  const [tab, setTab] = useState('overview')
  const terminal = isCcTerminal(flow.status)
  const attachments = collectAttachments(flow)

  const hold = () =>
    ops.sign(ESIGN.change.hold, {
      commentLabel: 'Reason for hold',
      commentRequired: true,
      onSigned: (sig, comment) => ops.commit({ action: 'Change request put on hold', to: 'On Hold', detail: comment, signatureId: sig.id, update: (f) => ({ ...f, heldFrom: f.status }) }),
    })
  const resume = () =>
    ops.sign(ESIGN.change.resume, {
      onSigned: (sig, comment) => ops.commit({ action: 'Change request resumed', to: flow.heldFrom ?? 'Draft', detail: comment, signatureId: sig.id, update: (f) => ({ ...f, heldFrom: undefined }) }),
    })
  const cancel = () =>
    ops.sign(ESIGN.change.cancel, {
      commentLabel: 'Reason for cancellation',
      commentRequired: true,
      destructive: true,
      onSigned: (sig, comment) => {
        ops.commit({ action: 'Change request cancelled', to: 'Cancelled', detail: comment, signatureId: sig.id })
        toast.success('Change request cancelled')
      },
    })

  return (
    <>
      <PageHeader
        breadcrumbs={[...crumbs, { label: flow.id }]}
        eyebrow={flow.id}
        title={flow.proposed.title || change.title}
        meta={
          <>
            <StatusBadge tone={CC_TONES[flow.status]}>{flow.status}</StatusBadge>
            <SeverityBadge severity={change.classification} />
            {flow.linkedSample && (
              <Link href={`/samples/${flow.linkedSample.id}?tab=existing`} className="inline-flex items-center gap-1 text-xs font-medium text-primary underline-offset-2 hover:underline">
                <Link2 className="size-3.5" aria-hidden />
                Sample {flow.linkedSample.id}
              </Link>
            )}
          </>
        }
        actions={
          terminal ? (
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Lock className="size-3.5" aria-hidden />
              Record is {flow.status.toLowerCase()} and read-only
            </p>
          ) : ops.isQa ? (
            <>
              {flow.status === 'On Hold' ? (
                <Button variant="outline" onClick={resume}>
                  Resume
                </Button>
              ) : (
                <Button variant="outline" onClick={hold}>
                  Put on hold
                </Button>
              )}
              <Button variant="ghost" onClick={cancel}>
                Cancel request
              </Button>
            </>
          ) : null
        }
      />
      <DemoNotice>Workflow state is held in this browser session. Electronic signatures are a mock interaction until connected to backend authentication; passwords are never written to the audit trail.</DemoNotice>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Workflow</CardTitle>
          <CardDescription>The 14 change control stages in order. Stages cannot be skipped.</CardDescription>
        </CardHeader>
        <CardContent>
          <ChangeStepper flow={flow} />
        </CardContent>
      </Card>

      <Card className="mb-6 border-primary/30">
        <CardHeader>
          <CardDescription>Current stage</CardDescription>
          <CardTitle>{stageTitle(flow)}</CardTitle>
        </CardHeader>
        <CardContent>
          <ActiveStage key={`${flow.status}-${flow.planVersions.length}-${flow.decisions.length}`} ops={ops} flow={flow} />
        </CardContent>
      </Card>

      <Tabs value={tab} onValueChange={(v) => setTab(String(v))} className="min-w-0">
        <TabsList className="h-auto flex-wrap justify-start">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="existing">Existing system</TabsTrigger>
          <TabsTrigger value="proposed">Proposed change</TabsTrigger>
          <TabsTrigger value="justification">Justification</TabsTrigger>
          <TabsTrigger value="impact">Impact assessment</TabsTrigger>
          <TabsTrigger value="departments">Department reviews</TabsTrigger>
          <TabsTrigger value="qa">QA review</TabsTrigger>
          <TabsTrigger value="plan">Action plan</TabsTrigger>
          <TabsTrigger value="impl">Implementation &amp; verification</TabsTrigger>
          <TabsTrigger value="effectiveness">Effectiveness check</TabsTrigger>
          <TabsTrigger value="attachments">Attachments ({attachments.length})</TabsTrigger>
          <TabsTrigger value="audit">Audit trail</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4">
          <TabCard>
            <dl className="grid gap-4 sm:grid-cols-3">
              <ReadValue label="Change request ID" value={<span className="font-mono">{flow.id}</span>} />
              <ReadValue label="Initiated by" value={flow.initiator} />
              <ReadValue label="Date of initiation" value={formatDate(flow.initiatedOn)} />
              <ReadValue label="Change owner" value={flow.owner} />
              <ReadValue label="Category / area" value={`${change.category} · ${change.area}`} />
              <ReadValue label="Proposed implementation" value={flow.proposed.implementationDate ? formatDate(flow.proposed.implementationDate) : '—'} />
              {flow.linkedSample && (
                <>
                  <ReadValue label="Linked sample" value={<Link className="font-mono text-primary underline-offset-2 hover:underline" href={`/samples/${flow.linkedSample.id}?tab=existing`}>{flow.linkedSample.id}</Link>} />
                  <ReadValue label="Sample type" value={flow.linkedSample.type} />
                  <ReadValue label="Sample description" value={flow.linkedSample.description} />
                </>
              )}
            </dl>
            <h3 className="text-sm font-semibold">Workflow summary</h3>
            <ClosureSummary flow={flow} />
          </TabCard>
        </TabsContent>
        <TabsContent value="existing" className="mt-4">
          <TabCard title="Existing system / current state">
            {flow.linkedSample && <p className="text-xs text-muted-foreground">Baseline sourced from sample {flow.linkedSample.id}. Editing here does not change the sample record.</p>}
            <ExistingSystemEditor value={flow.existing} onChange={noop} readOnly sampleType={flow.linkedSample?.type} />
          </TabCard>
        </TabsContent>
        <TabsContent value="proposed" className="mt-4">
          <TabCard title="Proposed change">
            <ProposedChangeEditor value={flow.proposed} onChange={noop} readOnly existing={flow.existing} />
          </TabCard>
        </TabsContent>
        <TabsContent value="justification" className="mt-4">
          <TabCard title="Change justification">
            <JustificationEditor value={flow.justification} onChange={noop} readOnly />
          </TabCard>
        </TabsContent>
        <TabsContent value="impact" className="mt-4">
          <TabCard title="Impact assessment">
            <ImpactEditor value={flow.impacts} onChange={noop} conclusion={flow.impactConclusion} onConclusion={noop} readOnly />
          </TabCard>
        </TabsContent>
        <TabsContent value="departments" className="mt-4">
          <TabCard title="Other impacted departments and review comments">
            <DepartmentsEditor value={flow.departments} onChange={noop} readOnly />
            <DeptReviewSummary flow={flow} />
          </TabCard>
        </TabsContent>
        <TabsContent value="qa" className="mt-4">
          <TabCard title="QA reviews and approvals">
            <DecisionLog flow={flow} stage={['QA review', 'Action plan approval', 'Change request approval', 'Closure']} empty={<p className="text-sm text-muted-foreground">No QA decisions recorded yet.</p>} />
          </TabCard>
        </TabsContent>
        <TabsContent value="plan" className="mt-4">
          <TabCard title="Action plan">
            <PlanTable actions={flow.actions} />
            <PlanVersions flow={flow} />
          </TabCard>
        </TabsContent>
        <TabsContent value="impl" className="mt-4">
          <TabCard title="Implementation & verification">
            <PlanTable actions={flow.actions.filter((a) => a.approved)} showImpl />
            {flow.deviationsFromPlan && <ReadValue label="Deviations from the approved plan" value={flow.deviationsFromPlan} />}
          </TabCard>
        </TabsContent>
        <TabsContent value="effectiveness" className="mt-4">
          <TabCard title="Effectiveness check">
            <dl className="grid gap-4 sm:grid-cols-3">
              <ReadValue label="Required" value={flow.effectiveness.required || 'Not yet decided'} />
              <ReadValue label="Evaluator" value={flow.effectiveness.evaluator || '—'} />
              <ReadValue label="Check date" value={flow.effectiveness.date ? formatDate(flow.effectiveness.date) : '—'} />
              <ReadValue label="Criteria" value={flow.effectiveness.criteria || '—'} />
              <ReadValue label="Method" value={flow.effectiveness.method || '—'} />
              <ReadValue label="Outcome" value={flow.effectiveness.outcome || '—'} />
              <ReadValue label="Results" value={flow.effectiveness.results || '—'} />
              <ReadValue label="Conclusion" value={flow.effectiveness.conclusion || flow.effectiveness.noJustification || '—'} />
            </dl>
            <DecisionLog flow={flow} stage="Effectiveness check" />
          </TabCard>
        </TabsContent>
        <TabsContent value="attachments" className="mt-4">
          <TabCard title="Attachments and evidence">
            {attachments.length ? (
              <ul className="flex flex-col divide-y rounded-lg border">
                {attachments.map((a, i) => (
                  <li key={`${a.file}-${i}`} className="flex flex-wrap justify-between gap-2 p-3 text-sm">
                    <span className="font-medium break-all">{a.file}</span>
                    <span className="text-xs text-muted-foreground">{a.source}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No attachments yet.</p>
            )}
          </TabCard>
        </TabsContent>
        <TabsContent value="audit" className="mt-4">
          <TabCard title="Audit trail">
            <CombinedAuditTrail recordId={flow.id} base={change.audit} />
          </TabCard>
        </TabsContent>
      </Tabs>
      {ops.modal}
    </>
  )
}
