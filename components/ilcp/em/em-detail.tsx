'use client'

import { useState } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Download, Paperclip, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { Detail, HistoryList, ProposedTag, SectionCard, staticNotice } from '@/components/ilcp/ops/ops-shared'
import { TrendChart } from '@/components/ilcp/advanced/trend-chart'
import { EmSubnav, GradeChip, LevelBadge, RecordStatusBadge, ReviewStatusBadge, ThresholdBar } from '@/components/ilcp/em/em-ui'
import { TREND_WEEKS, getPoint, recordLevel, getRecord, type EmRecord, type LevelReview, type MonitoringPoint } from '@/lib/em-data'
import { formatDate } from '@/lib/format'

const TABS = ['sample', 'result', 'alert', 'action', 'closure', 'history'] as const
type Tab = (typeof TABS)[number]

export function EmDetail({ id, initialTab }: { id: string; initialTab?: string }) {
  const [tab, setTab] = useState<Tab>((TABS as readonly string[]).includes(initialTab ?? '') ? (initialTab as Tab) : 'sample')
  const record = getRecord(id)
  if (!record) notFound()
  const point = getPoint(record.pointId) as MonitoringPoint
  const level = recordLevel(record)

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Environmental monitoring', href: '/environmental-monitoring' }, { label: 'Monitoring register', href: '/environmental-monitoring/register' }, { label: record.id }]}
        eyebrow={`${record.id} · ${point.id}`}
        title={`${point.location} · ${point.sampleType}`}
        description={`Room ${point.room} · Sample ${record.sampleRef} · ${formatDate(record.date)}`}
        meta={
          <>
            <GradeChip grade={point.grade} />
            <LevelBadge level={level} />
            <RecordStatusBadge status={record.status} />
          </>
        }
        actions={
          <Button variant="outline" onClick={() => staticNotice('Record report export prepared')}>
            <Download data-icon="inline-start" />
            Export record
          </Button>
        }
      />
      <EmSubnav />
      <div className="flex flex-col gap-6">
        <DemoNotice>Static design preview on a mock record. Review steps are illustrative and are not executed.</DemoNotice>
        <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
          <div className="overflow-x-auto">
            <TabsList>
              <TabsTrigger value="sample">Sample tracking</TabsTrigger>
              <TabsTrigger value="result">Result and trend</TabsTrigger>
              <TabsTrigger value="alert">Alert-level review</TabsTrigger>
              <TabsTrigger value="action">Action-level review</TabsTrigger>
              <TabsTrigger value="closure">Closure summary</TabsTrigger>
              <TabsTrigger value="history">History</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="sample" className="pt-4">
            <SampleTab record={record} point={point} />
          </TabsContent>
          <TabsContent value="result" className="pt-4">
            <ResultTab record={record} point={point} />
          </TabsContent>
          <TabsContent value="alert" className="pt-4">
            <ReviewTab title="Alert-level review" review={record.alertReview} reached={level === 'Alert' || level === 'Action'} threshold={`${point.alertLevel.toLocaleString('en-GB')} ${point.unit}`} />
          </TabsContent>
          <TabsContent value="action" className="pt-4">
            <ReviewTab title="Action-level review" review={record.actionReview} reached={level === 'Action'} threshold={`${point.actionLevel.toLocaleString('en-GB')} ${point.unit}`} relatedAction={record.relatedAction} />
          </TabsContent>
          <TabsContent value="closure" className="pt-4">
            <ClosureTab record={record} point={point} />
          </TabsContent>
          <TabsContent value="history" className="pt-4">
            <SectionCard title="Audit history">
              <HistoryList entries={record.history} />
            </SectionCard>
          </TabsContent>
        </Tabs>
      </div>
    </>
  )
}

const STAGES = ['Sampled', 'Incubating', 'Result entered', 'Under review', 'Closed'] as const

function SampleTab({ record, point }: { record: EmRecord; point: MonitoringPoint }) {
  const current = STAGES.indexOf(record.status)
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <SectionCard title="Sample" className="lg:col-span-2">
        <dl className="grid gap-4 sm:grid-cols-3">
          <Detail label="Sample reference">
            <span className="font-mono text-xs">{record.sampleRef}</span>
          </Detail>
          <Detail label="Monitoring point">{point.id}</Detail>
          <Detail label="Monitoring date">{formatDate(record.date)}</Detail>
          <Detail label="Location">{point.location}</Detail>
          <Detail label="Sample type">{point.sampleType}</Detail>
          <Detail label="Frequency">{point.frequency}</Detail>
        </dl>
        <div className="flex items-center justify-between gap-2 border-t pt-4">
          <h3 className="text-sm font-medium">Sampling and incubation</h3>
          <ProposedTag />
        </div>
        <dl className="grid gap-4 sm:grid-cols-3">
          <Detail label="Sampled by">{record.sampledBy}</Detail>
          <Detail label="Shift">{record.shift}</Detail>
          <Detail label="Media and incubation">{record.incubation}</Detail>
        </dl>
      </SectionCard>
      <div className="flex flex-col gap-6">
        <SectionCard title="Sample tracking">
          <ol className="flex flex-col gap-3">
            {STAGES.map((s, i) => (
              <li key={s} className="flex items-center gap-3 text-sm">
                <span
                  className={i < current ? 'flex size-6 items-center justify-center rounded-full bg-success text-xs font-semibold text-success-foreground' : i === current ? 'flex size-6 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground' : 'flex size-6 items-center justify-center rounded-full border text-xs text-muted-foreground'}
                  aria-hidden
                >
                  {i + 1}
                </span>
                <span className={i === current ? 'font-medium' : i > current ? 'text-muted-foreground' : ''}>{s}</span>
                {i === current && <span className="sr-only">(current stage)</span>}
              </li>
            ))}
          </ol>
        </SectionCard>
        <EvidenceCard files={[`${record.sampleRef} plate image.jpg`, 'Sampling log sheet.pdf']} />
      </div>
    </div>
  )
}

function ResultTab({ record, point }: { record: EmRecord; point: MonitoringPoint }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-3">
        <SectionCard title="Result against thresholds" className="lg:col-span-2">
          <ThresholdBar point={point} result={record.result} />
          <dl className="grid gap-4 border-t pt-4 sm:grid-cols-4">
            <Detail label="Result">{record.result === null ? 'Pending' : `${record.result.toLocaleString('en-GB')} ${point.unit}`}</Detail>
            <Detail label="Alert level">{`${point.alertLevel.toLocaleString('en-GB')} ${point.unit}`}</Detail>
            <Detail label="Action level">{`${point.actionLevel.toLocaleString('en-GB')} ${point.unit}`}</Detail>
            <Detail label="Status">
              <LevelBadge level={recordLevel(record)} />
            </Detail>
          </dl>
        </SectionCard>
        <SectionCard title="Identification">
          <dl className="grid gap-3">
            <Detail label="Organism">{record.organism ?? (record.result ? 'Not required' : '—')}</Detail>
            <Detail label="Related action">{record.relatedAction ?? '—'}</Detail>
          </dl>
        </SectionCard>
      </div>
      <SectionCard
        title="Point trend"
        action={
          <Button size="sm" variant="outline" render={<Link href={`/environmental-monitoring/trends?point=${point.id}`} />} nativeButton={false}>
            Full trend report
          </Button>
        }
      >
        <TrendChart
          title={`${point.id} weekly results`}
          labels={TREND_WEEKS}
          unit={point.unit}
          series={[{ label: point.sampleType, values: point.trend, className: 'text-primary' }]}
          limits={[
            { label: 'Alert', value: point.alertLevel, tone: 'warning' },
            { label: 'Action', value: point.actionLevel, tone: 'danger' },
          ]}
        />
      </SectionCard>
    </div>
  )
}

function ReviewTab({ title, review, reached, threshold, relatedAction }: { title: string; review?: LevelReview; reached: boolean; threshold: string; relatedAction?: string }) {
  if (!reached || !review || review.status === 'Not required') {
    return (
      <SectionCard title={title}>
        <p className="text-sm text-muted-foreground">{`Not required. The result is below the level of ${threshold}.`}</p>
      </SectionCard>
    )
  }
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <SectionCard title={title} action={<ReviewStatusBadge status={review.status} />} className="lg:col-span-2">
        <dl className="grid gap-4 sm:grid-cols-3">
          <Detail label="Threshold">{threshold}</Detail>
          <Detail label="Reviewer">{review.reviewer}</Detail>
          <Detail label="Review date">{review.date ? formatDate(review.date) : 'In progress'}</Detail>
        </dl>
        <div className="flex flex-col gap-1 border-t pt-4">
          <h3 className="text-sm font-medium">Assessment</h3>
          <p className="text-sm text-muted-foreground">{review.assessment}</p>
        </div>
        {review.impact && (
          <div className="flex flex-col gap-1">
            <h3 className="text-sm font-medium">Impact assessment</h3>
            <p className="text-sm text-muted-foreground">{review.impact}</p>
          </div>
        )}
        {review.actions && (
          <div className="flex flex-col gap-1">
            <h3 className="text-sm font-medium">Actions</h3>
            <ul className="list-disc pl-5 text-sm text-muted-foreground">
              {review.actions.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </div>
        )}
        {review.status !== 'Completed' && (
          <div className="flex justify-end gap-2 border-t pt-4">
            <Button variant="outline" onClick={() => staticNotice('Review comments saved')}>
              Save comments
            </Button>
            <Button onClick={() => staticNotice(`${title} completed`)}>Complete review</Button>
          </div>
        )}
      </SectionCard>
      <div className="flex flex-col gap-6">
        {relatedAction && (
          <SectionCard title="Related action">
            <span className="font-mono text-sm">{relatedAction}</span>
            <p className="text-xs text-muted-foreground">Linked deviation or CAPA record.</p>
          </SectionCard>
        )}
        <EvidenceCard files={['Identification report.pdf', 'Area sanitisation log.pdf']} />
      </div>
    </div>
  )
}

function ClosureTab({ record, point }: { record: EmRecord; point: MonitoringPoint }) {
  return (
    <SectionCard title="Closure summary" description="Report view for review and archive.">
      <article className="flex flex-col gap-5 rounded-md border bg-background p-5 text-sm">
        <header className="flex flex-wrap items-start justify-between gap-3 border-b pb-4">
          <div className="flex flex-col">
            <span className="font-mono text-xs text-muted-foreground">{record.id}</span>
            <h3 className="text-base font-semibold">{`${point.location} · ${point.sampleType}`}</h3>
          </div>
          <RecordStatusBadge status={record.status} />
        </header>
        <dl className="grid gap-4 sm:grid-cols-3">
          <Detail label="Sample reference">{record.sampleRef}</Detail>
          <Detail label="Result">{record.result === null ? 'Pending' : `${record.result.toLocaleString('en-GB')} ${point.unit}`}</Detail>
          <Detail label="Level">
            <LevelBadge level={recordLevel(record)} />
          </Detail>
          <Detail label="Alert-level review">{record.alertReview?.status ?? 'Not required'}</Detail>
          <Detail label="Action-level review">{record.actionReview?.status ?? 'Not required'}</Detail>
          <Detail label="Related action">{record.relatedAction ?? 'None'}</Detail>
        </dl>
        <section className="flex flex-col gap-1">
          <h4 className="font-medium">Closure summary</h4>
          <p className="text-muted-foreground">{record.closure ?? (record.status === 'Closed' ? 'Result within limits. Reviewed and closed.' : 'Record open. Closure summary is completed after all reviews.')}</p>
        </section>
        <footer className="flex justify-end border-t pt-4">
          {record.status !== 'Closed' ? (
            <Button disabled={record.status === 'Incubating' || record.status === 'Sampled'} onClick={() => staticNotice('Record closed')}>
              Close record
            </Button>
          ) : (
            <span className="text-xs text-muted-foreground">Closed and archived</span>
          )}
        </footer>
      </article>
    </SectionCard>
  )
}

function EvidenceCard({ files }: { files: string[] }) {
  return (
    <SectionCard
      title="Evidence"
      action={
        <Button size="sm" variant="outline" onClick={() => staticNotice('Evidence upload placeholder')}>
          <Upload data-icon="inline-start" />
          Upload
        </Button>
      }
    >
      <ul className="flex flex-col gap-2 text-sm">
        {files.map((f) => (
          <li key={f} className="flex items-center gap-2">
            <Paperclip className="size-4 text-muted-foreground" aria-hidden />
            {f}
          </li>
        ))}
      </ul>
    </SectionCard>
  )
}
