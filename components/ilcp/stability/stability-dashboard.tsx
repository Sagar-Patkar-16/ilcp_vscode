'use client'

import Link from 'next/link'
import { AlarmClock, Archive, FlaskConical, Layers, Plus, TriangleAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { FlowSteps, KpiGrid, SectionCard, StageBars } from '@/components/ilcp/ops/ops-shared'
import { PullCalendar, PullTimeAlert, StabilitySubnav } from '@/components/ilcp/stability/stability-ui'
import { STUDY_STATUSES, allSamples, allTimePoints, studies } from '@/lib/stability-data'

const flow = [
  { label: 'Dashboard', href: '/stability' },
  { label: 'Protocol register', href: '/stability/protocols' },
  { label: 'Create protocol', href: '/stability/new' },
  { label: 'Study details', href: '/stability/STB-26-0233' },
  { label: 'Pull schedule', href: '/stability/STB-26-0233?tab=schedule' },
  { label: 'Sample tracking', href: '/stability/STB-26-0233?tab=samples' },
  { label: 'Results / trend', href: '/stability/STB-26-0233?tab=results' },
  { label: 'Pull-time alert', href: '/stability/STB-26-0251?tab=schedule' },
  { label: 'Study summary', href: '/stability/STB-26-0234?tab=summary' },
]

export function StabilityDashboard() {
  const points = allTimePoints()
  const samples = allSamples()
  const kpis = [
    { label: 'Active studies', value: studies.filter((s) => s.status === 'Ongoing' || s.status === 'On hold').length, icon: Layers, href: '/stability/protocols?view=active' },
    { label: 'Overdue pulls', value: points.filter((p) => p.status === 'Overdue').length, icon: AlarmClock, href: '/stability/schedule?view=overdue', tone: 'danger' as const },
    { label: 'Due in 14 days', value: points.filter((p) => p.status === 'Due').length, icon: AlarmClock, href: '/stability/schedule?view=due', tone: 'warning' as const },
    { label: 'In testing', value: points.filter((p) => p.status === 'In testing').length, icon: FlaskConical, href: '/stability/schedule?view=testing' },
    { label: 'Flagged results', value: points.filter((p) => p.status === 'Flagged').length, icon: TriangleAlert, href: '/stability/schedule?view=flagged', tone: 'danger' as const },
    { label: 'Samples in chamber', value: samples.filter((s) => s.status === 'In chamber').length, icon: Archive, href: '/stability/samples?view=chamber', tone: 'success' as const },
  ]

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Stability' }]}
        eyebrow="Advanced modules"
        title="Stability study management"
        description="Protocols, pull schedules, sample tracking and results trending for ICH stability studies."
        actions={
          <Button render={<Link href="/stability/new" />} nativeButton={false}>
            <Plus data-icon="inline-start" />
            Create protocol
          </Button>
        }
      />
      <StabilitySubnav />
      <div className="flex flex-col gap-6">
        <DemoNotice>Static design preview on mock studies. Pull dates follow the protocol schedule. No shelf-life or regression calculations are performed.</DemoNotice>
        <PullTimeAlert points={points} />
        <KpiGrid items={kpis} />
        <div className="grid gap-6 lg:grid-cols-3">
          <SectionCard title="Pull calendar" className="lg:col-span-2">
            <PullCalendar points={points} />
          </SectionCard>
          <SectionCard title="Studies by status">
            <StageBars items={STUDY_STATUSES.map((s) => ({ label: s, count: studies.filter((st) => st.status === s).length, final: s === 'Completed' }))} />
          </SectionCard>
        </div>
        <SectionCard title="Stability flow" description="Dashboard → Protocols → Create → Study details → Pull schedule → Samples → Results/trend → Pull-time alert → Summary.">
          <FlowSteps steps={flow} />
        </SectionCard>
      </div>
    </>
  )
}
