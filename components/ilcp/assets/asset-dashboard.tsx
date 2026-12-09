'use client'

import Link from 'next/link'
import { AlertTriangle, CalendarClock, FileSignature, Microscope, Plus, Wrench, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { StatusBadge } from '@/components/ilcp/status-badge'
import { AlertList, FlowSteps, IllustrativeTag, KpiGrid, SectionCard, StageBars } from '@/components/ilcp/ops/ops-shared'
import { AssetSubnav } from '@/components/ilcp/assets/asset-ui'
import { ASSET_CATEGORIES, LIFECYCLE_STATUSES, amcExpiring, assetAlerts, assets, calibrationDueSoon, maintenanceDueSoon, openBreakdown } from '@/lib/asset-data'

const flow = [
  { label: 'Asset dashboard', href: '/assets' },
  { label: 'Equipment register', href: '/assets/register' },
  { label: 'Procurement record', href: '/assets/EQ-DIS-006?tab=overview' },
  { label: 'Installation', href: '/assets/EQ-UV-003?tab=overview' },
  { label: 'Qualification', href: '/assets/EQ-UV-003' },
  { label: 'Calibration / maintenance', href: '/assets/schedule' },
  { label: 'Breakdown record', href: '/assets/EQ-HPLC-011?tab=breakdowns' },
  { label: 'AMC tracking', href: '/assets/amc' },
  { label: 'Retirement', href: '/assets/EQ-HPLC-002' },
]

const outlook = [
  { id: 'EQ-HPLC-007', signal: 'Pump pressure ripple trending up over the last 40 runs', suggestion: 'Bring the seal change forward to the next PM visit' },
  { id: 'EQ-STB-002', signal: 'Humidifier duty cycle up 18% since April', suggestion: 'Descale before the next stability pull' },
  { id: 'EQ-BAL-015', signal: 'Daily check drift stable at ±0.02 mg', suggestion: 'No action expected before calibration' },
]

export function AssetDashboard() {
  const alerts = assetAlerts()
  const active = assets.filter((a) => a.lifecycleStatus !== 'Retired')
  const kpis = [
    { label: 'Active equipment', value: active.length, icon: Microscope, href: '/assets/register' },
    { label: 'In service', value: assets.filter((a) => a.lifecycleStatus === 'In service').length, icon: CheckCircle2, href: '/assets/register?view=inservice', tone: 'success' as const },
    { label: 'Calibration due ≤ 30 days', value: assets.filter((a) => calibrationDueSoon(a)).length, icon: CalendarClock, href: '/assets/register?view=caldue', tone: 'warning' as const },
    { label: 'Maintenance due ≤ 30 days', value: assets.filter((a) => maintenanceDueSoon(a)).length, icon: Wrench, href: '/assets/register?view=pmdue', tone: 'warning' as const },
    { label: 'Open breakdowns', value: assets.filter(openBreakdown).length, icon: AlertTriangle, href: '/assets/breakdowns', tone: 'danger' as const },
    { label: 'AMC expiring ≤ 60 days', value: assets.filter((a) => amcExpiring(a)).length, icon: FileSignature, href: '/assets/amc', tone: 'warning' as const },
  ]
  const byCategory = ASSET_CATEGORIES.map((c) => ({ label: c, count: assets.filter((a) => a.category === c).length }))
  const byStatus = LIFECYCLE_STATUSES.map((s) => ({ label: s, count: assets.filter((a) => a.lifecycleStatus === s).length, final: s === 'Retired' }))

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Asset management' }]}
        eyebrow="Laboratory resources"
        title="Asset management"
        description="Equipment lifecycle from procurement and installation through qualification, calibration, maintenance, breakdowns, AMC and retirement."
        actions={
          <Button render={<Link href="/assets/new" />} nativeButton={false}>
            <Plus data-icon="inline-start" />
            Register equipment
          </Button>
        }
      />
      <AssetSubnav />
      <div className="flex flex-col gap-6">
        <DemoNotice>Static design preview on mock equipment. Maintenance predictions are illustrative only.</DemoNotice>
        <KpiGrid items={kpis} />

        <div className="grid gap-6 lg:grid-cols-3">
          <SectionCard title="Needs attention" className="lg:col-span-2" action={<Link href="/assets/schedule" className="text-sm font-medium text-primary hover:underline">View schedule</Link>}>
            <AlertList
              empty="No open equipment alerts."
              items={alerts.slice(0, 7).map((a, i) => ({
                id: `${a.asset.id}-${i}`,
                href: `/assets/${a.asset.id}?tab=${a.tab}`,
                title: `${a.asset.id} · ${a.asset.name}`,
                meta: a.detail,
                tone: a.tone,
                badge: <StatusBadge tone={a.tone}>{a.kind}</StatusBadge>,
              }))}
            />
          </SectionCard>
          <SectionCard title={<>Predictive maintenance <IllustrativeTag /></>} description="Example signals from instrument logs; not a predictive model.">
            <ul className="flex flex-col divide-y">
              {outlook.map((o) => (
                <li key={o.id} className="flex flex-col gap-1 py-2 first:pt-0 last:pb-0">
                  <Link href={`/assets/${o.id}?tab=maintenance`} className="font-mono text-xs font-medium text-primary hover:underline">
                    {o.id}
                  </Link>
                  <span className="text-sm">{o.signal}</span>
                  <span className="text-xs text-muted-foreground">{o.suggestion}</span>
                </li>
              ))}
            </ul>
          </SectionCard>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <SectionCard title="Equipment by category">
            <StageBars items={byCategory} />
          </SectionCard>
          <SectionCard title="Equipment by lifecycle status">
            <StageBars items={byStatus} />
          </SectionCard>
        </div>

        <SectionCard title="Asset flow" description="Dashboard → Register → Procurement → Installation → Qualification → Calibration / maintenance → Breakdown → AMC → Retirement.">
          <FlowSteps steps={flow} />
        </SectionCard>
      </div>
    </>
  )
}
