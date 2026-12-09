'use client'

import { OpsRegister, type RegisterFilter, type RegisterView } from '@/components/ilcp/ops/ops-register'
import { DateFlag } from '@/components/ilcp/ops/ops-shared'
import { AssetIdLink, AssetQualBadge, AssetSubnav, BreakdownBadge, LifecycleBadge } from '@/components/ilcp/assets/asset-ui'
import type { DataTableColumn } from '@/components/ilcp/data-table'
import { ASSET_CATEGORIES, ASSET_QUAL_STATUSES, LIFECYCLE_STATUSES, amcExpiring, assets, calibrationDueSoon, isActive, maintenanceDueSoon, openBreakdown, type Asset } from '@/lib/asset-data'
import { formatDate } from '@/lib/format'

const muted = <span className="text-sm text-muted-foreground">—</span>

const tableColumns: DataTableColumn<Asset>[] = [
  { id: 'id', header: 'Asset ID', sortValue: (a) => a.id, cell: (a) => <AssetIdLink id={a.id} /> },
  {
    id: 'name',
    header: 'Equipment',
    sortValue: (a) => a.name,
    cell: (a) => (
      <span className="flex min-w-48 flex-col">
        <span className="text-sm font-medium">{a.name}</span>
        <span className="text-xs text-muted-foreground">{a.category}</span>
      </span>
    ),
  },
  {
    id: 'make',
    header: 'Manufacturer / model',
    sortValue: (a) => a.manufacturer,
    cell: (a) => (
      <span className="flex min-w-40 flex-col text-sm">
        <span>{a.manufacturer}</span>
        <span className="text-xs text-muted-foreground">{a.model}</span>
      </span>
    ),
  },
  { id: 'serial', header: 'Serial no.', cell: (a) => <span className="font-mono text-xs">{a.serialNumber}</span> },
  {
    id: 'location',
    header: 'Location / owner',
    sortValue: (a) => a.location,
    cell: (a) => (
      <span className="flex min-w-40 flex-col text-sm">
        <span>{a.location}</span>
        <span className="text-xs text-muted-foreground">{a.owner}</span>
      </span>
    ),
  },
  { id: 'installed', header: 'Installed', sortValue: (a) => a.installation?.date ?? '', cell: (a) => (a.installation ? <span className="whitespace-nowrap text-sm tabular-nums">{formatDate(a.installation.date)}</span> : muted) },
  { id: 'qual', header: 'Qualification', sortValue: (a) => a.qualificationStatus, cell: (a) => <AssetQualBadge status={a.qualificationStatus} /> },
  { id: 'cal', header: 'Calibration due', sortValue: (a) => a.calibrationDue ?? '9999', cell: (a) => (a.calibrationDue && isActive(a) ? <DateFlag date={a.calibrationDue} /> : muted) },
  { id: 'pm', header: 'Maintenance due', sortValue: (a) => a.maintenanceDue ?? '9999', cell: (a) => (a.maintenanceDue && isActive(a) ? <DateFlag date={a.maintenanceDue} /> : muted) },
  { id: 'bd', header: 'Breakdown', sortValue: (a) => a.breakdownStatus, cell: (a) => <BreakdownBadge status={a.breakdownStatus} /> },
  { id: 'status', header: 'Lifecycle status', sortValue: (a) => a.lifecycleStatus, cell: (a) => <LifecycleBadge status={a.lifecycleStatus} /> },
]

const views: Record<string, RegisterView<Asset>> = {
  inservice: { label: 'In service', match: (a) => a.lifecycleStatus === 'In service' },
  caldue: { label: 'Calibration due ≤ 30 days', match: (a) => calibrationDueSoon(a) },
  pmdue: { label: 'Maintenance due ≤ 30 days', match: (a) => maintenanceDueSoon(a) },
  breakdown: { label: 'Open breakdowns', match: openBreakdown },
  amc: { label: 'AMC expiring ≤ 60 days', match: (a) => amcExpiring(a) },
  retired: { label: 'Retired', match: (a) => a.lifecycleStatus === 'Retired' },
}

const filters: RegisterFilter<Asset>[] = [
  { id: 'cat', label: 'Categories', options: ASSET_CATEGORIES, get: (a) => a.category },
  { id: 'status', label: 'Lifecycle', options: LIFECYCLE_STATUSES, get: (a) => a.lifecycleStatus },
  { id: 'qual', label: 'Qualification', options: ASSET_QUAL_STATUSES, get: (a) => a.qualificationStatus },
]

export function AssetRegister({ initialView }: { initialView?: string }) {
  return (
    <OpsRegister
      breadcrumbs={[{ label: 'Asset management', href: '/assets' }, { label: 'Equipment register' }]}
      eyebrow="Laboratory resources"
      title="Equipment register"
      description="All laboratory equipment with qualification, calibration, maintenance, breakdown and lifecycle status."
      subnav={<AssetSubnav />}
      newHref="/assets/new"
      newLabel="Register equipment"
      rows={assets}
      columns={tableColumns}
      getRowId={(a) => a.id}
      searchText={(a) => [a.id, a.name, a.manufacturer, a.model, a.serialNumber, a.location, a.owner]}
      searchPlaceholder="Search ID, name, model, serial or location"
      filters={filters}
      views={views}
      initialView={initialView}
      defaultSort={{ id: 'id', direction: 'asc' }}
      noun="assets"
    />
  )
}
