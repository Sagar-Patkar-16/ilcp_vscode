'use client'

import { useState } from 'react'
import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { Detail, SectionCard, staticNotice } from '@/components/ilcp/ops/ops-shared'
import { TrendChart } from '@/components/ilcp/advanced/trend-chart'
import { EmSubnav, GradeChip, LevelBadge, RecordLink } from '@/components/ilcp/em/em-ui'
import { TREND_WEEKS, getPoint, levelFor, points, records, type MonitoringPoint } from '@/lib/em-data'

export function EmTrends({ initialPoint }: { initialPoint?: string }) {
  const [pointId, setPointId] = useState(getPoint(initialPoint ?? '')?.id ?? 'EMP-B-02')
  const point = getPoint(pointId) as MonitoringPoint
  const levels = point.trend.map((v) => levelFor(v, point))
  const related = records.filter((r) => r.pointId === point.id)

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Environmental monitoring', href: '/environmental-monitoring' }, { label: 'Trend reports' }]}
        eyebrow="Environmental monitoring"
        title="Results and trend reports"
        description="Weekly results per monitoring point plotted against alert and action levels."
        actions={
          <Button variant="outline" onClick={() => staticNotice('Trend report export prepared')}>
            <Download data-icon="inline-start" />
            Export report
          </Button>
        }
      />
      <EmSubnav />
      <div className="flex flex-col gap-6">
        <DemoNotice>Trend charts plot recorded results only. No statistical trending or adverse-trend detection is performed.</DemoNotice>
        <SectionCard
          title={`${point.id} · ${point.location}`}
          description={`${point.sampleType} · Room ${point.room} · ${point.frequency}`}
          action={
            <Select value={pointId} onValueChange={(v) => v && setPointId(v)}>
              <SelectTrigger className="w-64" aria-label="Monitoring point">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {points.map((p) => (
                  <SelectItem key={p.id} value={p.id}>{`${p.id} · ${p.location}`}</SelectItem>
                ))}
              </SelectContent>
            </Select>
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
        <div className="grid gap-6 lg:grid-cols-3">
          <SectionCard title="Trend report" description="Report view for the selected point." className="lg:col-span-2">
            <article className="flex flex-col gap-4 rounded-md border bg-background p-5 text-sm">
              <header className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                <h3 className="font-semibold">{`EM trend report · ${point.id} · ${TREND_WEEKS[0]}–${TREND_WEEKS.at(-1)} 2026`}</h3>
                <GradeChip grade={point.grade} />
              </header>
              <dl className="grid gap-4 sm:grid-cols-4">
                <Detail label="Results">{point.trend.length}</Detail>
                <Detail label="Within limits">{levels.filter((l) => l === 'Within limits').length}</Detail>
                <Detail label="Alert">{levels.filter((l) => l === 'Alert').length}</Detail>
                <Detail label="Action">{levels.filter((l) => l === 'Action').length}</Detail>
              </dl>
              <ol className="grid grid-cols-5 gap-2 sm:grid-cols-10">
                {point.trend.map((v, i) => (
                  <li key={TREND_WEEKS[i]} className="flex flex-col items-center gap-1 rounded border p-1.5">
                    <span className="text-[11px] text-muted-foreground">{TREND_WEEKS[i]}</span>
                    <span className={levels[i] === 'Action' ? 'font-semibold text-destructive tabular-nums' : levels[i] === 'Alert' ? 'font-semibold text-warning tabular-nums' : 'tabular-nums'}>{v.toLocaleString('en-GB')}</span>
                  </li>
                ))}
              </ol>
              <p className="text-muted-foreground">Reviewer commentary is entered here when the report is issued. Placeholder for QA sign-off.</p>
            </article>
          </SectionCard>
          <SectionCard title="Related records">
            {related.length ? (
              <ul className="flex flex-col divide-y">
                {related.map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-2 py-2">
                    <RecordLink id={r.id} />
                    <LevelBadge level={levelFor(r.result, point)} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No records in the current register for this point.</p>
            )}
          </SectionCard>
        </div>
      </div>
    </>
  )
}
