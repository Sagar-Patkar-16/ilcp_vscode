'use client'

import { useState } from 'react'
import { notFound } from 'next/navigation'
import { CheckCircle2, Download, Paperclip, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { DataTable, type DataTableColumn } from '@/components/ilcp/data-table'
import { StatusBadge } from '@/components/ilcp/status-badge'
import { DateFlag, Detail, EmptyNote, HistoryList, ProposedTag, SectionCard, staticNotice } from '@/components/ilcp/ops/ops-shared'
import { ScoreBar } from '@/components/ilcp/advanced/trend-chart'
import { DiSubnav, FindingLifecycle, FindingStatusBadge, ReviewStatusBadge, RiskBadge } from '@/components/ilcp/data-integrity/di-ui'
import { getFinding, getSystem, reviews, systemName, type DiFinding, type DiReview, type RemediationAction } from '@/lib/di-data'
import { formatDate, formatDateTime } from '@/lib/format'

const TABS = ['overview', 'reviews', 'evidence', 'remediation', 'summary', 'history'] as const
type Tab = (typeof TABS)[number]

export function DiFindingDetail({ id, initialTab }: { id: string; initialTab?: string }) {
  const [tab, setTab] = useState<Tab>((TABS as readonly string[]).includes(initialTab ?? '') ? (initialTab as Tab) : 'overview')
  const f = getFinding(id)
  if (!f) notFound()

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Data integrity', href: '/data-integrity' }, { label: 'Findings', href: '/data-integrity/findings' }, { label: f.id }]}
        eyebrow={`${f.id} · ${systemName(f.systemId)}`}
        title={f.title}
        description={`Raised ${formatDate(f.raisedOn)} by ${f.raisedBy} · Owner ${f.owner}`}
        meta={
          <>
            <FindingStatusBadge status={f.status} />
            <RiskBadge value={f.risk} />
          </>
        }
        actions={
          f.status !== 'Closed' ? (
            <Button onClick={() => staticNotice('Finding sent for QA verification')}>
              <CheckCircle2 data-icon="inline-start" />
              Submit for verification
            </Button>
          ) : (
            <Button variant="outline" onClick={() => staticNotice('Remediation summary export prepared')}>
              <Download data-icon="inline-start" />
              Export summary
            </Button>
          )
        }
      />
      <DiSubnav />
      <div className="flex flex-col gap-6">
        <DemoNotice>Static design preview on a mock finding. Uploads and approvals only show a confirmation.</DemoNotice>
        <SectionCard title="Finding lifecycle">
          <FindingLifecycle finding={f} />
        </SectionCard>
        <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
          <div className="overflow-x-auto">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="reviews">Source reviews</TabsTrigger>
              <TabsTrigger value="evidence">Evidence</TabsTrigger>
              <TabsTrigger value="remediation">Remediation</TabsTrigger>
              <TabsTrigger value="summary">Remediation summary</TabsTrigger>
              <TabsTrigger value="history">History</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="overview" className="pt-4">
            <Overview f={f} />
          </TabsContent>
          <TabsContent value="reviews" className="pt-4">
            <SourceReviews f={f} />
          </TabsContent>
          <TabsContent value="evidence" className="pt-4">
            <Evidence f={f} />
          </TabsContent>
          <TabsContent value="remediation" className="pt-4">
            <Remediation f={f} />
          </TabsContent>
          <TabsContent value="summary" className="pt-4">
            <Summary f={f} />
          </TabsContent>
          <TabsContent value="history" className="pt-4">
            <SectionCard title="Audit history">
              <HistoryList entries={f.history} />
            </SectionCard>
          </TabsContent>
        </Tabs>
      </div>
    </>
  )
}

function Overview({ f }: { f: DiFinding }) {
  const sys = getSystem(f.systemId)
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <SectionCard title="Finding" className="lg:col-span-2">
        <dl className="grid gap-4">
          <Detail label="Description">{f.description}</Detail>
          <Detail label="Impact assessment">{f.impact}</Detail>
          <Detail label="Root cause">{f.rootCause ?? <span className="text-muted-foreground">Not yet determined</span>}</Detail>
        </dl>
      </SectionCard>
      <SectionCard title="Classification">
        <dl className="grid gap-3">
          <Detail label="System">{sys ? `${sys.name} (${sys.id})` : f.systemId}</Detail>
          <Detail label="ALCOA+ principles">
            <span className="flex flex-wrap gap-1">
              {f.principles.map((p) => (
                <StatusBadge key={p} tone="info">{p}</StatusBadge>
              ))}
            </span>
          </Detail>
          <Detail label="Risk level">
            <RiskBadge value={f.risk} />
          </Detail>
          <Detail label="Linked CAPA">{f.capaId ? <span className="font-mono text-xs">{f.capaId}</span> : '—'}</Detail>
        </dl>
        {sys && (
          <div className="flex flex-col gap-3 border-t pt-4">
            <span className="text-xs font-medium text-muted-foreground">Affected principle scores</span>
            {f.principles.map((p) => (
              <ScoreBar key={p} label={p} value={sys.scores[p]} />
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  )
}

const reviewCols: DataTableColumn<DiReview>[] = [
  { id: 'id', header: 'Review ID', cell: (r) => <span className="font-mono text-xs font-medium">{r.id}</span> },
  { id: 'type', header: 'Type', cell: (r) => <span className="whitespace-nowrap text-sm">{r.type}</span> },
  { id: 'record', header: 'Record reference', cell: (r) => <span className="block min-w-44 text-sm">{r.recordRef}</span> },
  { id: 'activity', header: 'Activity / user', cell: (r) => <span className="block min-w-44 text-sm">{`${r.activity} · ${r.user}`}</span> },
  { id: 'time', header: 'Timestamp', cell: (r) => <span className="whitespace-nowrap text-sm tabular-nums">{formatDateTime(r.timestamp)}</span> },
  { id: 'reviewer', header: 'Reviewer', cell: (r) => <span className="whitespace-nowrap text-sm">{r.reviewer}</span> },
  { id: 'status', header: 'Status', cell: (r) => <ReviewStatusBadge status={r.status} /> },
]

function SourceReviews({ f }: { f: DiFinding }) {
  const rows = reviews.filter((r) => f.reviewIds.includes(r.id))
  if (!rows.length) return <EmptyNote>This finding was raised directly and is not linked to a logged review.</EmptyNote>
  return (
    <SectionCard title="Source reviews">
      <DataTable caption={`Reviews that raised ${f.id}`} columns={reviewCols} rows={rows} getRowId={(r) => r.id} />
      {rows.map((r) => (
        <p key={r.id} className="text-sm text-muted-foreground">
          <span className="font-mono text-xs text-foreground">{r.id}</span> {r.observations}
        </p>
      ))}
    </SectionCard>
  )
}

function Evidence({ f }: { f: DiFinding }) {
  return (
    <SectionCard
      title="Evidence"
      description="Audit trail extracts, screenshots, interview notes and procedures supporting the finding."
      action={
        <Button variant="outline" size="sm" onClick={() => staticNotice('Evidence upload placeholder')}>
          <Upload data-icon="inline-start" />
          Add evidence
        </Button>
      }
    >
      <ul className="flex flex-col divide-y">
        {f.evidence.map((e) => (
          <li key={e.name} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
            <span className="flex min-w-0 items-center gap-3">
              <Paperclip className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-medium">{e.name}</span>
                <span className="text-xs text-muted-foreground">{`${e.kind} · added by ${e.addedBy} on ${formatDate(e.addedOn)}`}</span>
              </span>
            </span>
            <Button variant="ghost" size="sm" onClick={() => staticNotice('Evidence preview is not available in the prototype')}>
              View
            </Button>
          </li>
        ))}
      </ul>
      <div className="flex h-24 items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">Drop files here to attach evidence</div>
    </SectionCard>
  )
}

const actionTone = { Open: 'neutral', 'In progress': 'warning', Done: 'success' } as const
const actionCols: DataTableColumn<RemediationAction>[] = [
  { id: 'id', header: 'No.', cell: (a) => <span className="font-mono text-xs">{a.id}</span> },
  { id: 'action', header: 'Action', cell: (a) => <span className="block min-w-64 text-sm">{a.action}</span> },
  { id: 'owner', header: 'Owner', cell: (a) => <span className="whitespace-nowrap text-sm">{a.owner}</span> },
  {
    id: 'due',
    header: 'Due',
    cell: (a) => (
      <span className="flex flex-col gap-1">
        <span className="whitespace-nowrap text-sm tabular-nums">{formatDate(a.due)}</span>
        {a.status !== 'Done' && <DateFlag date={a.due} warnWithin={7} />}
      </span>
    ),
  },
  { id: 'status', header: 'Status', cell: (a) => <StatusBadge tone={actionTone[a.status]}>{a.status}</StatusBadge> },
]

function Remediation({ f }: { f: DiFinding }) {
  const done = f.actions.filter((a) => a.status === 'Done').length
  return (
    <SectionCard title="Remediation plan" description={`${done} of ${f.actions.length} actions complete.`}>
      <ScoreBar label="Remediation progress" value={Math.round((done / f.actions.length) * 100)} />
      <DataTable caption={`Remediation actions for ${f.id}`} columns={actionCols} rows={f.actions} getRowId={(a) => a.id} />
    </SectionCard>
  )
}

function Summary({ f }: { f: DiFinding }) {
  const done = f.actions.filter((a) => a.status === 'Done').length
  return (
    <SectionCard title="Remediation summary" description="Report view of the finding for QA sign-off." action={<ProposedTag />}>
      <article className="flex flex-col gap-5 rounded-md border bg-background p-5 text-sm">
        <header className="flex flex-wrap items-start justify-between gap-3 border-b pb-4">
          <div className="flex flex-col">
            <span className="font-mono text-xs text-muted-foreground">{f.id}</span>
            <h3 className="text-base font-semibold">{f.title}</h3>
          </div>
          <FindingStatusBadge status={f.status} />
        </header>
        <dl className="grid gap-4 sm:grid-cols-3">
          <Detail label="System">{systemName(f.systemId)}</Detail>
          <Detail label="Risk level">{f.risk}</Detail>
          <Detail label="Principles">{f.principles.join(', ')}</Detail>
          <Detail label="Raised">{formatDate(f.raisedOn)}</Detail>
          <Detail label="Owner">{f.owner}</Detail>
          <Detail label="Actions complete">{`${done} / ${f.actions.length}`}</Detail>
        </dl>
        <section className="flex flex-col gap-1">
          <h4 className="font-medium">Root cause</h4>
          <p className="text-muted-foreground">{f.rootCause ?? 'Investigation ongoing.'}</p>
        </section>
        <section className="flex flex-col gap-1">
          <h4 className="font-medium">Actions taken</h4>
          <ul className="list-disc pl-5 text-muted-foreground">
            {f.actions.map((a) => (
              <li key={a.id}>{`${a.action} (${a.status.toLowerCase()})`}</li>
            ))}
          </ul>
        </section>
        <section className="flex flex-col gap-1">
          <h4 className="font-medium">Closure summary</h4>
          <p className="text-muted-foreground">{f.closureSummary ?? 'Pending effectiveness verification by QA.'}</p>
        </section>
        <footer className="grid gap-4 border-t pt-4 sm:grid-cols-2">
          <Detail label="Prepared by">{f.owner}</Detail>
          <Detail label="QA approval">{f.status === 'Closed' ? 'Approved' : 'Awaiting signature'}</Detail>
        </footer>
      </article>
    </SectionCard>
  )
}
