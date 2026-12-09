'use client'

import Link from 'next/link'
import { Ban, Building2, ClipboardCheck, ListChecks, Plus, RefreshCcw, ShieldAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { StatusBadge } from '@/components/ilcp/status-badge'
import { AlertList, FlowSteps, IllustrativeTag, KpiGrid, SectionCard, StageBars } from '@/components/ilcp/ops/ops-shared'
import { RiskBadge, VendorSubnav } from '@/components/ilcp/vendors/vendor-ui'
import { VENDOR_CATEGORIES, VENDOR_STAGES, isOnAvl, reviewDue, vendorAlerts, vendors } from '@/lib/vendor-data'

const flow = [
  { label: 'Vendor dashboard', href: '/vendors' },
  { label: 'Vendor register', href: '/vendors/register' },
  { label: 'Vendor request', href: '/vendors/new' },
  { label: 'Assessment', href: '/vendors/VEN-0052?tab=assessment' },
  { label: 'Qualification', href: '/vendors/VEN-0063?tab=qualification' },
  { label: 'Approved vendor list', href: '/vendors/avl' },
  { label: 'Vendor audit', href: '/vendors/VEN-0027?tab=audits' },
  { label: 'Requalification / review', href: '/vendors/VEN-0041?tab=requalification' },
]

const riskOutlook = [
  { id: 'VEN-0027', name: 'Chromacore Separations', trend: 'Rising', note: 'Open audit observations and SST failures' },
  { id: 'VEN-0018', name: 'Thermo Fisher Scientific', trend: 'Rising', note: 'On-time delivery trending below 90%' },
  { id: 'VEN-0063', name: 'BioStd Laboratories', trend: 'Falling', note: 'Trial lot passed; audit scheduled' },
]

export function VendorDashboard() {
  const alerts = vendorAlerts()
  const kpis = [
    { label: 'Vendors', value: vendors.length, icon: Building2, href: '/vendors/register' },
    { label: 'On AVL', value: vendors.filter(isOnAvl).length, icon: ListChecks, href: '/vendors/avl', tone: 'success' as const },
    { label: 'In assessment / qualification', value: vendors.filter((v) => v.stage <= 2).length, icon: ClipboardCheck, href: '/vendors/register?view=pipeline' },
    { label: 'Review due ≤ 45 days', value: vendors.filter((v) => reviewDue(v) && v.approvalStatus !== 'Suspended').length, icon: RefreshCcw, href: '/vendors/requalification', tone: 'warning' as const },
    { label: 'High risk', value: vendors.filter((v) => v.riskLevel === 'High').length, icon: ShieldAlert, href: '/vendors/risk', tone: 'danger' as const },
    { label: 'Suspended', value: vendors.filter((v) => v.approvalStatus === 'Suspended' || v.approvalStatus === 'Disqualified').length, icon: Ban, href: '/vendors/register?view=suspended', tone: 'danger' as const },
  ]
  const byCategory = VENDOR_CATEGORIES.map((c) => ({ label: c, count: vendors.filter((v) => v.category === c).length }))
  const byStage = VENDOR_STAGES.map((s, i) => ({ label: s, count: vendors.filter((v) => v.stage === i).length }))

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Vendor management' }]}
        eyebrow="Laboratory resources"
        title="Vendor management"
        description="Vendor requests, assessment, qualification, the Approved Vendor List, vendor audits and periodic requalification."
        actions={
          <Button render={<Link href="/vendors/new" />} nativeButton={false}>
            <Plus data-icon="inline-start" />
            Vendor request
          </Button>
        }
      />
      <VendorSubnav />
      <div className="flex flex-col gap-6">
        <DemoNotice>Static design preview on mock vendors. Risk scores are illustrative values, not a scoring model.</DemoNotice>
        <KpiGrid items={kpis} />

        <div className="grid gap-6 lg:grid-cols-3">
          <SectionCard title="Needs attention" className="lg:col-span-2" action={<Link href="/vendors/requalification" className="text-sm font-medium text-primary hover:underline">View reviews</Link>}>
            <AlertList
              empty="No open vendor alerts."
              items={alerts.slice(0, 6).map((a, i) => ({
                id: `${a.vendor.id}-${i}`,
                href: `/vendors/${a.vendor.id}?tab=${a.kind === 'High risk' ? 'risk' : a.kind === 'Audit planned' ? 'audits' : 'requalification'}`,
                title: `${a.vendor.id} · ${a.vendor.name}`,
                meta: a.detail,
                tone: a.tone,
                badge: <StatusBadge tone={a.tone}>{a.kind}</StatusBadge>,
              }))}
            />
          </SectionCard>
          <SectionCard title={<>Vendor risk outlook <IllustrativeTag /></>} description="Indicative direction from recent signals; not a predictive model.">
            <ul className="flex flex-col divide-y">
              {riskOutlook.map((r) => {
                const v = vendors.find((x) => x.id === r.id)
                return (
                  <li key={r.id} className="flex flex-col gap-1 py-2 first:pt-0 last:pb-0">
                    <span className="flex items-center justify-between gap-2">
                      <Link href={`/vendors/${r.id}?tab=risk`} className="text-sm font-medium hover:underline">
                        {r.name}
                      </Link>
                      {v && <RiskBadge level={v.riskLevel} />}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {r.trend} · {r.note}
                    </span>
                  </li>
                )
              })}
            </ul>
          </SectionCard>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <SectionCard title="Vendors by category">
            <StageBars items={byCategory} />
          </SectionCard>
          <SectionCard title="Vendors by qualification stage">
            <StageBars items={byStage} />
          </SectionCard>
        </div>

        <SectionCard title="Vendor flow" description="Dashboard → Register → Request → Assessment → Qualification → AVL → Vendor audit → Requalification / review.">
          <FlowSteps steps={flow} />
        </SectionCard>
      </div>
    </>
  )
}
