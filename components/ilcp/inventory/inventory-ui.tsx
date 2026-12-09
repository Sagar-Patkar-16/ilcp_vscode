'use client'

import Link from 'next/link'
import { ModuleSubnav, StageTimeline, ToneBadge, type StatusTone } from '@/components/ilcp/ops/ops-shared'
import { INVENTORY_STAGES, type InventoryCategory, type Material, type StockStatus } from '@/lib/inventory-data'
import { cn } from '@/lib/utils'

const statusTones: Record<StockStatus, StatusTone> = {
  'In stock': 'success',
  'Low stock': 'warning',
  'Out of stock': 'danger',
  Expiring: 'warning',
  Expired: 'danger',
  Quarantined: 'info',
}
const categoryTones: Record<InventoryCategory, StatusTone> = { Chemical: 'neutral', Reagent: 'info', 'Reference standard': 'warning', Consumable: 'neutral' }

export const StockStatusBadge = ({ status }: { status: StockStatus }) => <ToneBadge value={status} tones={statusTones} />
export const CategoryBadge = ({ category }: { category: InventoryCategory }) => <ToneBadge value={category} tones={categoryTones} />

export function InventorySubnav() {
  return (
    <ModuleSubnav
      label="Inventory management"
      items={[
        { href: '/inventory', label: 'Dashboard' },
        { href: '/inventory/register', label: 'Stock register' },
        { href: '/inventory/reorder', label: 'Reorder & expiry' },
        { href: '/inventory/movements', label: 'Stock movements' },
        { href: '/inventory/new', label: 'Add material' },
      ]}
    />
  )
}

export function InventoryLifecycle({ material: m }: { material: Material }) {
  const dates = [m.receipts[0]?.date, m.movements.find((x) => x.type === 'Transfer')?.date ?? m.receipts[0]?.date, m.openedOn ?? m.movements.find((x) => x.quantity < 0)?.date, m.reorder?.raisedOn, undefined]
  return <StageTimeline stages={INVENTORY_STAGES} current={m.stage} dates={dates} terminated={m.status === 'Expired'} label={`Lifecycle for ${m.id}`} />
}

export function MaterialLink({ id }: { id: string }) {
  return (
    <Link href={`/inventory/${id}`} className="font-mono text-xs font-medium text-primary underline-offset-4 hover:underline">
      {id}
    </Link>
  )
}

export function VendorLink({ id, name }: { id: string; name?: string }) {
  return (
    <Link href={`/vendors/${id}`} className="text-sm text-primary underline-offset-4 hover:underline">
      {name ?? id}
    </Link>
  )
}

export function ReorderIndicator({ material: m }: { material: Material }) {
  const below = m.quantity < m.reorderLevel
  const pct = Math.min(100, Math.round((m.quantity / Math.max(m.reorderLevel * 2, 1)) * 100))
  return (
    <span className="flex min-w-28 flex-col gap-1">
      <span className={cn('text-xs', below ? 'font-medium text-destructive' : 'text-muted-foreground')}>{below ? `Reorder (≤ ${m.reorderLevel} ${m.unit})` : `Above ${m.reorderLevel} ${m.unit}`}</span>
      <span className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
        <span className={cn('block h-full rounded-full', m.quantity === 0 ? 'bg-destructive' : below ? 'bg-warning' : 'bg-success')} style={{ width: `${Math.max(pct, m.quantity > 0 ? 6 : 0)}%` }} />
      </span>
    </span>
  )
}
