'use client'

import { useState } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Download, PackageOpen, Paperclip, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { DataTable, type DataTableColumn } from '@/components/ilcp/data-table'
import { DateFlag, Detail, HistoryList, ProposedTag, SectionCard, staticNotice } from '@/components/ilcp/ops/ops-shared'
import { TrendChart, type TrendLimit } from '@/components/ilcp/advanced/trend-chart'
import { PullCalendar, PullStatusBadge, PullTimeAlert, SampleStatusBadge, StabilitySubnav, StudyStatusBadge } from '@/components/ilcp/stability/stability-ui'
import { getStudy, samplesFor, timePointsFor, type StabilitySample, type StabilityStudy, type TimePoint } from '@/lib/stability-data'
import { formatDate } from '@/lib/format'

const TABS = ['details', 'schedule', 'samples', 'results', 'summary', 'history'] as const
type Tab = (typeof TABS)[number]

export function StabilityDetail({ id, initialTab }: { id: string; initialTab?: string }) {
  const [tab, setTab] = useState<Tab>((TABS as readonly string[]).includes(initialTab ?? '') ? (initialTab as Tab) : 'details')
  const study = getStudy(id)
  if (!study) notFound()
  const points = timePointsFor(study)
  const done = points.filter((p) => p.pulled).length

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Stability', href: '/stability' }, { label: 'Protocol register', href: '/stability/protocols' }, { label: study.id }]}
        eyebrow={`${study.id} · ${study.studyType}`}
        title={study.title}
        description={`${study.product} · Batch ${study.batch} · ${study.condition} · Owner ${study.owner}`}
        meta={
          <>
            <StudyStatusBadge status={study.status} />
            <span className="text-xs tabular-nums text-muted-foreground">{`${done} of ${points.length} time points pulled`}</span>
          </>
        }
        actions={
          <Button variant="outline" onClick={() => staticNotice('Study report export prepared')}>
            <Download data-icon="inline-start" />
            Export summary
          </Button>
        }
      />
      <StabilitySubnav />
      <div className="flex flex-col gap-6">
        <DemoNotice>Static design preview on a mock study. Trend charts plot recorded values only; no regression or shelf-life estimate is computed.</DemoNotice>
        <PullTimeAlert points={points} />
        <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
          <div className="overflow-x-auto">
            <TabsList>
              <TabsTrigger value="details">Study details</TabsTrigger>
              <TabsTrigger value="schedule">Pull schedule</TabsTrigger>
              <TabsTrigger value="samples">Sample tracking</TabsTrigger>
              <TabsTrigger value="results">Results / trend</TabsTrigger>
              <TabsTrigger value="summary">Study summary</TabsTrigger>
              <TabsTrigger value="history">History</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="details" className="pt-4">
            <Details study={study} />
          </TabsContent>
          <TabsContent value="schedule" className="pt-4">
            <Schedule study={study} points={points} />
          </TabsContent>
          <TabsContent value="samples" className="pt-4">
            <Samples study={study} />
          </TabsContent>
          <TabsContent value="results" className="pt-4">
            <Results study={study} points={points} />
          </TabsContent>
          <TabsContent value="summary" className="pt-4">
            <Summary study={study} points={points} />
          </TabsContent>
          <TabsContent value="history" className="pt-4">
            <SectionCard title="Audit history">
              <HistoryList entries={study.history} />
            </SectionCard>
          </TabsContent>
        </Tabs>
      </div>
    </>
  )
}

function Details({ study }: { study: StabilityStudy }) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <SectionCard title="Protocol" className="lg:col-span-2">
        <dl className="grid gap-4 sm:grid-cols-3">
          <Detail label="Protocol ID">
            <span className="font-mono text-xs">{study.id}</span>
          </Detail>
          <Detail label="Product">{study.product}</Detail>
          <Detail label="Batch">{study.batch}</Detail>
          <Detail label="Study type">{study.studyType}</Detail>
          <Detail label="Storage condition">{study.condition}</Detail>
          <Detail label="Study start (T0)">{formatDate(study.startDate)}</Detail>
          <Detail label="Time points">{study.timePoints.map((t) => t.label).join(' · ')}</Detail>
          <Detail label="Container closure">{study.packaging}</Detail>
          <Detail label="Study owner">{study.owner}</Detail>
        </dl>
        <div className="flex items-center justify-between gap-2 border-t pt-4">
          <h3 className="text-sm font-medium">Storage and testing</h3>
          <ProposedTag />
        </div>
        <dl className="grid gap-4 sm:grid-cols-3">
          <Detail label="Chamber">{study.chamber}</Detail>
          <Detail label="Units per pull">{study.unitsPerPull}</Detail>
          <Detail label="Tests per pull">{study.tests.map((t) => t.name).join(', ')}</Detail>
        </dl>
      </SectionCard>
      <div className="flex flex-col gap-6">
        <SectionCard title="Approval">
          <dl className="grid gap-3">
            <Detail label="Status">
              <StudyStatusBadge status={study.status} />
            </Detail>
            <Detail label="Approved by">{study.approvedBy ?? 'Pending approval'}</Detail>
            <Detail label="Approved on">{study.approvedOn ? formatDate(study.approvedOn) : '—'}</Detail>
            <Detail label="Linked investigation">
              {study.linkedInvestigation ? (
                <Link href={`/lab-investigations/${study.linkedInvestigation}`} className="font-mono text-xs text-primary underline-offset-4 hover:underline">
                  {study.linkedInvestigation}
                </Link>
              ) : (
                '—'
              )}
            </Detail>
          </dl>
        </SectionCard>
        <SectionCard
          title="Protocol documents"
          action={
            <Button size="sm" variant="outline" onClick={() => staticNotice('Document upload placeholder')}>
              <Upload data-icon="inline-start" />
              Upload
            </Button>
          }
        >
          <ul className="flex flex-col gap-2 text-sm">
            {[`${study.id} protocol.pdf`, 'Chamber qualification certificate.pdf'].map((f) => (
              <li key={f} className="flex items-center gap-2">
                <Paperclip className="size-4 text-muted-foreground" aria-hidden />
                {f}
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>
    </div>
  )
}

function Schedule({ study, points }: { study: StabilityStudy; points: TimePoint[] }) {
  const cols: DataTableColumn<TimePoint>[] = [
    { id: 'tp', header: 'Time point', cell: (t) => <span className="font-mono text-xs font-medium">{t.label}</span> },
    { id: 'condition', header: 'Condition', cell: () => <span className="whitespace-nowrap text-sm">{study.condition}</span> },
    {
      id: 'scheduled',
      header: 'Scheduled pull',
      cell: (t) => (
        <span className="flex flex-col gap-1">
          <span className="whitespace-nowrap text-sm tabular-nums">{formatDate(t.scheduled)}</span>
          {(t.status === 'Due' || t.status === 'Overdue') && <DateFlag date={t.scheduled} warnWithin={14} />}
        </span>
      ),
    },
    { id: 'pulled', header: 'Actual pull', cell: (t) => <span className="whitespace-nowrap text-sm tabular-nums">{t.pulled ? formatDate(t.pulled) : '—'}</span> },
    { id: 'status', header: 'Status', cell: (t) => <PullStatusBadge status={t.status} /> },
    {
      id: 'action',
      header: 'Action',
      cell: (t) =>
        t.status === 'Due' || t.status === 'Overdue' ? (
          <Button size="sm" variant={t.status === 'Overdue' ? 'default' : 'outline'} onClick={() => staticNotice(`${t.label} pull recorded`)}>
            <PackageOpen data-icon="inline-start" />
            Record pull
          </Button>
        ) : null,
    },
  ]
  const firstOpen = points.find((p) => !p.pulled)?.scheduled ?? study.startDate
  return (
    <div className="flex flex-col gap-6">
      <SectionCard title="Time-point table">
        <DataTable caption={`Time points for ${study.id}`} columns={cols} rows={points} getRowId={(t) => t.label} />
      </SectionCard>
      <SectionCard title="Schedule calendar">
        <PullCalendar points={points} initialMonth={firstOpen.slice(0, 7)} />
      </SectionCard>
    </div>
  )
}

const sampleCols: DataTableColumn<StabilitySample>[] = [
  { id: 'id', header: 'Sample ID', cell: (s) => <span className="whitespace-nowrap font-mono text-xs">{s.id}</span> },
  { id: 'tp', header: 'Time point', cell: (s) => <span className="font-mono text-xs">{s.timePoint}</span> },
  { id: 'location', header: 'Location', cell: (s) => <span className="whitespace-nowrap text-sm">{s.location}</span> },
  { id: 'qty', header: 'Units', cell: (s) => <span className="text-sm tabular-nums">{s.quantity}</span> },
  { id: 'pulled', header: 'Pulled on', cell: (s) => <span className="whitespace-nowrap text-sm tabular-nums">{s.pulledOn ? formatDate(s.pulledOn) : '—'}</span> },
  { id: 'status', header: 'Status', cell: (s) => <SampleStatusBadge status={s.status} /> },
]

function Samples({ study }: { study: StabilityStudy }) {
  const samples = samplesFor(study)
  const counts = (['In chamber', 'In testing', 'Tested', 'Retained'] as const).map((s) => ({ s, n: samples.filter((x) => x.status === s).length }))
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <SectionCard title="Linked samples" className="lg:col-span-2">
        <DataTable caption={`Samples for ${study.id}`} columns={sampleCols} rows={samples} getRowId={(s) => s.id} />
      </SectionCard>
      <SectionCard title="Sample tracking">
        <ul className="grid grid-cols-2 gap-3">
          {counts.map(({ s, n }) => (
            <li key={s} className="flex flex-col gap-1 rounded-md border p-3">
              <span className="text-2xl font-semibold tabular-nums">{n}</span>
              <SampleStatusBadge status={s} />
            </li>
          ))}
        </ul>
        <dl className="grid gap-3 border-t pt-3">
          <Detail label="Chamber">{`${study.chamber} · ${study.condition}`}</Detail>
          <Detail label="Units per pull">{study.unitsPerPull}</Detail>
        </dl>
      </SectionCard>
    </div>
  )
}

function Results({ study, points }: { study: StabilityStudy; points: TimePoint[] }) {
  const [testName, setTestName] = useState(study.tests[0]?.name)
  const test = study.tests.find((t) => t.name === testName) ?? study.tests[0]
  const limits: TrendLimit[] = [
    ...(test.upper !== undefined ? [{ label: 'Upper spec', value: test.upper, tone: 'danger' as const }] : []),
    ...(test.lower !== undefined ? [{ label: 'Lower spec', value: test.lower, tone: 'danger' as const }] : []),
  ]
  const resultCols: DataTableColumn<(typeof study.tests)[number]>[] = [
    { id: 'test', header: 'Test', cell: (t) => <span className="whitespace-nowrap text-sm font-medium">{t.name}</span> },
    { id: 'spec', header: 'Specification', cell: (t) => <span className="whitespace-nowrap text-sm">{t.spec}</span> },
    ...points.map((p, i) => ({
      id: p.label,
      header: p.label,
      cell: (t: (typeof study.tests)[number]) => {
        const v = t.values[i]
        const out = v !== null && ((t.upper !== undefined && v > t.upper) || (t.lower !== undefined && v < t.lower))
        return <span className={out ? 'text-sm font-semibold text-destructive tabular-nums' : 'text-sm tabular-nums'}>{v ?? '—'}</span>
      },
    })),
  ]
  return (
    <div className="flex flex-col gap-6">
      <SectionCard
        title="Trend chart"
        action={
          <div role="group" aria-label="Select test" className="flex flex-wrap gap-1">
            {study.tests.map((t) => (
              <Button key={t.name} size="sm" variant={t.name === test.name ? 'secondary' : 'ghost'} aria-pressed={t.name === test.name} onClick={() => setTestName(t.name)}>
                {t.name}
              </Button>
            ))}
          </div>
        }
      >
        <TrendChart title={`${test.name} for ${study.batch} at ${study.condition}`} labels={points.map((p) => p.label)} unit={test.unit} series={[{ label: `${study.batch} · ${test.name}`, values: test.values, className: 'text-primary' }]} limits={limits} />
      </SectionCard>
      <SectionCard title="Results by time point">
        <DataTable caption={`Results for ${study.id}`} columns={resultCols} rows={study.tests} getRowId={(t) => t.name} />
      </SectionCard>
    </div>
  )
}

function Summary({ study, points }: { study: StabilityStudy; points: TimePoint[] }) {
  const flagged = points.filter((p) => p.status === 'Flagged')
  return (
    <SectionCard title="Study summary report" description="Report view for review and archive.">
      <article className="flex flex-col gap-5 rounded-md border bg-background p-5 text-sm">
        <header className="flex flex-wrap items-start justify-between gap-3 border-b pb-4">
          <div className="flex flex-col">
            <span className="font-mono text-xs text-muted-foreground">{study.id}</span>
            <h3 className="text-base font-semibold">{study.title}</h3>
          </div>
          <StudyStatusBadge status={study.status} />
        </header>
        <dl className="grid gap-4 sm:grid-cols-3">
          <Detail label="Product / batch">{`${study.product} · ${study.batch}`}</Detail>
          <Detail label="Condition">{study.condition}</Detail>
          <Detail label="Study type">{study.studyType}</Detail>
          <Detail label="Time points completed">{`${points.filter((p) => p.pulled).length} of ${points.length}`}</Detail>
          <Detail label="Flagged time points">{flagged.length ? flagged.map((p) => p.label).join(', ') : 'None'}</Detail>
          <Detail label="Linked investigation">{study.linkedInvestigation ?? 'None'}</Detail>
        </dl>
        <section className="flex flex-col gap-1">
          <h4 className="font-medium">Results by test (latest recorded value)</h4>
          <ul className="flex flex-col divide-y">
            {study.tests.map((t) => {
              const latest = [...t.values].reverse().find((v) => v !== null)
              return (
                <li key={t.name} className="flex items-center justify-between py-1.5">
                  <span>{t.name}</span>
                  <span className="tabular-nums text-muted-foreground">{`${latest ?? '—'} ${latest != null ? t.unit : ''} · spec ${t.spec}`}</span>
                </li>
              )
            })}
          </ul>
        </section>
        <section className="flex flex-col gap-1">
          <h4 className="font-medium">Conclusion</h4>
          <p className="text-muted-foreground">{study.summary ?? 'Study in progress. Summary will be completed at the final time point.'}</p>
        </section>
        <footer className="grid gap-4 border-t pt-4 sm:grid-cols-2">
          <Detail label="Prepared by">{study.owner}</Detail>
          <Detail label="QA approval">{study.status === 'Completed' ? `Approved by ${study.approvedBy}` : 'Pending'}</Detail>
        </footer>
      </article>
    </SectionCard>
  )
}
