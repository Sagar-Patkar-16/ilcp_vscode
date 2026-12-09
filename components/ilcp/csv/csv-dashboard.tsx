'use client'

import Link from 'next/link'
import { CheckCircle2, ClipboardList, FileClock, FlaskConical, PauseCircle, Plus, TriangleAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { StatusBadge } from '@/components/ilcp/status-badge'
import { AlertList, FlowSteps, KpiGrid, SectionCard, StageBars, type AlertItem } from '@/components/ilcp/ops/ops-shared'
import { ScoreBar } from '@/components/ilcp/advanced/trend-chart'
import { CsvSubnav, ProjectStatusBadge } from '@/components/ilcp/csv/csv-ui'
import { CSV_DELIVERABLES, PROJECT_STATUSES, coverage, currentDeliverable, openDeviations, projects, testStats } from '@/lib/csv-data'

const flow = [
  { label: 'CSV dashboard', href: '/csv' },
  { label: 'Project register', href: '/csv/register' },
  { label: 'Create project', href: '/csv/new' },
  ...CSV_DELIVERABLES.map((d) => ({ label: d, href: `/csv/CSV-26-004?tab=documents&doc=${encodeURIComponent(d)}` })),
]

export function CsvDashboard() {
  const active = projects.filter((p) => p.status !== 'Validated')
  const docsInReview = projects.flatMap((p) => p.documents.filter((d) => d.status === 'In review').map((d) => ({ p, d })))
  const devs = projects.flatMap((p) => openDeviations(p).map((d) => ({ p, d })))
  const failed = projects.flatMap((p) => p.tests.filter((t) => t.result === 'Fail' || t.result === 'Blocked').map((t) => ({ p, t })))

  const kpis = [
    { label: 'Active projects', value: active.length, icon: ClipboardList, href: '/csv/register?view=active' },
    { label: 'Validated systems', value: projects.filter((p) => p.status === 'Validated').length, icon: CheckCircle2, href: '/csv/register?view=validated', tone: 'success' as const },
    { label: 'In qualification', value: projects.filter((p) => p.status === 'Qualification').length, icon: FlaskConical, href: '/csv/register?view=qualification' },
    { label: 'Documents in review', value: docsInReview.length, icon: FileClock, href: '/csv/register?view=review', tone: 'warning' as const },
    { label: 'Open deviations', value: devs.length, icon: TriangleAlert, href: '/csv/deviations', tone: 'danger' as const },
    { label: 'On hold', value: projects.filter((p) => p.status === 'On hold').length, icon: PauseCircle, href: '/csv/register?view=hold', tone: 'warning' as const },
  ]

  const alerts: AlertItem[] = [
    ...failed.map(({ p, t }) => ({ id: `${p.id}-${t.id}`, href: `/csv/${p.id}?tab=tests`, title: `${p.id} · ${t.id} ${t.title}`, meta: p.systemName, tone: 'danger' as const, badge: <StatusBadge tone={t.result === 'Fail' ? 'danger' : 'warning'}>{`Test ${t.result.toLowerCase()}`}</StatusBadge> })),
    ...devs.map(({ p, d }) => ({ id: d.id, href: `/csv/${p.id}?tab=deviations`, title: `${d.id} · ${d.description}`, meta: `${p.systemName} · owner ${d.owner}`, tone: (d.severity === 'Minor' ? 'warning' : 'danger') as 'warning' | 'danger', badge: <StatusBadge tone="warning">Deviation</StatusBadge> })),
    ...docsInReview.map(({ p, d }) => ({ id: d.docId, href: `/csv/${p.id}?tab=documents&doc=${encodeURIComponent(d.type)}`, title: `${d.docId} · ${d.type} awaiting approval`, meta: `${p.systemName} · reviewer ${d.reviewer}`, tone: 'warning' as const, badge: <StatusBadge tone="warning">In review</StatusBadge> })),
  ]

  const byDeliverable = [...CSV_DELIVERABLES, 'Complete'].map((label, i) => ({ label, count: projects.filter((p) => currentDeliverable(p) === i).length, final: label === 'Complete' }))
  const byStatus = PROJECT_STATUSES.map((s) => ({ label: s, count: projects.filter((p) => p.status === s).length, final: s === 'Validated' }))

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Computer system validation' }]}
        eyebrow="Advanced modules"
        title="Computer system validation"
        description="GAMP 5 validation projects from user requirements through specifications, IQ/OQ/PQ, traceability and the validation report."
        actions={
          <Button render={<Link href="/csv/new" />} nativeButton={false}>
            <Plus data-icon="inline-start" />
            Create project
          </Button>
        }
      />
      <CsvSubnav />
      <div className="flex flex-col gap-6">
        <DemoNotice>Static design preview on mock validation projects. No tests are executed and nothing is saved.</DemoNotice>
        <KpiGrid items={kpis} />

        <div className="grid gap-6 lg:grid-cols-3">
          <SectionCard title="Needs attention" className="lg:col-span-2" action={<Link href="/csv/deviations" className="text-sm font-medium text-primary hover:underline">All deviations</Link>}>
            <AlertList items={alerts.slice(0, 7)} empty="No validation items need attention." />
          </SectionCard>
          <SectionCard title="Requirement coverage" description="Share of requirements linked to at least one test case.">
            <div className="flex flex-col gap-4">
              {projects.map((p) => (
                <Link key={p.id} href={`/csv/${p.id}?tab=traceability`} className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <ScoreBar label={`${p.systemName} (${p.id})`} value={coverage(p)} />
                </Link>
              ))}
            </div>
          </SectionCard>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <SectionCard title="Projects by current deliverable">
            <StageBars items={byDeliverable} />
          </SectionCard>
          <SectionCard title="Projects by status">
            <StageBars items={byStatus} />
          </SectionCard>
        </div>

        <SectionCard title="Active projects">
          <ul className="flex flex-col divide-y">
            {active.map((p) => {
              const s = testStats(p)
              return (
                <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="flex min-w-0 flex-col">
                    <Link href={`/csv/${p.id}`} className="text-sm font-medium hover:underline">
                      {p.systemName} <span className="font-normal text-muted-foreground">v{p.version}</span>
                    </Link>
                    <span className="text-xs text-muted-foreground">
                      {p.id} · {p.gampCategory} · next: {CSV_DELIVERABLES[currentDeliverable(p)] ?? 'Complete'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs tabular-nums text-muted-foreground">{s.total ? `${s.pass}/${s.total} tests passed` : 'No tests yet'}</span>
                    <ProjectStatusBadge status={p.status} />
                  </div>
                </li>
              )
            })}
          </ul>
        </SectionCard>

        <SectionCard title="Validation flow" description="Dashboard → Register → Create project → URS → FS → DS → IQ → OQ → PQ → Traceability matrix → Validation report.">
          <FlowSteps steps={flow} />
        </SectionCard>
      </div>
    </>
  )
}
