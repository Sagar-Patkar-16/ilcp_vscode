'use client'

import Link from 'next/link'
import { useState } from 'react'
import { FileQuestion, Info, Lock } from 'lucide-react'
import { toast } from 'sonner'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Field, FieldLabel } from '@/components/ui/field'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { formatDate } from '@/lib/format'
import { highestRiskLevel, isReviewOverdue, isRiskOpen, linkedRecordHref, RISK_STAGES, RISK_TRANSITIONS, type RiskTransition } from '@/lib/risk-workflow'
import type { RiskAssessment } from '@/lib/types'
import { ApprovalHistory } from '../approval-history'
import { AuditHistory } from '../audit-history'
import { ConfirmDialog } from '../confirm-dialog'
import { ControlledProcessHub } from '../controlled/cp-hub'
import { riskContext } from '../controlled/cp-record-context'
import { DemoNotice } from '../demo-notice'
import { DetailPanel } from '../detail-panel'
import { PageHeader } from '../page-header'
import { RiskLevelBadge, RiskStatusBadge, StatusBadge } from '../status-badge'
import { WorkflowTimeline, type TimelineStep } from '../workflow-timeline'
import { useWorkspace } from '../workspace-store'
import { RiskMatrix } from './risk-matrix'
import { RiskRegister } from './risk-register'

const crumbs = [{ label: 'Quality management', href: '/quality' }, { label: 'Risk management', href: '/quality/risk-management' }]

function buildSteps(r: RiskAssessment): TimelineStep[] {
  const reached = (stage: string) => r.audit.find((a) => a.toStatus === stage)
  if (r.status === 'Retired' || r.status === 'Cancelled') {
    const end = reached(r.status)
    return [
      ...RISK_STAGES.filter((s) => reached(s)).map((s) => ({ label: s, state: 'complete' as const, date: reached(s)?.timestamp, actor: reached(s)?.user })),
      { label: r.status, state: 'terminated', date: end?.timestamp, actor: end?.user },
    ]
  }
  const currentIndex = RISK_STAGES.indexOf(r.status)
  return RISK_STAGES.map((stage, i) => {
    const entry = reached(stage)
    const state = i < currentIndex ? 'complete' : i === currentIndex ? (stage === 'Effective' ? 'complete' : 'current') : 'upcoming'
    return { label: stage, state, date: state === 'upcoming' ? undefined : entry?.timestamp, actor: entry?.user }
  })
}

function CommentForm({ onSubmit }: { onSubmit: (comment: string) => void }) {
  const [value, setValue] = useState('')
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault()
        if (!value.trim()) return
        onSubmit(value.trim())
        setValue('')
      }}
    >
      <Field>
        <FieldLabel htmlFor="risk-audit-comment">Add a comment to the audit trail</FieldLabel>
        <Textarea id="risk-audit-comment" rows={2} value={value} onChange={(e) => setValue(e.target.value)} />
      </Field>
      <div>
        <Button type="submit" variant="outline" size="sm" disabled={!value.trim()}>
          Add comment
        </Button>
      </div>
    </form>
  )
}

export function RiskDetail({ id }: { id: string }) {
  const { risks, transitionRisk, addRiskComment } = useWorkspace()
  const [pending, setPending] = useState<RiskTransition | null>(null)
  const risk = risks.find((r) => r.id === id)

  if (!risk) {
    return (
      <>
        <PageHeader breadcrumbs={[...crumbs, { label: id }]} title="Record not found" />
        <Empty className="border border-dashed bg-card py-14">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileQuestion />
            </EmptyMedia>
            <EmptyTitle>No risk assessment with ID {id}</EmptyTitle>
            <EmptyDescription>Records created in an earlier session are not persisted and reset on reload.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button render={<Link href="/quality/risk-management" />} nativeButton={false}>
              Back to risk management
            </Button>
          </EmptyContent>
        </Empty>
      </>
    )
  }

  const transitions = RISK_TRANSITIONS[risk.status]
  const open = isRiskOpen(risk.status)
  const blocked = transitions.map((t) => t.blockedReason?.(risk)).filter(Boolean) as string[]
  const overdue = isReviewOverdue(risk)
  const level = highestRiskLevel(risk)

  return (
    <>
      <PageHeader
        breadcrumbs={[...crumbs, { label: risk.id }]}
        eyebrow={`${risk.id} · Revision ${risk.revision}`}
        title={risk.title}
        meta={
          <>
            <RiskStatusBadge status={risk.status} />
            <RiskLevelBadge level={level} />
            {overdue && <StatusBadge tone="danger">Periodic review overdue</StatusBadge>}
          </>
        }
        actions={
          !open ? (
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Lock className="size-3.5" aria-hidden />
              Record is {risk.status.toLowerCase()} and locked
            </p>
          ) : (
            [...transitions].reverse().map((t) => (
              <Button key={t.key} variant={t.tone} disabled={Boolean(t.blockedReason?.(risk))} onClick={() => setPending(t)}>
                {t.label}
              </Button>
            ))
          )
        }
      />
      <DemoNotice />

      {blocked.length > 0 && (
        <Alert className="mb-6">
          <Info />
          <AlertDescription>{blocked.join(' ')}</AlertDescription>
        </Alert>
      )}

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Workflow</CardTitle>
          <CardDescription>Lifecycle stages for this risk assessment.</CardDescription>
        </CardHeader>
        <CardContent>
          <WorkflowTimeline steps={buildSteps(risk)} label="Risk assessment workflow progress" />
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <Tabs defaultValue="register" className="min-w-0">
          <TabsList className="max-w-full overflow-x-auto">
            <TabsTrigger value="register">Risk register ({risk.failureModes.length})</TabsTrigger>
            <TabsTrigger value="matrix">Risk matrix</TabsTrigger>
            <TabsTrigger value="scope">Scope</TabsTrigger>
            <TabsTrigger value="approvals">Approvals ({risk.approvals.length})</TabsTrigger>
            <TabsTrigger value="audit">Audit trail</TabsTrigger>
            <TabsTrigger value="requests">Workflow requests</TabsTrigger>
          </TabsList>
          <TabsContent value="requests" className="mt-4">
            <ControlledProcessHub module="Risk" record={riskContext(risk)} />
          </TabsContent>
          <TabsContent value="register" className="mt-4">
            <Card>
              <CardContent>
                <RiskRegister risk={risk} />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="matrix" className="mt-4">
            <Card>
              <CardContent>
                <RiskMatrix failureModes={risk.failureModes} />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="scope" className="mt-4">
            <Card>
              <CardContent className="flex flex-col gap-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Scope and boundaries</h3>
                <p className="text-sm leading-relaxed">{risk.scope}</p>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="approvals" className="mt-4">
            <Card>
              <CardContent>
                <ApprovalHistory approvals={risk.approvals} />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="audit" className="mt-4">
            <Card>
              <CardContent className="flex flex-col gap-6">
                <CommentForm
                  onSubmit={(c) => {
                    addRiskComment(risk.id, c)
                    toast.success('Comment added to audit trail')
                  }}
                />
                <AuditHistory entries={risk.audit} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <DetailPanel
          title="Record details"
          items={[
            { label: 'Method', value: 'FMEA (S × O × D)' },
            { label: 'Area', value: risk.area },
            { label: 'Owner', value: risk.owner },
            { label: 'Created', value: formatDate(risk.createdOn) },
            { label: 'Review interval', value: `${risk.reviewIntervalMonths} months` },
            {
              label: 'Next review',
              value: risk.nextReviewOn ? (
                <span className={overdue ? 'text-destructive' : undefined}>
                  {formatDate(risk.nextReviewOn)}
                  {overdue ? ' (overdue)' : ''}
                </span>
              ) : undefined,
            },
            {
              label: 'Linked records',
              value: risk.linkedRecords.length ? (
                <span className="flex flex-col gap-0.5">
                  {risk.linkedRecords.map((ref) => {
                    const href = linkedRecordHref(ref)
                    return href ? (
                      <Link key={ref} href={href} className="font-mono text-xs text-primary underline-offset-4 hover:underline">
                        {ref}
                      </Link>
                    ) : (
                      <span key={ref} className="font-mono text-xs">
                        {ref}
                      </span>
                    )
                  })}
                </span>
              ) : undefined,
            },
          ]}
        />
      </div>

      {pending && (
        <ConfirmDialog
          open
          onOpenChange={(o) => !o && setPending(null)}
          title={pending.confirmTitle}
          description={pending.confirmDescription}
          confirmLabel={pending.label}
          destructive={pending.tone === 'destructive'}
          commentLabel={pending.commentLabel}
          onConfirm={(comment) => {
            transitionRisk(risk.id, pending.key, comment)
            toast.success(`${risk.id} moved to ${pending.to}`)
          }}
        />
      )}
    </>
  )
}
