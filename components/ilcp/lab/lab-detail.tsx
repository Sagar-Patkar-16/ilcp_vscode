'use client'

import { useState } from 'react'
import { notFound } from 'next/navigation'
import { Check, Download, Paperclip, Send, Upload, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { DataTable, type DataTableColumn } from '@/components/ilcp/data-table'
import { StatusBadge } from '@/components/ilcp/status-badge'
import { DateFlag, Detail, EmptyNote, HistoryList, ProposedTag, SectionCard, staticNotice } from '@/components/ilcp/ops/ops-shared'
import { TrendChart } from '@/components/ilcp/advanced/trend-chart'
import { InvLifecycle, InvReviewBadge, InvStageBadge, InvTypeBadge, LabSubnav } from '@/components/ilcp/lab/lab-ui'
import { INV_TYPE_INFO, getInvestigation, type ChecklistItem, type Investigation, type TestRecord } from '@/lib/lab-data'
import { formatDate } from '@/lib/format'
import { LAB_ROUTING } from '@/lib/workflow-routing'
import { labReturn, RoutingPanel } from '@/components/ilcp/workflows/workflow-routing'

const TABS = ['assessment', 'details', 'evidence', 'rootcause', 'qa', 'closure', 'history'] as const
type Tab = (typeof TABS)[number]

export function LabDetail({ id, initialTab }: { id: string; initialTab?: string }) {
  const [tab, setTab] = useState<Tab>((TABS as readonly string[]).includes(initialTab ?? '') ? (initialTab as Tab) : 'assessment')
  const inv = getInvestigation(id)
  if (!inv) notFound()
  const info = INV_TYPE_INFO[inv.type]

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Laboratory investigations', href: '/lab-investigations' }, { label: `${inv.type} register`, href: `/lab-investigations/${info.slug}` }, { label: inv.id }]}
        eyebrow={`${inv.id} · ${info.name}`}
        title={inv.title}
        description={`Raised ${formatDate(inv.raisedOn)} by ${inv.raisedBy} · Owner ${inv.owner} · Due ${formatDate(inv.dueOn)}`}
        meta={
          <>
            <InvTypeBadge type={inv.type} />
            <InvStageBadge stage={inv.stage} />
            <InvReviewBadge status={inv.reviewStatus} />
            {inv.stage !== 'Closed' && <DateFlag date={inv.dueOn} warnWithin={7} />}
          </>
        }
        actions={
          inv.stage === 'Closed' ? (
            <Button variant="outline" onClick={() => staticNotice('Investigation report export prepared')}>
              <Download data-icon="inline-start" />
              Export report
            </Button>
          ) : (
            <Button onClick={() => staticNotice('Investigation submitted for QA review')} disabled={inv.reviewStatus === 'Under QA review'}>
              <Send data-icon="inline-start" />
              Submit for QA review
            </Button>
          )
        }
      />
      <LabSubnav />
      <div className="flex flex-col gap-6">
        <DemoNotice>Static design preview on a mock investigation. No investigation logic or result evaluation is performed.</DemoNotice>
        <RoutingPanel className="mb-0" status={inv.stage} routing={LAB_ROUTING} returned={labReturn(inv)} />
        <SectionCard title="Investigation lifecycle">
          <InvLifecycle inv={inv} />
        </SectionCard>
        <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
          <div className="overflow-x-auto">
            <TabsList>
              <TabsTrigger value="assessment">Initial assessment</TabsTrigger>
              <TabsTrigger value="details">Investigation details</TabsTrigger>
              <TabsTrigger value="evidence">Evidence / testing</TabsTrigger>
              <TabsTrigger value="rootcause">Root cause</TabsTrigger>
              <TabsTrigger value="qa">QA review</TabsTrigger>
              <TabsTrigger value="closure">Closure report</TabsTrigger>
              <TabsTrigger value="history">History</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="assessment" className="pt-4">
            <Assessment inv={inv} />
          </TabsContent>
          <TabsContent value="details" className="pt-4">
            <Details inv={inv} />
          </TabsContent>
          <TabsContent value="evidence" className="pt-4">
            <Evidence inv={inv} />
          </TabsContent>
          <TabsContent value="rootcause" className="pt-4">
            <RootCause inv={inv} />
          </TabsContent>
          <TabsContent value="qa" className="pt-4">
            <QaReview inv={inv} />
          </TabsContent>
          <TabsContent value="closure" className="pt-4">
            <Closure inv={inv} />
          </TabsContent>
          <TabsContent value="history" className="pt-4">
            <SectionCard title="Audit history">
              <HistoryList entries={inv.history} />
            </SectionCard>
          </TabsContent>
        </Tabs>
      </div>
    </>
  )
}

const answerTone = { Yes: 'success', No: 'danger', 'N/A': 'neutral', Pending: 'warning' } as const

function Assessment({ inv }: { inv: Investigation }) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <SectionCard title="Initial assessment" className="lg:col-span-2">
        <p className="text-sm">{inv.initialAssessment}</p>
        <div className="flex items-center justify-between gap-2 border-t pt-4">
          <h3 className="text-sm font-medium">{inv.type === 'Lab deviation' ? 'Impact checklist' : 'Phase I laboratory checklist'}</h3>
          <ProposedTag />
        </div>
        <ul className="flex flex-col divide-y">
          {inv.checklist.map((c: ChecklistItem) => (
            <li key={c.item} className="flex flex-wrap items-start justify-between gap-3 py-2.5">
              <span className="flex flex-col">
                <span className="text-sm">{c.item}</span>
                {c.note && <span className="text-xs text-muted-foreground">{c.note}</span>}
              </span>
              <StatusBadge tone={answerTone[c.answer]}>{c.answer}</StatusBadge>
            </li>
          ))}
        </ul>
      </SectionCard>
      <SectionCard title="Result under investigation">
        <dl className="grid gap-3">
          <Detail label="Product / batch">{`${inv.product} · ${inv.batch}`}</Detail>
          <Detail label="Sample / test reference">{inv.sampleRef}</Detail>
          <Detail label="Test">{inv.test}</Detail>
          <Detail label="Method">
            <span className="font-mono text-xs">{inv.method}</span>
          </Detail>
          <Detail label="Specification">{inv.specification}</Detail>
          <Detail label="Observed result">
            <span className="font-semibold text-destructive">{inv.observedResult}</span>
          </Detail>
        </dl>
      </SectionCard>
    </div>
  )
}

function Details({ inv }: { inv: Investigation }) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <SectionCard title={`${inv.type}-specific details`} className="lg:col-span-2" action={<ProposedTag />}>
        {inv.type === 'OOS' && (
          <dl className="grid gap-4 sm:grid-cols-3">
            <Detail label="Current phase">{inv.phase ?? '—'}</Detail>
            <Detail label="Specification">{inv.specification}</Detail>
            <Detail label="Observed result">{inv.observedResult}</Detail>
            <Detail label="Phase I outcome">{inv.checklist.some((c) => c.answer === 'No') ? 'Assignable lab error found' : 'No assignable lab error'}</Detail>
          </dl>
        )}
        {inv.type === 'OOT' && inv.trend && (
          <TrendChart
            title={`${inv.test} trend for ${inv.batch}`}
            labels={inv.trend.labels}
            unit={inv.trend.unit}
            series={[{ label: `${inv.batch} result`, values: inv.trend.values, className: 'text-primary' }]}
            limits={[{ label: 'Trend limit', value: inv.trend.upper, tone: 'warning' }]}
            min={0}
          />
        )}
        {inv.type === 'OOE' && (
          <dl className="grid gap-4 sm:grid-cols-2">
            <Detail label="Expected outcome">{inv.expectedRange ?? '—'}</Detail>
            <Detail label="Observed result">{inv.observedResult}</Detail>
            <Detail label="Specification status">{inv.specification}</Detail>
          </dl>
        )}
        {inv.type === 'Lab deviation' && (
          <dl className="grid gap-4 sm:grid-cols-2">
            <Detail label="Deviation category">{inv.deviationCategory ?? '—'}</Detail>
            <Detail label="Requirement">{inv.specification}</Detail>
            <Detail label="Observed event">{inv.observedResult}</Detail>
          </dl>
        )}
      </SectionCard>
      <SectionCard title="Ownership">
        <dl className="grid gap-3">
          <Detail label="Investigation owner">{inv.owner}</Detail>
          <Detail label="Raised by">{inv.raisedBy}</Detail>
          <Detail label="Raised on">{formatDate(inv.raisedOn)}</Detail>
          <Detail label="Target completion">{formatDate(inv.dueOn)}</Detail>
          <Detail label="QA reviewer">{inv.qaReviewer ?? 'Not assigned'}</Detail>
        </dl>
      </SectionCard>
    </div>
  )
}

const outcomeTone = { 'Confirms original': 'danger', 'Invalidates original': 'success', Pending: 'warning', Supporting: 'info' } as const
const testCols: DataTableColumn<TestRecord>[] = [
  { id: 'id', header: 'No.', cell: (t) => <span className="font-mono text-xs">{t.id}</span> },
  { id: 'test', header: 'Test performed', cell: (t) => <span className="block min-w-48 text-sm">{t.test}</span> },
  { id: 'analyst', header: 'Analyst', cell: (t) => <span className="whitespace-nowrap text-sm">{t.analyst}</span> },
  { id: 'date', header: 'Date', cell: (t) => <span className="whitespace-nowrap text-sm tabular-nums">{formatDate(t.date)}</span> },
  { id: 'result', header: 'Result', cell: (t) => <span className="whitespace-nowrap text-sm font-medium">{t.result}</span> },
  { id: 'outcome', header: 'Outcome', cell: (t) => <StatusBadge tone={outcomeTone[t.outcome]}>{t.outcome}</StatusBadge> },
]

function Evidence({ inv }: { inv: Investigation }) {
  return (
    <div className="flex flex-col gap-6">
      <SectionCard title="Testing review" description="Re-injections, re-tests and supporting tests performed during the investigation.">
        {inv.tests.length ? <DataTable caption={`Testing for ${inv.id}`} columns={testCols} rows={inv.tests} getRowId={(t) => t.id} /> : <EmptyNote>No additional testing recorded.</EmptyNote>}
      </SectionCard>
      <SectionCard
        title="Evidence"
        action={
          <Button variant="outline" size="sm" onClick={() => staticNotice('Evidence upload placeholder')}>
            <Upload data-icon="inline-start" />
            Add evidence
          </Button>
        }
      >
        {inv.evidence.length ? (
          <ul className="flex flex-col divide-y">
            {inv.evidence.map((e) => (
              <li key={e.name} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <Paperclip className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-medium">{e.name}</span>
                  <span className="text-xs text-muted-foreground">{`${e.kind} · ${e.addedBy} · ${formatDate(e.addedOn)}`}</span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyNote>No evidence attached yet.</EmptyNote>
        )}
        <div className="flex h-24 items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">Drop chromatograms, logbooks or photographs here</div>
      </SectionCard>
    </div>
  )
}

function RootCause({ inv }: { inv: Investigation }) {
  return (
    <SectionCard title="Root-cause summary">
      <dl className="grid gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Detail label="Root-cause category">{inv.rootCauseCategory ?? 'Not determined'}</Detail>
          <ProposedTag />
        </div>
        <Detail label="Root cause">{inv.rootCause ?? <span className="text-muted-foreground">Investigation ongoing</span>}</Detail>
        <Detail label="Conclusion">{inv.conclusion ?? <span className="text-muted-foreground">Not yet concluded</span>}</Detail>
        <Detail label="Linked CAPA">{inv.capaId ? <span className="font-mono text-xs">{inv.capaId}</span> : '—'}</Detail>
      </dl>
    </SectionCard>
  )
}

function QaReview({ inv }: { inv: Investigation }) {
  const canReview = inv.reviewStatus === 'Under QA review'
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <SectionCard title="QA review" className="lg:col-span-2">
        <dl className="grid gap-4 sm:grid-cols-2">
          <Detail label="Review status">
            <InvReviewBadge status={inv.reviewStatus} />
          </Detail>
          <Detail label="QA reviewer">{inv.qaReviewer ?? 'Not assigned'}</Detail>
        </dl>
        <Detail label="QA comments">{inv.qaComments ?? <span className="text-muted-foreground">No comments yet</span>}</Detail>
        {canReview && (
          <div className="flex flex-wrap gap-2 border-t pt-4">
            <Button onClick={() => staticNotice('Investigation approved')}>
              <Check data-icon="inline-start" />
              Approve
            </Button>
            <Button variant="outline" onClick={() => staticNotice('Investigation returned to owner')}>
              <X data-icon="inline-start" />
              Return to owner
            </Button>
          </div>
        )}
      </SectionCard>
      <SectionCard title="Review checklist" action={<ProposedTag />}>
        <ul className="flex flex-col gap-2 text-sm">
          {['Root cause supported by evidence', 'Product impact assessed', 'CAPA raised where required', 'Conclusion consistent with data'].map((c) => (
            <li key={c} className="flex items-center gap-2">
              <span className="size-4 shrink-0 rounded border" aria-hidden />
              {c}
            </li>
          ))}
        </ul>
      </SectionCard>
    </div>
  )
}

function Closure({ inv }: { inv: Investigation }) {
  return (
    <SectionCard title="Investigation closure report" description="Report view for sign-off and archive.">
      <article className="flex flex-col gap-5 rounded-md border bg-background p-5 text-sm">
        <header className="flex flex-wrap items-start justify-between gap-3 border-b pb-4">
          <div className="flex flex-col">
            <span className="font-mono text-xs text-muted-foreground">{`${inv.id} · ${inv.type}`}</span>
            <h3 className="text-base font-semibold">{inv.title}</h3>
          </div>
          <InvStageBadge stage={inv.stage} />
        </header>
        <dl className="grid gap-4 sm:grid-cols-3">
          <Detail label="Product / batch">{`${inv.product} · ${inv.batch}`}</Detail>
          <Detail label="Test / method">{`${inv.test} · ${inv.method}`}</Detail>
          <Detail label="Specification">{inv.specification}</Detail>
          <Detail label="Observed result">{inv.observedResult}</Detail>
          <Detail label="Root cause">{inv.rootCauseCategory ?? 'Not determined'}</Detail>
          <Detail label="Owner">{inv.owner}</Detail>
        </dl>
        <section className="flex flex-col gap-1">
          <h4 className="font-medium">Conclusion</h4>
          <p className="text-muted-foreground">{inv.conclusion ?? 'Not yet concluded.'}</p>
        </section>
        <section className="flex flex-col gap-1">
          <h4 className="font-medium">Closure summary</h4>
          <p className="text-muted-foreground">{inv.closureSummary ?? 'Closure summary will be completed after QA approval.'}</p>
        </section>
        <footer className="grid gap-4 border-t pt-4 sm:grid-cols-2">
          <Detail label="Investigation owner">{inv.owner}</Detail>
          <Detail label="QA approval">{inv.reviewStatus === 'Approved' ? `Approved by ${inv.qaReviewer}` : 'Awaiting approval'}</Detail>
        </footer>
      </article>
    </SectionCard>
  )
}
