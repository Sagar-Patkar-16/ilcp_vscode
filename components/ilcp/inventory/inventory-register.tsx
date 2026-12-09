'use client'

import { OpsRegister, type RegisterFilter, type RegisterView } from '@/components/ilcp/ops/ops-register'
import { DateFlag } from '@/components/ilcp/ops/ops-shared'
import { CategoryBadge, InventorySubnav, MaterialLink, ReorderIndicator, StockStatusBadge, VendorLink } from '@/components/ilcp/inventory/inventory-ui'
import type { DataTableColumn } from '@/components/ilcp/data-table'
import { INVENTORY_CATEGORIES, INVENTORY_VENDORS, STOCK_STATUSES, materials, type Material } from '@/lib/inventory-data'
import { daysUntil } from '@/lib/format'

const tableColumns: DataTableColumn<Material>[] = [
  { id: 'id', header: 'Material ID', sortValue: (m) => m.id, cell: (m) => <MaterialLink id={m.id} /> },
  { id: 'name', header: 'Material name', sortValue: (m) => m.name, cell: (m) => <span className="block min-w-48 text-sm font-medium">{m.name}</span> },
  { id: 'cat', header: 'Category', sortValue: (m) => m.category, cell: (m) => <CategoryBadge category={m.category} /> },
  { id: 'qty', header: 'Quantity', sortValue: (m) => m.quantity, cell: (m) => <span className="whitespace-nowrap text-sm tabular-nums">{m.quantity} {m.unit}</span> },
  { id: 'batch', header: 'Batch / lot', cell: (m) => <span className="font-mono text-xs">{m.batch}</span> },
  { id: 'expiry', header: 'Expiry', sortValue: (m) => m.expiryDate, cell: (m) => <DateFlag date={m.expiryDate} warnWithin={60} past="Expired" soon="Expires" /> },
  { id: 'vendor', header: 'Vendor', sortValue: (m) => m.vendorName, cell: (m) => <VendorLink id={m.vendorId} name={m.vendorName} /> },
  { id: 'loc', header: 'Storage location', cell: (m) => <span className="block min-w-40 text-sm text-muted-foreground">{m.location}</span> },
  { id: 'status', header: 'Stock status', sortValue: (m) => m.status, cell: (m) => <StockStatusBadge status={m.status} /> },
  { id: 'reorder', header: 'Reorder', sortValue: (m) => m.quantity / Math.max(m.reorderLevel, 1), cell: (m) => <ReorderIndicator material={m} /> },
]

const views: Record<string, RegisterView<Material>> = {
  low: { label: 'Below reorder level', match: (m) => m.quantity < m.reorderLevel },
  out: { label: 'Out of stock', match: (m) => m.quantity === 0 },
  expiring: { label: 'Expiring ≤ 60 days', match: (m) => daysUntil(m.expiryDate) >= 0 && daysUntil(m.expiryDate) <= 60 },
  expired: { label: 'Expired', match: (m) => daysUntil(m.expiryDate) < 0 },
}

const filters: RegisterFilter<Material>[] = [
  { id: 'cat', label: 'Categories', options: INVENTORY_CATEGORIES, get: (m) => m.category },
  { id: 'status', label: 'Statuses', options: STOCK_STATUSES, get: (m) => m.status },
  { id: 'vendor', label: 'Vendors', options: INVENTORY_VENDORS.map((v) => v.name), get: (m) => m.vendorName },
]

export function InventoryRegister({ initialView }: { initialView?: string }) {
  return (
    <OpsRegister
      breadcrumbs={[{ label: 'Inventory management', href: '/inventory' }, { label: 'Stock register' }]}
      eyebrow="Laboratory resources"
      title="Stock register"
      description="Current stock of chemicals, reagents, reference standards and consumables with expiry and reorder status."
      subnav={<InventorySubnav />}
      newHref="/inventory/new"
      newLabel="Add material"
      rows={materials}
      columns={tableColumns}
      getRowId={(m) => m.id}
      searchText={(m) => [m.id, m.name, m.batch, m.vendorName, m.casNumber ?? '', m.catalogNumber]}
      searchPlaceholder="Search ID, name, batch, CAS or vendor"
      filters={filters}
      views={views}
      initialView={initialView}
      defaultSort={{ id: 'id', direction: 'asc' }}
      noun="materials"
    />
  )
}
