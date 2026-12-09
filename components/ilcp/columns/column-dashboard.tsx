'use client'

import Link from 'next/link'
import { AlertTriangle, Archive, CheckCircle2, Columns3, FlaskConical, Plus, Timer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { AlertList, FlowSteps, IllustrativeTag, KpiGrid, SectionCard, StageBars, UsageMeter } from '@/components/ilcp/ops/ops-shared'
import { ColumnSubnav } from '@/components/ilcp/columns/column-ui'
import { StatusBadge } from '@/components/ilcp/status-badge'
import { COLUMN_STAGES, columnAlerts, columns } from '@/lib/column-data'

const flow = [
  { label: 'Column dashboard', href: '/columns' },
  { label: 'Column register', href: '/columns/register' },
  { label: 'Register column', href: '/columns/new' },
  { label: 'Qualification', href: '/columns/COL-UP-0042?tab=qualification' },
  { label: 'Usage entry', href: '/columns/COL-HP-0118?tab=usage' },
  { label: 'Performance history', href: '/columns/COL-HP-0124?tab=performance' },
  { label: 'Maintenance / expiry review', href: '/columns/COL-HP-0097?tab=maintenance' },
  { label: 'Retirement', href: '/columns/COL-HP-0063?tab=retirement' },
]

export function ColumnDashboard() {
  const active = columns.filter((c) => c.status !== 'Retired')
  const alerts = columnAlerts()
  const kpis = [
    { label: 'Active columns', value: active.length, icon: Columns3, href: '/columns/register?view=active' },
    { label: 'In use', value: columns.filter((c) => c.status === 'In use').length, icon: CheckCircle2, href: '/columns/register?view=in-use', tone: 'success' as const },
    { label: 'Under qualification', value: columns.filter((c) => c.status === 'Under qualification').length, icon: FlaskConical, href: '/columns/register?view=qualification' },
    { label: 'Expiring ≤ 60 days', value: alerts.filter((a) => a.kind === 'Expiring' || a.kind === 'Expired').length, icon: Timer, href: '/columns/alerts', tone: 'warning' as const },
    { label: 'Open alerts', value: alerts.length, icon: AlertTriangle, href: '/columns/alerts', tone: 'danger' as const },
    { label: 'Retired', value: columns.filter((c) => c.status === 'Retired').length, icon: Archive, href: '/columns/register?view=retired' },
  ]
  const stageCounts = COLUMN_STAGES.map((s, i) => ({ label: s, count: columns.filter((c) => c.stage === i).length, final: i === 2 }))

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Column management' }]}
        eyebrow="Laboratory resources"
        title="Column management"
        description="Register chromatography columns, track injections and usage hours, link to methods and review performance through to retirement."
        actions={
          <Button render={<Link href="/columns/new" />} nativeButton={false}>
            <Plus data-icon="inline-start" />
            Register column
          </Button>
        }
      />
      <ColumnSubnav />
      <div className="flex flex-col gap-6">
        <DemoNotice>Static design preview on mock records. Column-life prediction and alerts are illustrative; no CDS or instrument integration is connected.</DemoNotice>
        <KpiGrid items={kpis} />

        <div className="grid gap-6 lg:grid-cols-3">
          <SectionCard title="Expiry & usage alerts" description="Expiry, injection limit, requalification and performance flags." className="lg:col-span-2" action={<Link href="/columns/alerts" className="text-sm font-medium text-primary hover:underline">View all</Link>}>
            <AlertList
              empty="No open alerts."
              items={alerts.slice(0, 5).map((a, i) => ({
                id: `${a.column.id}-${i}`,
                href: `/columns/${a.column.id}?tab=${a.kind === 'Performance' ? 'performance' : a.kind === 'Requalification due' ? 'qualification' : 'overview'}`,
                title: `${a.column.id} · ${a.column.chemistry} ${a.column.dimensions}`,
                meta: a.detail,
                tone: a.tone,
                badge: <StatusBadge tone={a.tone}>{a.kind}</StatusBadge>,
              }))}
            />
          </SectionCard>

          <SectionCard
            title={
              <>
                Predicted column life <IllustrativeTag />
              </>
            }
            description="Injections used against the manufacturer or lab-defined limit."
          >
            <div className="flex flex-col gap-4">
              {active.map((c) => (
                <Link key={c.id} href={`/columns/${c.id}`} className="rounded-md hover:bg-accent/40">
                  <UsageMeter value={c.injectionCount} limit={c.injectionLimit} unit="inj." label={`${c.id} · ${c.chemistry}`} />
                </Link>
              ))}
            </div>
          </SectionCard>
        </div>

        <SectionCard title="Columns by lifecycle stage">
          <StageBars items={stageCounts} />
        </SectionCard>

        <SectionCard title="Column flow" description="Dashboard → Register → Registration → Qualification → Usage → Performance → Maintenance/expiry review → Retirement.">
          <FlowSteps steps={flow} />
        </SectionCard>
      </div>
    </>
  )
}
