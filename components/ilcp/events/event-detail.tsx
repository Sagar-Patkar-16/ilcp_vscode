'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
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
import { EVENT_KINDS, EVENT_STAGES, eventTransitions, isEventOpen, type EventTransition } from '@/lib/event-workflow'
import { daysUntil, formatDate } from '@/lib/format'
import { linkedRecordHref } from '@/lib/risk-workflow'
import type { EventKind, QualityEvent } from '@/lib/types'
import { ApprovalHistory } from '../approval-history'
import { AuditHistory } from '../audit-history'
import { ConfirmDialog } from '../confirm-dialog'
import { ControlledProcessHub } from '../controlled/cp-hub'
import { eventContext } from '../controlled/cp-record-context'
import { DemoNotice } from '../demo-notice'
import { DetailPanel } from '../detail-panel'
import { PageHeader } from '../page-header'
import { EventStatusBadge, SeverityBadge, StatusBadge } from '../status-badge'
import { WorkflowTimeline, type TimelineStep } from '../workflow-timeline'
import { useWorkspace } from '../workspace-store'
import { EventDecisions } from './event-decisions'

function buildSteps(e: QualityEvent): TimelineStep[] {
  const reached = (stage: string) => e.audit.find((a) => a.toStatus === stage)
  const terminal = e.status === 'Escalated' || e.status === 'Cancelled' || e.status === 'Closed'
  if (terminal) {
    const end = reached(e.status)
    return [
      ...EVENT_STAGES.filter((s) => s !== 'Closed' && reached(s)).map((s) => ({ label: s, state: 'complete' as const, date: reached(s)?.timestamp, actor: reached(s)?.user })),
      { label: e.status, state: e.status === 'Closed' ? 'complete' : 'terminated', date: end?.timestamp, actor: end?.user },
    ]
  }
  const currentIndex = EVENT_STAGES.indexOf(e.status)
  return EVENT_STAGES.map((stage, i) => {
    const entry = reached(stage)
    const state = i < currentIndex ? 'complete' : i === currentIndex ? 'current' : 'upcoming'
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
        <FieldLabel htmlFor="event-audit-comment">Add a comment to the audit trail</FieldLabel>
        <Textarea id="event-audit-comment" rows={2} value={value} onChange={(e) => setValue(e.target.value)} />
      </Field>
      <div>
        <Button type="submit" variant="outline" size="sm" disabled={!value.trim()}>
          Add comment
        </Button>
      </div>
    </form>
  )
}

function kindDetails(e: QualityEvent) {
  if (e.kind === 'Complaint')
    return [
      { label: 'Customer', value: e.customer },
      { label: 'Channel', value: e.channel },
      { label: 'Product', value: e.product },
      { label: 'Batch', value: e.batch },
    ]
  if (e.kind === 'Non-conformance')
    return [
      { label: 'Material', value: e.material },
      { label: 'Lot / batch', value: e.batch },
      { label: 'Quantity', value: e.quantity },
      { label: 'Supplier', value: e.supplier },
    ]
  return [
    { label: 'Product', value: e.product },
    { label: 'Batch', value: e.batch },
  ]
}

export function EventDetail({ kind, id }: { kind: EventKind; id: string }) {
  const config = EVENT_KINDS[kind]
  const router = useRouter()
  const { events, transitionEvent, escalateEvent, addEventComment } = useWorkspace()
  const [pending, setPending] = useState<EventTransition | null>(null)
  const event = events.find((e) => e.id === id && e.kind === kind)
  const crumbs = [{ label: 'Quality management', href: '/quality' }, { label: config.label, href: config.href }]

  if (!event) {
    return (
      <>
        <PageHeader breadcrumbs={[...crumbs, { label: id }]} title="Record not found" />
        <Empty className="border border-dashed bg-card py-14">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileQuestion />
            </EmptyMedia>
            <EmptyTitle>No {config.singular} with ID {id}</EmptyTitle>
            <EmptyDescription>Records created in an earlier session are not persisted and reset on reload.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button render={<Link href={config.href} />} nativeButton={false}>
              Back to {config.label.toLowerCase()}
            </Button>
          </EmptyContent>
        </Empty>
      </>
    )
  }

  const transitions = eventTransitions(event)
  const open = isEventOpen(event.status)
  const blocked = [...new Set(transitions.map((t) => t.blockedReason?.(event)).filter(Boolean) as string[])]
  const overdue = open && daysUntil(event.dueOn) < 0

  const confirm = (t: EventTransition, comment: string) => {
    if (t.key === 'escalate') {
      const deviation = escalateEvent(event.id, comment)
      if (deviation) {
        toast.success(`${deviation.id} created from ${event.id}`)
        router.push(`/quality/deviations/${deviation.id}`)
      }
      return
    }
    transitionEvent(event.id, t.key, comment)
    toast.success(`${event.id} moved to ${t.to}`)
  }

  return (
    <>
      <PageHeader
        breadcrumbs={[...crumbs, { label: event.id }]}
        eyebrow={`${event.id} · ${event.kind}`}
        title={event.title}
        meta={
          <>
            <EventStatusBadge status={event.status} />
            <SeverityBadge severity={event.severity} />
            {event.reportable && <StatusBadge tone="danger">Reportable</StatusBadge>}
            {overdue && <StatusBadge tone="danger">Overdue</StatusBadge>}
          </>
        }
        actions={
          !open ? (
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Lock className="size-3.5" aria-hidden />
              Record is {event.status.toLowerCase()} and locked
            </p>
          ) : (
            [...transitions].reverse().map((t) => (
              <Button key={t.key} variant={t.tone} disabled={Boolean(t.blockedReason?.(event))} onClick={() => setPending(t)}>
                {t.label}
              </Button>
            ))
          )
        }
      />
      <DemoNotice />

      {open && blocked.length > 0 && (
        <Alert className="mb-6">
          <Info />
          <AlertDescription>{blocked.join(' ')}</AlertDescription>
        </Alert>
      )}

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Workflow</CardTitle>
          <CardDescription>Lifecycle stages for this {config.singular}.</CardDescription>
        </CardHeader>
        <CardContent>
          <WorkflowTimeline steps={buildSteps(event)} label={`${event.kind} workflow progress`} />
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <Tabs defaultValue="overview" className="min-w-0">
          <TabsList className="max-w-full overflow-x-auto">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="approvals">Approvals ({event.approvals.length})</TabsTrigger>
            <TabsTrigger value="audit">Audit trail</TabsTrigger>
            {(kind === 'Complaint' || kind === 'Incident') && <TabsTrigger value="requests">Workflow requests</TabsTrigger>}
          </TabsList>
          {(kind === 'Complaint' || kind === 'Incident') && (
            <TabsContent value="requests" className="mt-4">
              <ControlledProcessHub module={kind} record={eventContext(event)} />
            </TabsContent>
          )}
          <TabsContent value="overview" className="mt-4 flex flex-col gap-6">
            <Card>
              <CardContent className="flex flex-col gap-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Description</h3>
                <p className="whitespace-pre-line text-sm leading-relaxed">{event.description}</p>
              </CardContent>
            </Card>
            <EventDecisions event={event} />
          </TabsContent>
          <TabsContent value="approvals" className="mt-4">
            <Card>
              <CardContent>
                <ApprovalHistory approvals={event.approvals} />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="audit" className="mt-4">
            <Card>
              <CardContent className="flex flex-col gap-6">
                <CommentForm
                  onSubmit={(c) => {
                    addEventComment(event.id, c)
                    toast.success('Comment added to audit trail')
                  }}
                />
                <AuditHistory entries={event.audit} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <DetailPanel
          title="Record details"
          items={[
            { label: 'Area', value: event.area },
            { label: 'Owner', value: event.owner },
            { label: 'Reported by', value: event.reportedBy },
            { label: kind === 'Complaint' ? 'Received' : 'Occurred', value: formatDate(event.occurredOn) },
            { label: 'Reported', value: formatDate(event.reportedOn) },
            { label: 'Due', value: <span className={overdue ? 'text-destructive' : undefined}>{formatDate(event.dueOn)}{overdue ? ' (overdue)' : ''}</span> },
            ...kindDetails(event),
            {
              label: 'Linked records',
              value: event.linkedRecords.length ? (
                <span className="flex flex-col gap-0.5">
                  {event.linkedRecords.map((ref) => {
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
          onConfirm={(comment) => confirm(pending, comment)}
        />
      )}
    </>
  )
}
