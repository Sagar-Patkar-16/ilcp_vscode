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
import { CAPA_STAGES, CAPA_TRANSITIONS, isCapaOpen, type CapaTransition } from '@/lib/capa-workflow'
import { daysUntil, formatDate } from '@/lib/format'
import type { Capa } from '@/lib/types'
import { ApprovalHistory } from '../approval-history'
import { AuditHistory } from '../audit-history'
import { ConfirmDialog } from '../confirm-dialog'
import { DemoNotice } from '../demo-notice'
import { DetailPanel } from '../detail-panel'
import { PageHeader } from '../page-header'
import { CapaStatusBadge, PriorityBadge } from '../status-badge'
import { WorkflowTimeline, type TimelineStep } from '../workflow-timeline'
import { useWorkspace } from '../workspace-store'
import { CapaActionPlan } from './capa-action-plan'
import { RoutingPanel } from '../workflows/workflow-routing'
import { CAPA_ROUTING } from '@/lib/workflow-routing'
import { getPlan, useQmsFlow } from '@/lib/qms-flow'
import { CapaWorkflowPanel } from './capa-workflow-panel'

const crumbs = [{ label: 'Quality management', href: '/quality' }, { label: 'CAPA', href: '/quality/capa' }]

function buildSteps(c: Capa): TimelineStep[] {
  const reached = (stage: string) => c.audit.find((a) => a.toStatus === stage)
  if (c.status === 'Cancelled') {
    const cancelled = reached('Cancelled')
    return [
      ...CAPA_STAGES.filter((s) => reached(s)).map((s) => ({ label: s, state: 'complete' as const, date: reached(s)?.timestamp, actor: reached(s)?.user })),
      { label: 'Cancelled', state: 'terminated', date: cancelled?.timestamp, actor: cancelled?.user },
    ]
  }
  const currentIndex = CAPA_STAGES.indexOf(c.status)
  return CAPA_STAGES.map((stage, i) => {
    const entry = reached(stage)
    const state = i < currentIndex || c.status === 'Closed' ? 'complete' : i === currentIndex ? 'current' : 'upcoming'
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
        <FieldLabel htmlFor="capa-audit-comment">Add a comment to the audit trail</FieldLabel>
        <Textarea id="capa-audit-comment" rows={2} value={value} onChange={(e) => setValue(e.target.value)} />
      </Field>
      <div>
        <Button type="submit" variant="outline" size="sm" disabled={!value.trim()}>
          Add comment
        </Button>
      </div>
    </form>
  )
}

function TextBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</h3>
      <p className="text-sm leading-relaxed">{children}</p>
    </div>
  )
}

export function CapaDetail({ id }: { id: string }) {
  const { capas, transitionCapa, addCapaComment } = useWorkspace()
  const flow = useQmsFlow()
  const [pending, setPending] = useState<CapaTransition | null>(null)
  const capa = capas.find((c) => c.id === id)

  if (!capa) {
    return (
      <>
        <PageHeader breadcrumbs={[...crumbs, { label: id }]} title="Record not found" />
        <Empty className="border border-dashed bg-card py-14">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileQuestion />
            </EmptyMedia>
            <EmptyTitle>No CAPA with ID {id}</EmptyTitle>
            <EmptyDescription>Records created in an earlier session are not persisted and reset on reload.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button render={<Link href="/quality/capa" />} nativeButton={false}>
              Back to CAPA
            </Button>
          </EmptyContent>
        </Empty>
      </>
    )
  }

  const hasPlan = Boolean(getPlan(flow, capa.id))
  const transitions = CAPA_TRANSITIONS[capa.status].filter((t) => !hasPlan || t.key === 'cancel')
  const open = isCapaOpen(capa.status)
  const blocked = transitions.map((t) => t.blockedReason?.(capa)).filter(Boolean) as string[]
  const due = daysUntil(capa.dueOn)
  const done = capa.actions.filter((a) => a.completedOn).length

  return (
    <>
      <PageHeader
        breadcrumbs={[...crumbs, { label: capa.id }]}
        eyebrow={capa.id}
        title={capa.title}
        meta={
          <>
            <CapaStatusBadge status={capa.status} />
            <PriorityBadge priority={capa.priority} />
          </>
        }
        actions={
          !open ? (
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Lock className="size-3.5" aria-hidden />
              Record is {capa.status.toLowerCase()} and locked
            </p>
          ) : (
            [...transitions].reverse().map((t) => (
              <Button key={t.key} variant={t.tone} disabled={Boolean(t.blockedReason?.(capa))} onClick={() => setPending(t)}>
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
          <CardDescription>Lifecycle stages for this CAPA.</CardDescription>
        </CardHeader>
        <CardContent>
          <WorkflowTimeline steps={buildSteps(capa)} label="CAPA workflow progress" />
        </CardContent>
      </Card>

      <RoutingPanel status={capa.status} routing={CAPA_ROUTING} returned={capa.returned} />

      <CapaWorkflowPanel capa={capa} />

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <Tabs defaultValue="plan" className="min-w-0">
          <TabsList>
            <TabsTrigger value="plan">Action plan ({capa.actions.length})</TabsTrigger>
            <TabsTrigger value="overview">Problem</TabsTrigger>
            <TabsTrigger value="approvals">Approvals ({capa.approvals.length})</TabsTrigger>
            <TabsTrigger value="audit">Audit trail</TabsTrigger>
          </TabsList>
          <TabsContent value="plan" className="mt-4">
            <Card>
              <CardContent>
                <CapaActionPlan capa={capa} />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="overview" className="mt-4">
            <Card>
              <CardContent className="flex flex-col gap-5">
                <TextBlock title="Problem statement">{capa.problemStatement}</TextBlock>
                <TextBlock title="Root cause">{capa.rootCause}</TextBlock>
                <TextBlock title="Effectiveness criteria">{capa.effectivenessCriteria}</TextBlock>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="approvals" className="mt-4">
            <Card>
              <CardContent>
                <ApprovalHistory approvals={capa.approvals} />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="audit" className="mt-4">
            <Card>
              <CardContent className="flex flex-col gap-6">
                <CommentForm
                  onSubmit={(c) => {
                    addCapaComment(capa.id, c)
                    toast.success('Comment added to audit trail')
                  }}
                />
                <AuditHistory entries={capa.audit} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <DetailPanel
          title="Record details"
          items={[
            {
              label: 'Source',
              value:
                capa.sourceType === 'Deviation' ? (
                  <Link href={`/quality/deviations/${capa.sourceRef}`} className="font-mono text-xs text-primary underline-offset-2 hover:underline">
                    {capa.sourceRef}
                  </Link>
                ) : (
                  `${capa.sourceType} · ${capa.sourceRef}`
                ),
            },
            { label: 'Type', value: capa.type },
            { label: 'Owner', value: capa.owner },
            { label: 'Created by', value: capa.createdBy },
            { label: 'Created', value: formatDate(capa.createdOn) },
            {
              label: 'Due',
              value: (
                <span className={open && due < 0 ? 'text-destructive' : undefined}>
                  {formatDate(capa.dueOn)}
                  {open && due < 0 ? ' (overdue)' : ''}
                </span>
              ),
            },
            { label: 'Actions complete', value: capa.actions.length ? `${done} of ${capa.actions.length}` : undefined },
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
            transitionCapa(capa.id, pending.key, comment)
            toast.success(`${capa.id} moved to ${pending.to}`)
          }}
        />
      )}
    </>
  )
}
