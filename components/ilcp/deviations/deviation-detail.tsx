'use client'

import Link from 'next/link'
import { useState } from 'react'
import { FileQuestion, Lock, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Field, FieldLabel } from '@/components/ui/field'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { DEVIATION_STAGES, TRANSITIONS, type Transition } from '@/lib/deviation-workflow'
import { daysUntil, formatDate } from '@/lib/format'
import type { Deviation } from '@/lib/types'
import { ApprovalHistory } from '../approval-history'
import { AttachmentList } from '../attachment-list'
import { AuditHistory } from '../audit-history'
import { ConfirmDialog } from '../confirm-dialog'
import { DemoNotice } from '../demo-notice'
import { DetailPanel } from '../detail-panel'
import { PageHeader } from '../page-header'
import { CapaStatusBadge, DeviationStatusBadge, SeverityBadge } from '../status-badge'
import { WorkflowTimeline, type TimelineStep } from '../workflow-timeline'
import { RoutingPanel } from '../workflows/workflow-routing'
import { DeviationInvestigation } from './deviation-investigation'
import { DEVIATION_ROUTING } from '@/lib/workflow-routing'
import { useWorkspace } from '../workspace-store'

const crumbs = [{ label: 'Quality management', href: '/quality' }, { label: 'Deviations', href: '/quality/deviations' }]

function buildSteps(d: Deviation): TimelineStep[] {
  const reached = (stage: string) => [...d.audit].reverse().find((a) => a.toStatus === stage)
  const currentIndex = DEVIATION_STAGES.indexOf(d.status)
  if (d.status === 'Cancelled') {
    const lastReached = DEVIATION_STAGES.filter((s) => reached(s))
    const cancelled = reached('Cancelled')
    return [
      ...lastReached.map((s) => ({ label: s, state: 'complete' as const, date: reached(s)?.timestamp, actor: reached(s)?.user })),
      { label: 'Cancelled', state: 'terminated', date: cancelled?.timestamp, actor: cancelled?.user },
    ]
  }
  return DEVIATION_STAGES.map((stage, i) => {
    const entry = reached(stage)
    const state = i < currentIndex || d.status === 'Closed' ? 'complete' : i === currentIndex ? 'current' : 'upcoming'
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
        <FieldLabel htmlFor="audit-comment">Add a comment to the audit trail</FieldLabel>
        <Textarea id="audit-comment" rows={2} value={value} onChange={(e) => setValue(e.target.value)} />
      </Field>
      <div>
        <Button type="submit" variant="outline" size="sm" disabled={!value.trim()}>
          Add comment
        </Button>
      </div>
    </form>
  )
}

function LinkedCapas({ deviation }: { deviation: Deviation }) {
  const { capas } = useWorkspace()
  const linked = capas.filter((c) => c.sourceType === 'Deviation' && c.sourceRef === deviation.id)
  const canRaise = deviation.status !== 'Draft' && deviation.status !== 'Cancelled'
  return (
    <Card>
      <CardHeader>
        <CardTitle>Linked CAPAs</CardTitle>
        <CardDescription>{linked.length ? `${linked.length} linked` : 'None raised yet'}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {linked.length > 0 && (
          <ul className="flex flex-col divide-y">
            {linked.map((c) => (
              <li key={c.id}>
                <Link href={`/quality/capa/${c.id}`} className="flex flex-col gap-1 rounded-sm py-2.5 outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring">
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-muted-foreground">{c.id}</span>
                    <CapaStatusBadge status={c.status} />
                  </span>
                  <span className="truncate text-sm font-medium">{c.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {canRaise ? (
          <Button variant="outline" size="sm" render={<Link href={`/quality/capa/new?deviation=${deviation.id}`} />} nativeButton={false}>
            <Plus data-icon="inline-start" />
            Raise CAPA
          </Button>
        ) : (
          <p className="text-xs text-muted-foreground">
            {deviation.status === 'Draft' ? 'Submit the deviation before raising a CAPA.' : 'Cancelled deviations cannot have CAPAs.'}
          </p>
        )}
      </CardContent>
    </Card>
  )
}

export function DeviationDetail({ id }: { id: string }) {
  const { deviations, transitionDeviation, addDeviationComment } = useWorkspace()
  const [pending, setPending] = useState<Transition | null>(null)
  const deviation = deviations.find((d) => d.id === id)

  if (!deviation) {
    return (
      <>
        <PageHeader breadcrumbs={[...crumbs, { label: id }]} title="Record not found" />
        <Empty className="border border-dashed bg-card py-14">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileQuestion />
            </EmptyMedia>
            <EmptyTitle>No deviation with ID {id}</EmptyTitle>
            <EmptyDescription>Records created in an earlier session are not persisted and reset on reload.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button render={<Link href="/quality/deviations" />} nativeButton={false}>
              Back to deviations
            </Button>
          </EmptyContent>
        </Empty>
      </>
    )
  }

  const transitions = TRANSITIONS[deviation.status]
  const locked = transitions.length === 0
  const open = !locked
  const due = daysUntil(deviation.dueOn)

  return (
    <>
      <PageHeader
        breadcrumbs={[...crumbs, { label: deviation.id }]}
        eyebrow={deviation.id}
        title={deviation.title}
        meta={
          <>
            <DeviationStatusBadge status={deviation.status} />
            <SeverityBadge severity={deviation.severity} />
          </>
        }
        actions={
          locked ? (
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Lock className="size-3.5" aria-hidden />
              Record is {deviation.status.toLowerCase()} and locked
            </p>
          ) : (
            transitions.filter((t) => t.key === 'cancel').map((t) => (
              <Button key={t.key} variant={t.tone} onClick={() => setPending(t)}>
                {t.label}
              </Button>
            ))
          )
        }
      />
      <DemoNotice />

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Workflow</CardTitle>
          <CardDescription>Lifecycle stages for this record.</CardDescription>
        </CardHeader>
        <CardContent>
          <WorkflowTimeline steps={buildSteps(deviation)} label="Deviation workflow progress" />
        </CardContent>
      </Card>

      <RoutingPanel status={deviation.status} routing={DEVIATION_ROUTING} returned={deviation.returned} />

      <DeviationInvestigation deviation={deviation} />

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <Tabs defaultValue="overview" className="min-w-0">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="attachments">Attachments ({deviation.attachments.length})</TabsTrigger>
            <TabsTrigger value="approvals">Approvals ({deviation.approvals.length})</TabsTrigger>
            <TabsTrigger value="audit">Audit trail</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Description</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-muted-foreground">{deviation.description}</p>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="attachments" className="mt-4">
            <Card>
              <CardContent>
                <AttachmentList attachments={deviation.attachments} />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="approvals" className="mt-4">
            <Card>
              <CardContent>
                <ApprovalHistory approvals={deviation.approvals} />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="audit" className="mt-4">
            <Card>
              <CardContent className="flex flex-col gap-6">
                <CommentForm
                  onSubmit={(c) => {
                    addDeviationComment(deviation.id, c)
                    toast.success('Comment added to audit trail')
                  }}
                />
                <AuditHistory entries={deviation.audit} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex flex-col gap-6">
        <DetailPanel
          title="Record details"
          items={[
            { label: 'Area', value: deviation.area },
            { label: 'Owner', value: deviation.owner },
            { label: 'Reported by', value: deviation.reportedBy },
            { label: 'Occurred', value: formatDate(deviation.occurredOn) },
            { label: 'Reported', value: formatDate(deviation.reportedOn) },
            {
              label: 'Due',
              value: <span className={open && due < 0 ? 'text-destructive' : undefined}>{formatDate(deviation.dueOn)}{open && due < 0 ? ' (overdue)' : ''}</span>,
            },
            { label: 'Product', value: deviation.product },
            { label: 'Batch', value: deviation.batch },
          ]}
        />
        <LinkedCapas deviation={deviation} />
        </div>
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
            transitionDeviation(deviation.id, pending.key, comment)
            toast.success(`${deviation.id} moved to ${pending.to}`)
          }}
        />
      )}
    </>
  )
}
