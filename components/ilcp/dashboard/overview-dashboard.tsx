'use client'

import { useRole } from '../role-store'
import { DemoNotice } from '../demo-notice'
import { PageHeader } from '../page-header'
import { StatusBadge } from '../status-badge'
import { DASHBOARD_LABEL, RoleDashboard } from './role-dashboards'

export function OverviewDashboard() {
  const { role, persona } = useRole()

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Overview dashboard' }]}
        eyebrow={DASHBOARD_LABEL[role] ?? 'Dashboard'}
        title={`Good morning, ${persona.name.split(' ')[0]}`}
        description={`${persona.title} · ${persona.site}. Only work relevant to the ${role} role is shown. Switch roles from the top bar.`}
        meta={<StatusBadge tone="neutral">Simulated role</StatusBadge>}
      />
      <DemoNotice />
      <RoleDashboard />
    </>
  )
}
