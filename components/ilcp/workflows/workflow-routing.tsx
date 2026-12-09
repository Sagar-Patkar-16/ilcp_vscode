'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowRight, ChevronRight, CornerUpLeft, XCircle } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { daysUntil, formatDate } from '@/lib/format'
import { investigations, type Investigation } from '@/lib/lab-data'
import { canView, ROLE_TONE } from '@/lib/roles'
import type { ReturnInfo } from '@/lib/types'
import { cn } from '@/lib/utils'
import {
  buildReturnInfo,
  CAPA_QUEUE_ORDER,
  CAPA_ROUTING,
  CHANGE_QUEUE_ORDER,
  CHANGE_ROUTING,
  DEVIATION_QUEUE_ORDER,
  DEVIATION_ROUTING,
  LAB_QUEUE_ORDER,
  LAB_ROUTING,
  WORKFLOW_MAPS,
  type RoutingSource,
  type StageRouting,
} from '@/lib/workflow-routing'
import { PageHeader } from '../page-header'
import { SeverityBadge, StatusBadge } from '../status-badge'
import { useRole } from '../role-store'
import { useWorkspace } from '../workspace-store'

function SourceBadge({ source, what }: { source: RoutingSource; what: string }) {
  return <StatusBadge tone={source === 'Documented' ? 'success' : 'warning'}>{`${what}: ${source.toLowerCase()}`}</StatusBadge>
}

/** Lab investigations are static mock records; their QA return is derived from the review fields. */
export function labReturn(inv: Investigation): ReturnInfo | undefined {
  if (inv.reviewStatus !== 'Returned') return undefined
  const entry = inv.history.find((h) => /returned/i.test(h.action))
  return buildReturnInfo(
    'Returned',
    LAB_ROUTING,
    'QA review',
    inv.stage,
    inv.owner,
    inv.qaReviewer ?? entry?.actor ?? 'QA reviewer',
    (inv.qaComments ?? 'No reason recorded.').replace(/^Returned:\s*/i, ''),
    entry?.at ?? inv.raisedOn,
  )
}

export function ReturnBanner({ info }: { info: ReturnInfo }) {
  const rejected = info.kind === 'Rejected'
  const Icon = rejected ? XCircle : CornerUpLeft
  return (
    <div role="status" className={cn('flex gap-3 rounded-lg border p-3', rejected ? 'border-destructive/40 bg-destructive/5' : 'border-amber-500/40 bg-amber-500/5')}>
      <Icon className={cn('mt-0.5 size-4 shrink-0', rejected ? 'text-destructive' : 'text-amber-600')} aria-hidden />
      <div className="flex min-w-0 flex-col gap-1.5 text-sm">
        <p className="font-medium">
          {rejected ? `Rejected at ${info.fromStage}` : `Returned from ${info.fromStage} to ${info.toStage}`}
        </p>
        <dl className="grid gap-x-4 gap-y-1 text-xs sm:grid-cols-[auto_1fr]">
          <dt className="text-muted-foreground">{rejected ? 'Rejected by' : 'Returned by'}</dt>
          <dd className="flex flex-wrap items-center gap-1.5">
            {info.by}
            <StatusBadge tone={ROLE_TONE[info.byRole]}>{info.byRole}</StatusBadge>
            <span className="text-muted-foreground">· {formatDate(info.on)}</span>
          </dd>
          <dt className="text-muted-foreground">{rejected ? 'Originating owner' : 'Owner to revise'}</dt>
          <dd>{info.owner}</dd>
          <dt className="text-muted-foreground">Reason</dt>
          <dd className="leading-relaxed">{info.reason || 'No reason recorded.'}</dd>
        </dl>
      </div>
    </div>
  )
}

/** Shows which role owns the record's current stage, where it routes next, and any return/rejection. */
export function RoutingPanel({ status, routing, returned, className }: { status: string; routing: Record<string, StageRouting>; returned?: ReturnInfo; className?: string }) {
  const { role } = useRole()
  const current = routing[status]
  if (!current) return null
  const next = current.next ? routing[current.next] : undefined
  const mine = current.role === role
  return (
    <Card className={cn('mb-6', className)}>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle>Routing</CardTitle>
          <SourceBadge source="Proposed" what="Role ownership" />
        </div>
        <CardDescription>Who acts on this record now, and where it goes next.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {returned && <ReturnBanner info={returned} />}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className={cn('flex-1 rounded-lg border p-3', mine && 'border-primary bg-primary/5')}>
            <p className="text-xs text-muted-foreground">Current stage · {status}</p>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-sm font-medium">
              <StatusBadge tone={ROLE_TONE[current.role]}>{current.role}</StatusBadge>
              {current.action}
            </p>
            {mine && <p className="mt-1 text-xs font-medium text-primary">This step is assigned to your active role.</p>}
          </div>
          {next && current.next && (
            <>
              <ChevronRight className="hidden size-5 shrink-0 text-muted-foreground sm:block" aria-hidden />
              <div className="flex-1 rounded-lg border border-dashed p-3">
                <p className="text-xs text-muted-foreground">Routes next to · {current.next}</p>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-sm font-medium">
                  <StatusBadge tone={ROLE_TONE[next.role]}>{next.role}</StatusBadge>
                  {next.action}
                </p>
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

type QueueRow = { id: string; title: string; href: string; status: string; dueOn?: string; meta?: ReactNode; returned?: ReturnInfo }

function Queues({ order, routing, rows }: { order: string[]; routing: Record<string, StageRouting>; rows: QueueRow[] }) {
  const { role } = useRole()
  return (
    <div className={cn('grid gap-4 md:grid-cols-2', order.length > 4 ? 'xl:grid-cols-5' : 'xl:grid-cols-4')}>
      {order.map((stage) => {
        const r = routing[stage]
        const list = rows.filter((d) => d.status === stage).sort((a, b) => (a.dueOn ?? '').localeCompare(b.dueOn ?? ''))
        const mine = r.role === role
        const qid = `q-${stage.replace(/\W+/g, '-')}`
        return (
          <section key={stage} aria-labelledby={qid} className={cn('flex flex-col rounded-xl border bg-card', mine && 'border-primary ring-1 ring-primary/30')}>
            <header className="flex flex-col gap-1.5 border-b p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 id={qid} className="text-sm font-semibold">
                  {stage}
                </h3>
                <span className="text-sm font-semibold tabular-nums text-muted-foreground">{list.length}</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <StatusBadge tone={ROLE_TONE[r.role]}>{r.role}</StatusBadge>
                {mine && <StatusBadge tone="info">Your queue</StatusBadge>}
              </div>
              <p className="text-xs text-muted-foreground">{r.action}</p>
            </header>
            {list.length === 0 ? (
              <p className="p-4 text-sm text-muted-foreground">No records at this stage.</p>
            ) : (
              <ul className="flex flex-col divide-y">
                {list.map((d) => {
                  const overdue = d.dueOn ? daysUntil(d.dueOn) < 0 : false
                  return (
                    <li key={d.id}>
                      <Link href={d.href} className="flex flex-col gap-1 p-4 outline-none hover:bg-muted/50 focus-visible:bg-muted">
                        <span className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-xs text-muted-foreground">{d.id}</span>
                          {d.returned && <StatusBadge tone="warning">{`Returned from ${d.returned.fromStage}`}</StatusBadge>}
                        </span>
                        <span className="text-sm font-medium leading-snug">{d.title}</span>
                        <span className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          {d.meta}
                          {d.dueOn && <span className={overdue ? 'font-medium text-destructive' : undefined}>Due {formatDate(d.dueOn)}</span>}
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        )
      })}
    </div>
  )
}

type ReturnRow = { module: string; id: string; title: string; href: string; info: ReturnInfo; currentRole?: StageRouting['role'] }

function useReturnRows(): ReturnRow[] {
  const { role } = useRole()
  const { deviations, capas, changes } = useWorkspace()
  const rows: ReturnRow[] = [
    ...deviations.filter((d) => d.returned).map((d) => ({ module: 'Deviations', id: d.id, title: d.title, href: `/quality/deviations/${d.id}`, info: d.returned!, currentRole: DEVIATION_ROUTING[d.status].role })),
    ...capas.filter((c) => c.returned).map((c) => ({ module: 'CAPA', id: c.id, title: c.title, href: `/quality/capa/${c.id}`, info: c.returned!, currentRole: CAPA_ROUTING[c.status].role })),
    ...changes.filter((c) => c.returned).map((c) => ({ module: 'Change control', id: c.id, title: c.title, href: `/quality/change-control/${c.id}`, info: c.returned!, currentRole: c.returned!.kind === 'Rejected' ? undefined : CHANGE_ROUTING[c.status].role })),
    ...investigations.flatMap((i) => {
      const info = labReturn(i)
      return info ? [{ module: 'Laboratory investigations', id: i.id, title: i.title, href: `/lab-investigations/${i.id}`, info, currentRole: LAB_ROUTING[i.stage].role }] : []
    }),
  ]
  return rows.filter((r) => canView(role, r.href.split('/').slice(0, r.module === 'Laboratory investigations' ? 2 : 3).join('/'))).sort((a, b) => b.info.on.localeCompare(a.info.on))
}

function ReturnedList() {
  const { role } = useRole()
  const rows = useReturnRows()
  if (rows.length === 0) return <p className="rounded-xl border p-6 text-sm text-muted-foreground">No returned or rejected records in modules your role can view.</p>
  return (
    <ul className="flex flex-col gap-3">
      {rows.map((r) => (
        <li key={r.id}>
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="font-mono">{r.id}</span>
                    <span>{r.module}</span>
                  </span>
                  <CardTitle className="text-base">
                    <Link href={r.href} className="hover:underline">
                      {r.title}
                    </Link>
                  </CardTitle>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <StatusBadge tone={r.info.kind === 'Rejected' ? 'danger' : 'warning'}>{r.info.kind}</StatusBadge>
                  {r.currentRole && r.currentRole === role && <StatusBadge tone="info">Back with your role</StatusBadge>}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ReturnBanner info={r.info} />
            </CardContent>
          </Card>
        </li>
      ))}
    </ul>
  )
}

function WorkflowMaps() {
  const { role } = useRole()
  return (
    <div className="flex flex-col gap-4">
      {WORKFLOW_MAPS.filter((w) => canView(role, w.href)).map((w) => (
        <Card key={w.module}>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle>
                <Link href={w.href} className="inline-flex items-center gap-1 hover:underline">
                  {w.module}
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </CardTitle>
              <div className="flex flex-wrap gap-1.5">
                <SourceBadge source={w.stagesSource} what="Stages" />
                <SourceBadge source={w.rolesSource} what="Roles" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ol className="flex flex-col gap-2 lg:flex-row lg:items-stretch">
              {w.stages.map((s, i) => (
                <li key={s.name} className="flex flex-1 items-center gap-2">
                  <div className={cn('flex h-full flex-1 flex-col gap-1.5 rounded-lg border p-3', s.role === role && 'border-primary bg-primary/5')}>
                    <span className="text-xs font-medium text-muted-foreground">
                      {i + 1}. {s.name}
                    </span>
                    <StatusBadge tone={ROLE_TONE[s.role]}>{s.role}</StatusBadge>
                    <span className="text-xs leading-relaxed">{s.action}</span>
                  </div>
                  {i < w.stages.length - 1 && <ChevronRight className="hidden size-4 shrink-0 text-muted-foreground lg:block" aria-hidden />}
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function ModuleQueues() {
  const { role } = useRole()
  const { deviations, capas, changes } = useWorkspace()
  const modules = [
    {
      key: 'deviations',
      label: 'Deviations',
      href: '/quality/deviations',
      node: (
        <Queues
          order={DEVIATION_QUEUE_ORDER}
          routing={DEVIATION_ROUTING}
          rows={deviations.map((d) => ({ id: d.id, title: d.title, href: `/quality/deviations/${d.id}`, status: d.status, dueOn: d.dueOn, returned: d.returned, meta: <SeverityBadge severity={d.severity} /> }))}
        />
      ),
    },
    {
      key: 'capa',
      label: 'CAPA',
      href: '/quality/capa',
      node: (
        <Queues
          order={CAPA_QUEUE_ORDER}
          routing={CAPA_ROUTING}
          rows={capas.map((c) => ({ id: c.id, title: c.title, href: `/quality/capa/${c.id}`, status: c.status, dueOn: c.dueOn, returned: c.returned, meta: <span>{`${c.type} · ${c.priority}`}</span> }))}
        />
      ),
    },
    {
      key: 'change',
      label: 'Change control',
      href: '/quality/change-control',
      node: (
        <Queues
          order={CHANGE_QUEUE_ORDER}
          routing={CHANGE_ROUTING}
          rows={changes.map((c) => ({ id: c.id, title: c.title, href: `/quality/change-control/${c.id}`, status: c.status, dueOn: c.targetDate, returned: c.returned, meta: <SeverityBadge severity={c.classification} /> }))}
        />
      ),
    },
    {
      key: 'lab',
      label: 'Lab investigations',
      href: '/lab-investigations',
      node: (
        <Queues
          order={LAB_QUEUE_ORDER}
          routing={LAB_ROUTING}
          rows={investigations.map((i) => ({ id: i.id, title: i.title, href: `/lab-investigations/${i.id}`, status: i.stage, dueOn: i.dueOn, returned: labReturn(i), meta: <span>{i.type}</span> }))}
        />
      ),
    },
  ].filter((m) => canView(role, m.href))

  if (modules.length === 0) return <p className="rounded-xl border p-6 text-sm text-muted-foreground">Your role has no workflow queues.</p>
  return (
    <Tabs defaultValue={modules[0].key}>
      <TabsList className="flex-wrap">
        {modules.map((m) => (
          <TabsTrigger key={m.key} value={m.key}>
            {m.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {modules.map((m) => (
        <TabsContent key={m.key} value={m.key} className="mt-4">
          {m.node}
        </TabsContent>
      ))}
    </Tabs>
  )
}

export function WorkflowRouting() {
  const { role } = useRole()
  const returnedCount = useReturnRows().length
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Workflow routing' }]}
        title="Workflow routing"
        description={`Which role owns each workflow stage. Queues highlighted in blue belong to your active role (${role}). Role ownership is a proposed model; stage names follow each module's status model.`}
      />
      <Tabs defaultValue="queues">
        <TabsList>
          <TabsTrigger value="queues">Recipient queues</TabsTrigger>
          <TabsTrigger value="returned">{`Returned & rejected (${returnedCount})`}</TabsTrigger>
          <TabsTrigger value="maps">Workflow maps</TabsTrigger>
        </TabsList>
        <TabsContent value="queues" className="mt-4">
          <ModuleQueues />
        </TabsContent>
        <TabsContent value="returned" className="mt-4">
          <ReturnedList />
        </TabsContent>
        <TabsContent value="maps" className="mt-4">
          <WorkflowMaps />
        </TabsContent>
      </Tabs>
    </>
  )
}
