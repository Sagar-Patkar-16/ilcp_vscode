'use client'

import Link from 'next/link'
import { AlertOctagon, ClipboardList, FlaskConical, Plus, ShieldCheck, TrendingUp, Undo2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { AlertList, FlowSteps, KpiGrid, SectionCard, StageBars, type AlertItem } from '@/components/ilcp/ops/ops-shared'
import { InvStageBadge, InvTypeBadge, LabSubnav } from '@/components/ilcp/lab/lab-ui'
import { INV_STAGES, INV_TYPES, INV_TYPE_INFO, investigations } from '@/lib/lab-data'
import { daysUntil } from '@/lib/format'

const flow = [
  { label: 'Dashboard', href: '/lab-investigations' },
  { label: 'Register', href: '/lab-investigations/register' },
  { label: 'New investigation', href: '/lab-investigations/new' },
  { label: 'Initial assessment', href: '/lab-investigations/LIR-26-041?tab=assessment' },
  { label: 'Investigation details', href: '/lab-investigations/LIR-26-041?tab=details' },
  { label: 'Evidence / testing', href: '/lab-investigations/LIR-26-041?tab=evidence' },
  { label: 'Root-cause summary', href: '/lab-investigations/LIR-26-041?tab=rootcause' },
  { label: 'QA review', href: '/lab-investigations/LIR-26-039?tab=qa' },
  { label: 'Closure', href: '/lab-investigations/LIR-26-033?tab=closure' },
]

export function LabDashboard() {
  const open = investigations.filter((i) => i.stage !== 'Closed')
  const overdue = open.filter((i) => daysUntil(i.dueOn) < 0)
  const kpis = [
    { label: 'Open investigations', value: open.length, icon: ClipboardList, href: '/lab-investigations/register?view=open' },
    { label: 'Open OOS', value: open.filter((i) => i.type === 'OOS').length, icon: AlertOctagon, href: '/lab-investigations/oos?view=open', tone: 'danger' as const },
    { label: 'Open OOT', value: open.filter((i) => i.type === 'OOT').length, icon: TrendingUp, href: '/lab-investigations/oot?view=open', tone: 'warning' as const },
    { label: 'Awaiting QA', value: open.filter((i) => i.reviewStatus === 'Under QA review').length, icon: FlaskConical, href: '/lab-investigations/register?view=qa', tone: 'warning' as const },
    { label: 'Returned by QA', value: open.filter((i) => i.reviewStatus === 'Returned').length, icon: Undo2, href: '/lab-investigations/register?view=returned', tone: 'danger' as const },
    { label: 'Closed this quarter', value: investigations.filter((i) => i.stage === 'Closed').length, icon: ShieldCheck, href: '/lab-investigations/register?view=closed', tone: 'success' as const },
  ]
  const alerts: AlertItem[] = [
    ...overdue.map((i) => ({ id: i.id, href: `/lab-investigations/${i.id}`, title: `${i.id} · ${i.title}`, meta: `Overdue · owner ${i.owner}`, tone: 'danger' as const, badge: <InvTypeBadge type={i.type} /> })),
    ...open.filter((i) => i.reviewStatus === 'Returned').map((i) => ({ id: `${i.id}-r`, href: `/lab-investigations/${i.id}?tab=qa`, title: `${i.id} · returned by QA`, meta: i.qaComments ?? '', tone: 'warning' as const, badge: <InvStageBadge stage={i.stage} /> })),
  ]

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Laboratory investigations' }]}
        eyebrow="Advanced modules"
        title="Laboratory investigations"
        description="OOS, OOT, OOE and laboratory deviation investigations from initial assessment through QA review and closure."
        actions={
          <Button render={<Link href="/lab-investigations/new" />} nativeButton={false}>
            <Plus data-icon="inline-start" />
            New investigation
          </Button>
        }
      />
      <LabSubnav />
      <div className="flex flex-col gap-6">
        <DemoNotice>Static design preview on mock investigations. No automated investigation logic is applied.</DemoNotice>
        <KpiGrid items={kpis} />
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {INV_TYPES.map((t) => {
            const all = investigations.filter((i) => i.type === t)
            return (
              <li key={t}>
                <Link href={`/lab-investigations/${INV_TYPE_INFO[t].slug}`} className="flex h-full flex-col gap-2 rounded-lg border bg-card p-4 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <span className="flex items-center justify-between gap-2">
                    <InvTypeBadge type={t} />
                    <span className="text-xs tabular-nums text-muted-foreground">{`${all.filter((i) => i.stage !== 'Closed').length} open / ${all.length}`}</span>
                  </span>
                  <span className="text-sm font-medium">{INV_TYPE_INFO[t].name}</span>
                  <span className="text-xs text-muted-foreground">{INV_TYPE_INFO[t].description}</span>
                </Link>
              </li>
            )
          })}
        </ul>
        <div className="grid gap-6 lg:grid-cols-3">
          <SectionCard title="Needs attention" className="lg:col-span-2">
            <AlertList items={alerts} empty="No overdue or returned investigations." />
          </SectionCard>
          <SectionCard title="Open investigations by stage">
            <StageBars items={INV_STAGES.map((s) => ({ label: s, count: investigations.filter((i) => i.stage === s).length, final: s === 'Closed' }))} />
          </SectionCard>
        </div>
        <SectionCard title="Investigation flow" description="Dashboard → Register → New investigation → Initial assessment → Details → Evidence/testing → Root cause → QA review → Closure.">
          <FlowSteps steps={flow} />
        </SectionCard>
      </div>
    </>
  )
}
