'use client'

import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { DataTable } from '@/components/ilcp/data-table'
import { StatusBadge } from '@/components/ilcp/status-badge'
import { DateFlag, SectionCard, UsageMeter } from '@/components/ilcp/ops/ops-shared'
import { AssetIdLink, AssetSubnav, LifecycleBadge } from '@/components/ilcp/assets/asset-ui'
import { allBreakdowns, allCalibrations, allMaintenance, assets, isActive, type Asset } from '@/lib/asset-data'
import { daysUntil, formatDate } from '@/lib/format'

function Shell({ crumb, title, description, notice, children }: { crumb: string; title: string; description: string; notice: string; children: React.ReactNode }) {
  return (
    <>
      <PageHeader breadcrumbs={[{ label: 'Asset management', href: '/assets' }, { label: crumb }]} eyebrow="Laboratory resources" title={title} description={description} />
      <AssetSubnav />
      <div className="flex flex-col gap-6">
        <DemoNotice>{notice}</DemoNotice>
        {children}
      </div>
    </>
  )
}

const EquipCell = ({ a }: { a: Asset }) => (
  <span className="flex min-w-44 flex-col">
    <AssetIdLink id={a.id} />
    <span className="text-xs text-muted-foreground">{a.name}</span>
  </span>
)

const dateCell = (d: string) => <span className="whitespace-nowrap text-sm tabular-nums">{formatDate(d)}</span>
const text = (s: string) => <span className="text-sm">{s}</span>

export function AssetSchedule() {
  const due = assets.filter(isActive).filter((a) => a.calibrationDue || a.maintenanceDue)
  const calDue = [...due].filter((a) => a.calibrationDue).sort((x, y) => (x.calibrationDue ?? '').localeCompare(y.calibrationDue ?? ''))
  const pmDue = [...due].filter((a) => a.maintenanceDue).sort((x, y) => (x.maintenanceDue ?? '').localeCompare(y.maintenanceDue ?? ''))
  return (
    <Shell crumb="Calibration & maintenance" title="Calibration & maintenance" description="Upcoming calibration and preventive maintenance, with recent records across all equipment." notice="Static design preview. Scheduling and record entry only show a confirmation.">
      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard title="Calibration schedule" description="Sorted by due date">
          <DataTable<Asset>
            caption="Calibration schedule"
            rows={calDue}
            getRowId={(a) => a.id}
            columns={[
              { id: 'asset', header: 'Equipment', cell: (a) => <EquipCell a={a} /> },
              { id: 'freq', header: 'Frequency', cell: (a) => text(a.calibrationFrequency ?? '—') },
              { id: 'due', header: 'Due', cell: (a) => <DateFlag date={a.calibrationDue} /> },
            ]}
          />
        </SectionCard>
        <SectionCard title="Preventive maintenance schedule" description="Sorted by due date">
          <DataTable<Asset>
            caption="Preventive maintenance schedule"
            rows={pmDue}
            getRowId={(a) => a.id}
            columns={[
              { id: 'asset', header: 'Equipment', cell: (a) => <EquipCell a={a} /> },
              { id: 'freq', header: 'Frequency', cell: (a) => text(a.maintenanceFrequency ?? '—') },
              { id: 'due', header: 'Due', cell: (a) => <DateFlag date={a.maintenanceDue} /> },
            ]}
          />
        </SectionCard>
      </div>
      <SectionCard title="Calibration records">
        <DataTable
          caption="Calibration records"
          rows={allCalibrations()}
          getRowId={(c) => c.id}
          columns={[
            { id: 'id', header: 'Record', cell: (c) => <span className="font-mono text-xs font-medium">{c.id}</span> },
            { id: 'asset', header: 'Equipment', cell: (c) => <EquipCell a={c.asset} /> },
            { id: 'date', header: 'Date', cell: (c) => dateCell(c.date) },
            { id: 'type', header: 'Type / agency', cell: (c) => <span className="flex min-w-40 flex-col text-sm"><span>{c.type}</span><span className="text-xs text-muted-foreground">{c.agency}</span></span> },
            { id: 'result', header: 'Result', cell: (c) => <StatusBadge tone={c.result === 'Fail' ? 'danger' : c.result === 'Pass' ? 'success' : 'warning'}>{c.result}</StatusBadge> },
            { id: 'cert', header: 'Certificate', cell: (c) => <span className="font-mono text-xs">{c.certificate}</span> },
          ]}
        />
      </SectionCard>
      <SectionCard title="Maintenance records">
        <DataTable
          caption="Maintenance records"
          rows={allMaintenance()}
          getRowId={(m) => m.id}
          columns={[
            { id: 'id', header: 'Record', cell: (m) => <span className="font-mono text-xs font-medium">{m.id}</span> },
            { id: 'asset', header: 'Equipment', cell: (m) => <EquipCell a={m.asset} /> },
            { id: 'date', header: 'Date', cell: (m) => dateCell(m.date) },
            { id: 'type', header: 'Type', cell: (m) => text(m.type) },
            { id: 'act', header: 'Activities', cell: (m) => <span className="block min-w-60 text-sm">{m.activities}</span> },
            { id: 'status', header: 'Status', cell: (m) => <StatusBadge tone={m.status === 'Completed' ? 'success' : m.status === 'Overdue' ? 'danger' : 'info'}>{m.status}</StatusBadge> },
          ]}
        />
      </SectionCard>
    </Shell>
  )
}

export function AssetBreakdowns() {
  const rows = allBreakdowns()
  return (
    <Shell crumb="Breakdowns" title="Breakdown records" description="Equipment breakdowns with impact, root cause, downtime and linked quality events." notice="Static design preview. Reporting a breakdown only shows a confirmation.">
      <SectionCard title="All breakdowns" description={`${rows.filter((b) => b.status !== 'Resolved').length} open · ${rows.length} total`}>
        <DataTable
          caption="Breakdown records"
          rows={rows}
          getRowId={(b) => b.id}
          columns={[
            { id: 'id', header: 'Breakdown', cell: (b) => <span className="font-mono text-xs font-medium">{b.id}</span> },
            { id: 'asset', header: 'Equipment', cell: (b) => <EquipCell a={b.asset} /> },
            { id: 'reported', header: 'Reported', cell: (b) => <span className="flex flex-col text-sm"><span className="tabular-nums">{formatDate(b.reportedOn)}</span><span className="text-xs text-muted-foreground">{b.reportedBy}</span></span> },
            { id: 'desc', header: 'Description', cell: (b) => <span className="block min-w-64 text-sm">{b.description}</span> },
            { id: 'cause', header: 'Root cause', cell: (b) => <span className="block min-w-40 text-sm">{b.rootCause ?? 'Under investigation'}</span> },
            { id: 'down', header: 'Downtime', cell: (b) => <span className="text-sm tabular-nums">{b.downtimeHours !== undefined ? `${b.downtimeHours} h` : '—'}</span> },
            { id: 'event', header: 'Event ref.', cell: (b) => <span className="font-mono text-xs">{b.eventRef ?? '—'}</span> },
            { id: 'status', header: 'Status', cell: (b) => <StatusBadge tone={b.status === 'Resolved' ? 'success' : 'danger'}>{b.status}</StatusBadge> },
          ]}
        />
      </SectionCard>
    </Shell>
  )
}

export function AssetAmc() {
  const rows = assets.filter((a) => a.amc && isActive(a)).sort((x, y) => (x.amc?.end ?? '').localeCompare(y.amc?.end ?? ''))
  const uncovered = assets.filter((a) => !a.amc && isActive(a))
  return (
    <Shell crumb="AMC tracking" title="AMC tracking" description="Annual maintenance contracts, renewal dates and PM visit usage." notice="Static design preview. Renewals only show a confirmation.">
      <SectionCard title="Active contracts" description="Sorted by contract end date">
        <DataTable<Asset>
          caption="Annual maintenance contracts"
          rows={rows}
          getRowId={(a) => a.id}
          columns={[
            { id: 'asset', header: 'Equipment', cell: (a) => <EquipCell a={a} /> },
            { id: 'contract', header: 'Contract', cell: (a) => <span className="flex min-w-40 flex-col text-sm"><span className="font-mono text-xs">{a.amc?.contractNo}</span><span className="text-xs text-muted-foreground">{a.amc?.provider}</span></span> },
            { id: 'type', header: 'Coverage', cell: (a) => text(a.amc?.type ?? '') },
            { id: 'period', header: 'Period', cell: (a) => <span className="whitespace-nowrap text-sm tabular-nums">{a.amc && `${formatDate(a.amc.start)} – ${formatDate(a.amc.end)}`}</span> },
            { id: 'visits', header: 'PM visits', cell: (a) => (a.amc ? <span className="block min-w-32"><UsageMeter value={a.amc.visitsDone} limit={a.amc.visitsPerYear} unit="visits" label="PM visits used" /></span> : null) },
            { id: 'value', header: 'Value', cell: (a) => text(a.amc?.value ?? '') },
            { id: 'renewal', header: 'Renewal', cell: (a) => (a.amc ? daysUntil(a.amc.end) <= 60 ? <StatusBadge tone="warning">Renew in {daysUntil(a.amc.end)} days</StatusBadge> : <StatusBadge tone="success">Active</StatusBadge> : null) },
          ]}
        />
      </SectionCard>
      <SectionCard title="Equipment without AMC" description="Covered by warranty or serviced on call">
        <DataTable<Asset>
          caption="Equipment without AMC"
          rows={uncovered}
          getRowId={(a) => a.id}
          columns={[
            { id: 'asset', header: 'Equipment', cell: (a) => <EquipCell a={a} /> },
            { id: 'warranty', header: 'Warranty until', cell: (a) => (a.procurement.warrantyUntil ? <DateFlag date={a.procurement.warrantyUntil} warnWithin={60} past="Expired" soon="Ends" /> : text('—')) },
            { id: 'status', header: 'Lifecycle', cell: (a) => <LifecycleBadge status={a.lifecycleStatus} /> },
          ]}
        />
      </SectionCard>
    </Shell>
  )
}
