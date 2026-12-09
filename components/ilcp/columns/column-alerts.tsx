'use client'

import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { StatusBadge } from '@/components/ilcp/status-badge'
import { AlertList, IllustrativeTag, SectionCard } from '@/components/ilcp/ops/ops-shared'
import { ColumnSubnav } from '@/components/ilcp/columns/column-ui'
import { columnAlerts } from '@/lib/column-data'

const groups = [
  { title: 'Expiry', kinds: ['Expired', 'Expiring'], description: 'Columns expired or expiring within 60 days.' },
  { title: 'Injection limit', kinds: ['Injection limit'], description: 'Columns at or above 90% of the injection limit.' },
  { title: 'Requalification & performance', kinds: ['Requalification due', 'Performance'], description: 'Columns needing requalification or with a non-passing performance check.' },
]

export function ColumnAlerts() {
  const alerts = columnAlerts()
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Column management', href: '/columns' }, { label: 'Expiry & alerts' }]}
        eyebrow="Laboratory resources"
        title="Expiry & alerts"
        description="Expiry, injection-limit, requalification and performance alerts across active columns."
        meta={<IllustrativeTag />}
      />
      <ColumnSubnav />
      <div className="flex flex-col gap-6">
        <DemoNotice>Alerts are derived from mock data for illustration. No notifications are sent.</DemoNotice>
        {groups.map((g) => {
          const items = alerts.filter((a) => g.kinds.includes(a.kind))
          return (
            <SectionCard key={g.title} title={`${g.title} (${items.length})`} description={g.description}>
              <AlertList
                empty="No alerts in this group."
                items={items.map((a, i) => ({
                  id: `${a.column.id}-${i}`,
                  href: `/columns/${a.column.id}?tab=${a.kind === 'Performance' ? 'performance' : a.kind === 'Requalification due' ? 'qualification' : 'maintenance'}`,
                  title: `${a.column.id} · ${a.column.chemistry} ${a.column.dimensions}`,
                  meta: `${a.detail} · ${a.column.custodian}`,
                  tone: a.tone,
                  badge: <StatusBadge tone={a.tone}>{a.kind}</StatusBadge>,
                }))}
              />
            </SectionCard>
          )
        })}
      </div>
    </>
  )
}
