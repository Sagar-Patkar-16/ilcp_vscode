'use client'

import { OpsRegister, type RegisterFilter, type RegisterView } from '@/components/ilcp/ops/ops-register'
import { DateFlag } from '@/components/ilcp/ops/ops-shared'
import { AssetLink, ColumnLink, ColumnQualBadge, ColumnStatusBadge, ColumnSubnav } from '@/components/ilcp/columns/column-ui'
import type { DataTableColumn } from '@/components/ilcp/data-table'
import { COLUMN_STATUSES, COLUMN_TYPES, QUALIFICATION_STATUSES, columns, type Column } from '@/lib/column-data'

const tableColumns: DataTableColumn<Column>[] = [
  { id: 'id', header: 'Column ID', sortValue: (c) => c.id, cell: (c) => <ColumnLink id={c.id} /> },
  { id: 'serial', header: 'Serial no.', sortValue: (c) => c.serialNumber, cell: (c) => <span className="font-mono text-xs">{c.serialNumber}</span> },
  {
    id: 'type',
    header: 'Type / chemistry',
    sortValue: (c) => c.type,
    cell: (c) => (
      <span className="flex min-w-36 flex-col">
        <span className="text-sm">{c.chemistry}</span>
        <span className="text-xs text-muted-foreground">{c.type}</span>
      </span>
    ),
  },
  { id: 'mfr', header: 'Manufacturer', sortValue: (c) => c.manufacturer, cell: (c) => <span className="text-sm">{c.manufacturer}</span> },
  { id: 'dim', header: 'Dimensions', cell: (c) => <span className="whitespace-nowrap text-sm">{c.dimensions}, {c.particleSize}</span> },
  { id: 'inj', header: 'Injections', sortValue: (c) => c.injectionCount, cell: (c) => <span className="text-sm tabular-nums">{c.injectionCount.toLocaleString('en-US')}</span> },
  { id: 'hours', header: 'Usage hrs', sortValue: (c) => c.usageHours, cell: (c) => <span className="text-sm tabular-nums">{c.usageHours}</span> },
  { id: 'method', header: 'Primary method', cell: (c) => <span className="font-mono text-xs">{c.methods.find((m) => m.primary)?.id ?? c.methods[0]?.id ?? '—'}</span> },
  { id: 'instrument', header: 'Instrument', cell: (c) => <AssetLink id={c.instrumentId} /> },
  { id: 'expiry', header: 'Expiry', sortValue: (c) => c.expiryDate, cell: (c) => (c.status === 'Retired' ? <span className="text-sm text-muted-foreground">—</span> : <DateFlag date={c.expiryDate} warnWithin={60} past="Expired" soon="Expires" />) },
  { id: 'qual', header: 'Qualification', sortValue: (c) => c.qualificationStatus, cell: (c) => <ColumnQualBadge status={c.qualificationStatus} /> },
  { id: 'status', header: 'Status', sortValue: (c) => c.status, cell: (c) => <ColumnStatusBadge status={c.status} /> },
]

const views: Record<string, RegisterView<Column>> = {
  active: { label: 'Active', match: (c) => c.status !== 'Retired' },
  'in-use': { label: 'In use', match: (c) => c.status === 'In use' },
  qualification: { label: 'Under qualification', match: (c) => c.status === 'Under qualification' },
  retired: { label: 'Retired', match: (c) => c.status === 'Retired' },
}

const filters: RegisterFilter<Column>[] = [
  { id: 'status', label: 'Statuses', options: COLUMN_STATUSES, get: (c) => c.status },
  { id: 'type', label: 'Types', options: COLUMN_TYPES, get: (c) => c.type },
  { id: 'qual', label: 'Qualification', options: QUALIFICATION_STATUSES, get: (c) => c.qualificationStatus },
]

export function ColumnRegister({ initialView }: { initialView?: string }) {
  return (
    <OpsRegister
      breadcrumbs={[{ label: 'Column management', href: '/columns' }, { label: 'Column register' }]}
      eyebrow="Laboratory resources"
      title="Column register"
      description="All chromatography columns with usage, method linkage, expiry and qualification status."
      subnav={<ColumnSubnav />}
      newHref="/columns/new"
      newLabel="Register column"
      rows={columns}
      columns={tableColumns}
      getRowId={(c) => c.id}
      searchText={(c) => [c.id, c.serialNumber, c.chemistry, c.manufacturer, ...c.methods.map((m) => m.id)]}
      searchPlaceholder="Search ID, serial, chemistry or method"
      filters={filters}
      views={views}
      initialView={initialView}
      defaultSort={{ id: 'id', direction: 'asc' }}
      noun="columns"
    />
  )
}
