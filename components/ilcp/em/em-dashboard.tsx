'use client'

import Link from 'next/link'
import { Beaker, CircleCheck, MapPin, Plus, ShieldAlert, TriangleAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { FlowSteps, KpiGrid, SectionCard } from '@/components/ilcp/ops/ops-shared'
import { EmSubnav, GradeChip, LevelBadge, RecordLink, ThresholdBar } from '@/components/ilcp/em/em-ui'
import { GRADES, getPoint, points, recordLevel, records } from '@/lib/em-data'
import { formatDate } from '@/lib/format'

const flow = [
  { label: 'Dashboard', href: '/environmental-monitoring' },
  { label: 'Monitoring register', href: '/environmental-monitoring/register' },
  { label: 'Create record', href: '/environmental-monitoring/new' },
  { label: 'Sample tracking', href: '/environmental-monitoring/EMR-26-1041' },
  { label: 'Results / trends', href: '/environmental-monitoring/trends' },
  { label: 'Alert-level review', href: '/environmental-monitoring/EMR-26-1036?tab=alert' },
  { label: 'Action-level review', href: '/environmental-monitoring/EMR-26-1038?tab=action' },
  { label: 'Closure summary', href: '/environmental-monitoring/EMR-26-1028?tab=closure' },
]

export function EmDashboard() {
  const flagged = records.filter((r) => recordLevel(r) === 'Alert' || recordLevel(r) === 'Action')
  const open = flagged.filter((r) => r.status !== 'Closed')
  const kpis = [
    { label: 'Monitoring points', value: points.length, icon: MapPin, href: '/environmental-monitoring/points' },
    { label: 'Incubating', value: records.filter((r) => r.status === 'Incubating').length, icon: Beaker, href: '/environmental-monitoring/register?view=incubating' },
    { label: 'Open alert excursions', value: open.filter((r) => recordLevel(r) === 'Alert').length, icon: TriangleAlert, href: '/environmental-monitoring/register?view=alert', tone: 'warning' as const },
    { label: 'Open action excursions', value: open.filter((r) => recordLevel(r) === 'Action').length, icon: ShieldAlert, href: '/environmental-monitoring/register?view=action', tone: 'danger' as const },
    { label: 'Closed this period', value: records.filter((r) => r.status === 'Closed').length, icon: CircleCheck, href: '/environmental-monitoring/register?view=closed', tone: 'success' as const },
  ]

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Environmental monitoring' }]}
        eyebrow="Advanced modules"
        title="Environmental monitoring"
        description="Cleanroom monitoring points, sample results against alert and action levels, and excursion review."
        actions={
          <Button render={<Link href="/environmental-monitoring/new" />} nativeButton={false}>
            <Plus data-icon="inline-start" />
            Create record
          </Button>
        }
      />
      <EmSubnav />
      <div className="flex flex-col gap-6">
        <DemoNotice>Static design preview on mock data. Alert and action flags compare entered results with configured levels. No monitoring calculations or predictions are performed.</DemoNotice>
        <KpiGrid items={kpis} />
        <div className="grid gap-6 lg:grid-cols-3">
          <SectionCard title="Flagged records" description="Results at or above alert or action level." className="lg:col-span-2">
            <ul className="flex flex-col divide-y">
              {flagged.map((r) => {
                const p = getPoint(r.pointId)!
                return (
                  <li key={r.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 flex-col gap-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <RecordLink id={r.id} />
                        <GradeChip grade={p.grade} />
                        <LevelBadge level={recordLevel(r)} />
                      </span>
                      <span className="text-xs text-muted-foreground">{`${p.location} · ${p.sampleType} · ${formatDate(r.date)} · ${r.status}`}</span>
                    </div>
                    <div className="sm:w-56">
                      <ThresholdBar point={p} result={r.result} />
                    </div>
                  </li>
                )
              })}
            </ul>
          </SectionCard>
          <SectionCard title="Excursions by grade">
            <ul className="flex flex-col gap-4">
              {GRADES.map((g) => {
                const count = flagged.filter((r) => getPoint(r.pointId)?.grade === g).length
                return (
                  <li key={g} className="flex items-center gap-3">
                    <GradeChip grade={g} />
                    <span className="h-2 flex-1 rounded-full bg-muted" aria-hidden>
                      <span className="block h-full rounded-full bg-primary" style={{ width: `${flagged.length ? (count / flagged.length) * 100 : 0}%` }} />
                    </span>
                    <span className="w-6 text-right text-sm font-medium tabular-nums">{count}</span>
                  </li>
                )
              })}
            </ul>
          </SectionCard>
        </div>
        <SectionCard title="Monitoring flow" description="Dashboard → Register → Create → Sample tracking → Results/trends → Alert review → Action review → Closure.">
          <FlowSteps steps={flow} />
        </SectionCard>
      </div>
    </>
  )
}
