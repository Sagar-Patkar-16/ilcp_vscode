'use client'

import Link from 'next/link'
import { AlertTriangle, Boxes, PackageX, Plus, ShieldAlert, ShoppingCart, Timer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { StatusBadge } from '@/components/ilcp/status-badge'
import { AlertList, FlowSteps, IllustrativeTag, KpiGrid, SectionCard, StageBars } from '@/components/ilcp/ops/ops-shared'
import { InventorySubnav } from '@/components/ilcp/inventory/inventory-ui'
import { INVENTORY_CATEGORIES, INVENTORY_STAGES, inventoryAlerts, materials } from '@/lib/inventory-data'
import { formatDate } from '@/lib/format'

const flow = [
  { label: 'Inventory dashboard', href: '/inventory' },
  { label: 'Stock register', href: '/inventory/register' },
  { label: 'Add material', href: '/inventory/new' },
  { label: 'Purchase / receipt', href: '/inventory/INV-RS-0044?tab=receipts' },
  { label: 'Storage', href: '/inventory/INV-CN-0450?tab=storage' },
  { label: 'Movement / consumption', href: '/inventory/INV-CH-0104?tab=consumption' },
  { label: 'Reorder view', href: '/inventory/reorder' },
  { label: 'Expiry review', href: '/inventory/INV-CH-0088?tab=storage' },
]

const forecast = [
  { id: 'INV-CH-0104', label: 'Acetonitrile, HPLC gradient', runout: '2026-10-24', basis: '≈ 0.6 L/day over 30 days' },
  { id: 'INV-CN-0412', label: 'HPLC vials, amber 2 mL', runout: '2026-11-02', basis: '≈ 1 pack/week' },
  { id: 'INV-RG-0203', label: 'Trifluoroacetic acid', runout: '2027-01-15', basis: '≈ 100 mL/month' },
]

export function InventoryDashboard() {
  const alerts = inventoryAlerts()
  const kpis = [
    { label: 'Materials tracked', value: materials.length, icon: Boxes, href: '/inventory/register' },
    { label: 'Low stock', value: materials.filter((m) => m.status === 'Low stock').length, icon: AlertTriangle, href: '/inventory/register?view=low', tone: 'warning' as const },
    { label: 'Out of stock', value: materials.filter((m) => m.quantity === 0).length, icon: PackageX, href: '/inventory/register?view=out', tone: 'danger' as const },
    { label: 'Expiring ≤ 60 days', value: alerts.filter((a) => a.kind === 'Expiring').length, icon: Timer, href: '/inventory/reorder', tone: 'warning' as const },
    { label: 'Expired', value: alerts.filter((a) => a.kind === 'Expired').length, icon: ShieldAlert, href: '/inventory/register?view=expired', tone: 'danger' as const },
    { label: 'Open reorders', value: materials.filter((m) => m.reorder && m.reorder.status !== 'Delivered').length, icon: ShoppingCart, href: '/inventory/reorder' },
  ]
  const byCategory = INVENTORY_CATEGORIES.map((c) => ({ label: c, count: materials.filter((m) => m.category === c).length }))
  const byStage = INVENTORY_STAGES.map((s, i) => ({ label: s, count: materials.filter((m) => m.stage === i).length }))

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Inventory management' }]}
        eyebrow="Laboratory resources"
        title="Inventory management"
        description="Chemicals, reagents, reference standards and consumables from receipt and storage through consumption, reorder and expiry review."
        actions={
          <Button render={<Link href="/inventory/new" />} nativeButton={false}>
            <Plus data-icon="inline-start" />
            Add material
          </Button>
        }
      />
      <InventorySubnav />
      <div className="flex flex-col gap-6">
        <DemoNotice>Static design preview on mock records. Stock balances are illustrative; no ERP or purchasing integration is connected.</DemoNotice>
        <KpiGrid items={kpis} />

        <div className="grid gap-6 lg:grid-cols-3">
          <SectionCard title="Expiry & low-stock alerts" className="lg:col-span-2" action={<Link href="/inventory/reorder" className="text-sm font-medium text-primary hover:underline">View all</Link>}>
            <AlertList
              empty="No open alerts."
              items={alerts.slice(0, 6).map((a, i) => ({
                id: `${a.material.id}-${i}`,
                href: `/inventory/${a.material.id}?tab=${a.kind === 'Low stock' || a.kind === 'Out of stock' ? 'reorder' : a.kind === 'Quarantine' ? 'receipts' : 'storage'}`,
                title: `${a.material.id} · ${a.material.name}`,
                meta: a.detail,
                tone: a.tone,
                badge: <StatusBadge tone={a.tone}>{a.kind}</StatusBadge>,
              }))}
            />
          </SectionCard>
          <SectionCard title={<>Predicted run-out <IllustrativeTag /></>} description="Indicative from recent consumption; not a forecast model.">
            <ul className="flex flex-col divide-y">
              {forecast.map((f) => (
                <li key={f.id} className="flex flex-col gap-0.5 py-2 first:pt-0 last:pb-0">
                  <Link href={`/inventory/${f.id}?tab=consumption`} className="text-sm font-medium hover:underline">
                    {f.label}
                  </Link>
                  <span className="text-xs text-muted-foreground">
                    Runs out ≈ {formatDate(f.runout)} · {f.basis}
                  </span>
                </li>
              ))}
            </ul>
          </SectionCard>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <SectionCard title="Materials by category">
            <StageBars items={byCategory} />
          </SectionCard>
          <SectionCard title="Materials by lifecycle stage">
            <StageBars items={byStage} />
          </SectionCard>
        </div>

        <SectionCard title="Inventory flow" description="Dashboard → Register → Add material → Purchase/receipt → Storage → Movement/consumption → Reorder → Expiry review.">
          <FlowSteps steps={flow} />
        </SectionCard>
      </div>
    </>
  )
}
