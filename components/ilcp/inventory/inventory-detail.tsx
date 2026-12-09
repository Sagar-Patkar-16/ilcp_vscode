'use client'

import { useState } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { toast } from 'sonner'
import { Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { DataTable } from '@/components/ilcp/data-table'
import { SimpleSelect } from '@/components/ilcp/simple-select'
import { StatusBadge } from '@/components/ilcp/status-badge'
import { DateFlag, Detail, EmptyNote, HistoryList, ProposedTag, SectionCard, staticNotice } from '@/components/ilcp/ops/ops-shared'
import { CategoryBadge, InventoryLifecycle, ReorderIndicator, StockStatusBadge, VendorLink } from '@/components/ilcp/inventory/inventory-ui'
import { formatDate } from '@/lib/format'
import { getMaterial, inventoryAlerts, type Material, type Movement, type Receipt } from '@/lib/inventory-data'
import { cn } from '@/lib/utils'

const TABS = ['overview', 'receipts', 'storage', 'consumption', 'reorder', 'history'] as const
type Tab = (typeof TABS)[number]

export function InventoryDetail({ id, initialTab }: { id: string; initialTab?: string }) {
  const [tab, setTab] = useState<Tab>((TABS as readonly string[]).includes(initialTab ?? '') ? (initialTab as Tab) : 'overview')
  const m = getMaterial(id)
  if (!m) notFound()

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Inventory management', href: '/inventory' }, { label: 'Stock register', href: '/inventory/register' }, { label: m.id }]}
        eyebrow={`${m.id} · ${m.category}`}
        title={m.name}
        description={`Batch ${m.batch} · ${m.vendorName} · Owner ${m.owner}`}
        meta={
          <>
            <StockStatusBadge status={m.status} />
            <CategoryBadge category={m.category} />
          </>
        }
        actions={
          <Button variant="outline" render={<Link href={`/inventory/${m.id}/edit`} />} nativeButton={false}>
            <Pencil data-icon="inline-start" />
            Edit
          </Button>
        }
      />
      <div className="flex flex-col gap-6">
        <DemoNotice>Static design preview. Receipts, consumption entries, reorders and disposals only show a confirmation; nothing is saved.</DemoNotice>
        <SectionCard title="Material lifecycle">
          <InventoryLifecycle material={m} />
        </SectionCard>
        <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
          <TabsList className="w-full justify-start overflow-x-auto">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="receipts">Purchase / receipt</TabsTrigger>
            <TabsTrigger value="storage">Storage & expiry</TabsTrigger>
            <TabsTrigger value="consumption">Consumption log</TabsTrigger>
            <TabsTrigger value="reorder">Reorder</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="pt-4">
            <OverviewPanel m={m} />
          </TabsContent>
          <TabsContent value="receipts" className="pt-4">
            <ReceiptsPanel m={m} />
          </TabsContent>
          <TabsContent value="storage" className="pt-4">
            <StoragePanel m={m} />
          </TabsContent>
          <TabsContent value="consumption" className="pt-4">
            <ConsumptionPanel m={m} />
          </TabsContent>
          <TabsContent value="reorder" className="pt-4">
            <ReorderPanel m={m} />
          </TabsContent>
          <TabsContent value="history" className="pt-4">
            <SectionCard title="Audit history">
              <HistoryList entries={m.history} />
            </SectionCard>
          </TabsContent>
        </Tabs>
      </div>
    </>
  )
}

function OverviewPanel({ m }: { m: Material }) {
  const alerts = inventoryAlerts().filter((a) => a.material.id === m.id)
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <SectionCard title="Material details" className="lg:col-span-2">
        <dl className="grid gap-4 sm:grid-cols-3">
          <Detail label="Material ID">{m.id}</Detail>
          <Detail label="Material name">{m.name}</Detail>
          <Detail label="Category">{m.category}</Detail>
          <Detail label="Quantity">{m.quantity} {m.unit}</Detail>
          <Detail label="Batch / lot">{m.batch}</Detail>
          <Detail label="Expiry date">
            <DateFlag date={m.expiryDate} warnWithin={60} past="Expired" soon="Expires" />
          </Detail>
          <Detail label="Vendor">
            <VendorLink id={m.vendorId} name={m.vendorName} />
          </Detail>
          <Detail label="Storage location">{m.location}</Detail>
          <Detail label="Stock status">
            <StockStatusBadge status={m.status} />
          </Detail>
          <Detail label={<>Grade <ProposedTag /></>}>{m.grade}</Detail>
          <Detail label={<>CAS number <ProposedTag /></>}>{m.casNumber ?? '—'}</Detail>
          <Detail label={<>Catalogue no. <ProposedTag /></>}>{m.catalogNumber}</Detail>
          <Detail label={<>Hazard <ProposedTag /></>}>{m.hazard ?? 'Not classified'}</Detail>
          <Detail label={<>Opened on <ProposedTag /></>}>{m.openedOn ? formatDate(m.openedOn) : 'Unopened'}</Detail>
          <Detail label={<>Owner <ProposedTag /></>}>{m.owner}</Detail>
        </dl>
      </SectionCard>
      <div className="flex flex-col gap-6">
        <SectionCard title="Reorder indicator">
          <ReorderIndicator material={m} />
          <p className="text-xs text-muted-foreground">
            Reorder level {m.reorderLevel} {m.unit} · reorder quantity {m.reorderQuantity} {m.unit}
          </p>
        </SectionCard>
        <SectionCard title="Alerts">
          {alerts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No active alerts.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {alerts.map((a, i) => (
                <li key={i} className={cn('flex flex-col gap-1 rounded-lg border-l-4 bg-muted/40 p-3', a.tone === 'danger' ? 'border-l-destructive' : 'border-l-warning')}>
                  <StatusBadge tone={a.tone} className="self-start">
                    {a.kind}
                  </StatusBadge>
                  <span className="text-sm">{a.detail}</span>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      </div>
    </div>
  )
}

function ReceiptsPanel({ m }: { m: Material }) {
  const pending = m.status === 'Quarantined'
  return (
    <div className="flex flex-col gap-6">
      {pending && (
        <SectionCard title="Receipt awaiting release" description="Material is held in quarantine until the certificate of analysis is verified.">
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => toast.success(staticNotice('CoA verified and stock released'))}>Verify CoA & release</Button>
            <Button size="sm" variant="outline" onClick={() => toast.success(staticNotice('Vendor follow-up sent'))}>Request CoA from vendor</Button>
            <Button size="sm" variant="destructive" onClick={() => toast.success(staticNotice('Receipt rejected'))}>Reject receipt</Button>
          </div>
        </SectionCard>
      )}
      <SectionCard title="Purchase & receipt records" action={<Button size="sm" variant="outline" onClick={() => toast.success(staticNotice('Goods receipt started'))}>Record receipt</Button>}>
        <DataTable<Receipt>
          caption="Receipt records"
          rows={m.receipts}
          getRowId={(r) => r.id}
          columns={[
            { id: 'id', header: 'GRN', cell: (r) => <span className="font-mono text-xs font-medium">{r.id}</span> },
            { id: 'date', header: 'Received', cell: (r) => <span className="text-sm tabular-nums">{formatDate(r.date)}</span> },
            { id: 'po', header: 'PO number', cell: (r) => <span className="font-mono text-xs">{r.poNumber}</span> },
            { id: 'batch', header: 'Batch', cell: (r) => <span className="font-mono text-xs">{r.batch}</span> },
            { id: 'qty', header: 'Quantity', cell: (r) => <span className="text-sm tabular-nums">{r.quantity} {m.unit}</span> },
            { id: 'exp', header: 'Expiry', cell: (r) => <span className="text-sm tabular-nums">{formatDate(r.expiryDate)}</span> },
            { id: 'coa', header: 'CoA', cell: (r) => <StatusBadge tone={r.coa ? 'success' : 'warning'}>{r.coa ? 'Verified' : 'Pending'}</StatusBadge> },
            { id: 'cond', header: 'Condition', cell: (r) => <span className="text-sm">{r.condition}</span> },
            { id: 'by', header: 'Received by', cell: (r) => <span className="text-sm">{r.receivedBy}</span> },
          ]}
        />
      </SectionCard>
    </div>
  )
}

function StoragePanel({ m }: { m: Material }) {
  const expired = m.status === 'Expired'
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <SectionCard title="Storage">
        <dl className="grid gap-4 sm:grid-cols-2">
          <Detail label="Location">{m.location}</Detail>
          <Detail label="Storage condition">{m.storage}</Detail>
          <Detail label={<>Hazard <ProposedTag /></>}>{m.hazard ?? 'Not classified'}</Detail>
          <Detail label={<>Opened on <ProposedTag /></>}>{m.openedOn ? formatDate(m.openedOn) : 'Unopened'}</Detail>
        </dl>
        <Button size="sm" variant="outline" className="self-start" onClick={() => toast.success(staticNotice('Transfer recorded'))}>
          Transfer location
        </Button>
      </SectionCard>
      <SectionCard title="Expiry review" description={expired ? 'Material is expired and blocked from issue.' : 'Review stock approaching expiry.'}>
        <dl className="grid gap-4 sm:grid-cols-2">
          <Detail label="Expiry date">
            <DateFlag date={m.expiryDate} warnWithin={60} past="Expired" soon="Expires" />
          </Detail>
          <Detail label="Quantity affected">
            {m.quantity} {m.unit}
          </Detail>
        </dl>
        <div className="flex flex-wrap gap-2">
          {!expired && <Button size="sm" variant="outline" onClick={() => toast.success(staticNotice('Use-first flag applied'))}>Flag use-first</Button>}
          <Button size="sm" variant="outline" onClick={() => toast.success(staticNotice('Retest requested'))}>Request retest <ProposedTag /></Button>
          <Button size="sm" variant="destructive" onClick={() => toast.success(staticNotice('Disposal recorded'))}>Record disposal</Button>
        </div>
      </SectionCard>
    </div>
  )
}

function ConsumptionPanel({ m }: { m: Material }) {
  const [entry, setEntry] = useState({ quantity: '', type: 'Consumption', reference: '' })
  const blocked = m.status === 'Expired' || m.status === 'Quarantined' || m.quantity === 0
  return (
    <div className="flex flex-col gap-6">
      <SectionCard title="Stock movement / consumption entry" description={blocked ? `Issue blocked: material is ${m.status.toLowerCase()}.` : `Available: ${m.quantity} ${m.unit}`}>
        <form
          className="grid gap-3 sm:grid-cols-[10rem_8rem_1fr_auto] sm:items-end"
          onSubmit={(e) => {
            e.preventDefault()
            if (!entry.quantity || !entry.reference) {
              toast.error('Enter the quantity and a reference')
              return
            }
            toast.success(staticNotice(`${entry.type} of ${entry.quantity} ${m.unit} recorded`))
            setEntry({ quantity: '', type: 'Consumption', reference: '' })
          }}
        >
          <label className="flex flex-col gap-1.5 text-xs text-muted-foreground">
            Movement type
            <SimpleSelect id="movement-type" placeholder="Select type" value={entry.type} options={['Consumption', 'Issue', 'Transfer', 'Adjustment']} onChange={(v) => setEntry({ ...entry, type: v })} disabled={blocked} />
          </label>
          <label className="flex flex-col gap-1.5 text-xs text-muted-foreground">
            Quantity ({m.unit}) *
            <Input type="number" min={0} value={entry.quantity} onChange={(e) => setEntry({ ...entry, quantity: e.target.value })} disabled={blocked} />
          </label>
          <label className="flex flex-col gap-1.5 text-xs text-muted-foreground">
            Method / sample / reference *
            <Input value={entry.reference} onChange={(e) => setEntry({ ...entry, reference: e.target.value })} placeholder="e.g. MTH-HPLC-012" disabled={blocked} />
          </label>
          <Button type="submit" disabled={blocked}>
            Record
          </Button>
        </form>
      </SectionCard>
      <SectionCard title="Consumption log & movement history">
        <DataTable<Movement>
          caption="Movement history"
          rows={[...m.movements].reverse()}
          getRowId={(r) => `${r.date}-${r.reference}`}
          columns={[
            { id: 'date', header: 'Date', cell: (r) => <span className="text-sm tabular-nums">{formatDate(r.date)}</span> },
            { id: 'type', header: 'Type', cell: (r) => <StatusBadge tone={r.type === 'Receipt' ? 'success' : r.type === 'Transfer' ? 'info' : 'neutral'}>{r.type}</StatusBadge> },
            { id: 'qty', header: 'Quantity', cell: (r) => <span className="text-sm tabular-nums">{r.quantity > 0 ? '+' : ''}{r.quantity} {m.unit}</span> },
            { id: 'bal', header: 'Balance', cell: (r) => <span className="text-sm tabular-nums">{r.balance} {m.unit}</span> },
            { id: 'ref', header: 'Reference', cell: (r) => (r.reference.startsWith('SMP-') ? <Link href={`/samples/${r.reference}`} className="font-mono text-xs text-primary hover:underline">{r.reference}</Link> : <span className="font-mono text-xs">{r.reference}</span>) },
            { id: 'by', header: 'By', cell: (r) => <span className="text-sm">{r.by}</span> },
            { id: 'rem', header: 'Remarks', cell: (r) => <span className="text-sm text-muted-foreground">{r.remarks ?? '—'}</span> },
          ]}
        />
      </SectionCard>
    </div>
  )
}

function ReorderPanel({ m }: { m: Material }) {
  const r = m.reorder
  return (
    <SectionCard title="Reorder details" description={`Reorder level ${m.reorderLevel} ${m.unit} · on hand ${m.quantity} ${m.unit}`}>
      <ReorderIndicator material={m} />
      {r ? (
        <dl className="grid gap-4 sm:grid-cols-3">
          <Detail label="Request ID">{r.id}</Detail>
          <Detail label="Raised on">{formatDate(r.raisedOn)}</Detail>
          <Detail label="Status">
            <StatusBadge tone={r.status === 'Delivered' ? 'success' : r.status === 'PO raised' ? 'warning' : 'info'}>{r.status}</StatusBadge>
          </Detail>
          <Detail label="Quantity">
            {r.quantity} {m.unit}
          </Detail>
          <Detail label="PO number">{r.poNumber ?? 'Not raised'}</Detail>
          <Detail label="Expected delivery">{r.expectedOn ? formatDate(r.expectedOn) : '—'}</Detail>
          <Detail label="Vendor" className="sm:col-span-3">
            <VendorLink id={m.vendorId} name={m.vendorName} />
          </Detail>
        </dl>
      ) : m.quantity < m.reorderLevel ? (
        <Button size="sm" className="self-start" onClick={() => toast.success(staticNotice(`Reorder raised for ${m.reorderQuantity} ${m.unit}`))}>
          Raise reorder ({m.reorderQuantity} {m.unit})
        </Button>
      ) : (
        <EmptyNote>Stock is above the reorder level. No reorder is required.</EmptyNote>
      )}
    </SectionCard>
  )
}
