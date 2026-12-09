'use client'

import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { DataTable } from '@/components/ilcp/data-table'
import { StatusBadge } from '@/components/ilcp/status-badge'
import { AlertList, DateFlag, SectionCard, staticNotice } from '@/components/ilcp/ops/ops-shared'
import { InventorySubnav, MaterialLink, ReorderIndicator, VendorLink } from '@/components/ilcp/inventory/inventory-ui'
import { allMovements, inventoryAlerts, materials, type Material } from '@/lib/inventory-data'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'

const reorderTones = { Draft: 'neutral', Requested: 'info', 'PO raised': 'warning', Delivered: 'success' } as const

export function InventoryReorder() {
  const alerts = inventoryAlerts().filter((a) => a.kind === 'Expired' || a.kind === 'Expiring' || a.kind === 'Quarantine')
  const reorderRows = materials.filter((m) => m.quantity < m.reorderLevel || m.reorder)
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Inventory management', href: '/inventory' }, { label: 'Reorder & expiry' }]}
        eyebrow="Laboratory resources"
        title="Reorder & expiry review"
        description="Materials below reorder level, open reorder requests and stock approaching or past expiry."
      />
      <InventorySubnav />
      <div className="flex flex-col gap-6">
        <DemoNotice>Static design preview. Raising reorders or disposing stock only shows a confirmation.</DemoNotice>
        <SectionCard title="Reorder view" description="Low-stock and out-of-stock materials with reorder status.">
          <DataTable<Material>
            caption="Reorder view"
            rows={reorderRows}
            getRowId={(m) => m.id}
            columns={[
              { id: 'id', header: 'Material', cell: (m) => <span className="flex min-w-48 flex-col"><MaterialLink id={m.id} /><span className="text-sm">{m.name}</span></span> },
              { id: 'qty', header: 'On hand', cell: (m) => <span className="text-sm tabular-nums">{m.quantity} {m.unit}</span> },
              { id: 'level', header: 'Indicator', cell: (m) => <ReorderIndicator material={m} /> },
              { id: 'rq', header: 'Reorder qty', cell: (m) => <span className="text-sm tabular-nums">{m.reorderQuantity} {m.unit}</span> },
              { id: 'vendor', header: 'Vendor', cell: (m) => <VendorLink id={m.vendorId} name={m.vendorName} /> },
              { id: 'req', header: 'Request', cell: (m) => (m.reorder ? <span className="flex flex-col gap-1"><StatusBadge tone={reorderTones[m.reorder.status]}>{m.reorder.status}</StatusBadge><span className="font-mono text-xs text-muted-foreground">{m.reorder.id}{m.reorder.poNumber ? ` · ${m.reorder.poNumber}` : ''}</span></span> : <span className="text-sm text-muted-foreground">None</span>) },
              { id: 'eta', header: 'Expected', cell: (m) => <span className="text-sm tabular-nums">{m.reorder?.expectedOn ? formatDate(m.reorder.expectedOn) : '—'}</span> },
              { id: 'act', header: 'Action', cell: (m) => (m.reorder ? null : <Button size="sm" variant="outline" onClick={() => toast.success(staticNotice(`Reorder raised for ${m.id}`))}>Raise reorder</Button>) },
            ]}
          />
        </SectionCard>
        <SectionCard title="Expiry alerts" description="Expired, expiring within 60 days and quarantined stock.">
          <AlertList
            empty="No expiry alerts."
            items={alerts.map((a, i) => ({
              id: `${a.material.id}-${i}`,
              href: `/inventory/${a.material.id}?tab=${a.kind === 'Quarantine' ? 'receipts' : 'storage'}`,
              title: `${a.material.id} · ${a.material.name}`,
              meta: `${a.detail} · Batch ${a.material.batch} · ${a.material.location}`,
              tone: a.tone,
              badge: <StatusBadge tone={a.tone}>{a.kind}</StatusBadge>,
            }))}
          />
        </SectionCard>
      </div>
    </>
  )
}

export function InventoryMovements() {
  const rows = allMovements()
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Inventory management', href: '/inventory' }, { label: 'Stock movements' }]}
        eyebrow="Laboratory resources"
        title="Stock movement history"
        description="Receipts, issues, consumption, transfers, adjustments and disposals across all materials."
      />
      <InventorySubnav />
      <SectionCard title="All movements" description={`${rows.length} movements, newest first`}>
        <DataTable
          caption="Stock movements"
          rows={rows}
          getRowId={(r) => `${r.material.id}-${r.date}-${r.reference}`}
          columns={[
            { id: 'date', header: 'Date', cell: (r) => <span className="whitespace-nowrap text-sm tabular-nums">{formatDate(r.date)}</span> },
            { id: 'mat', header: 'Material', cell: (r) => <span className="flex min-w-48 flex-col"><MaterialLink id={r.material.id} /><span className="text-sm">{r.material.name}</span></span> },
            { id: 'type', header: 'Movement', cell: (r) => <StatusBadge tone={r.type === 'Receipt' ? 'success' : r.type === 'Disposal' ? 'danger' : r.type === 'Transfer' ? 'info' : 'neutral'}>{r.type}</StatusBadge> },
            { id: 'qty', header: 'Quantity', cell: (r) => <span className={cn('text-sm tabular-nums', r.quantity > 0 ? 'text-success' : r.quantity < 0 ? 'text-foreground' : 'text-muted-foreground')}>{r.quantity > 0 ? '+' : ''}{r.quantity} {r.material.unit}</span> },
            { id: 'bal', header: 'Balance', cell: (r) => <span className="text-sm tabular-nums">{r.balance} {r.material.unit}</span> },
            { id: 'ref', header: 'Reference', cell: (r) => <span className="font-mono text-xs">{r.reference}</span> },
            { id: 'by', header: 'By', cell: (r) => <span className="text-sm">{r.by}</span> },
          ]}
        />
      </SectionCard>
    </>
  )
}

export function ExpiryCell({ date }: { date: string }) {
  return <DateFlag date={date} warnWithin={60} past="Expired" soon="Expires" />
}
