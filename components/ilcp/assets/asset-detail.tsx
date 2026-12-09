'use client'

import { useState } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { toast } from 'sonner'
import { Archive, CalendarPlus, Pencil, TriangleAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { DataTable } from '@/components/ilcp/data-table'
import { StatusBadge } from '@/components/ilcp/status-badge'
import { DateFlag, Detail, EmptyNote, HistoryList, ProposedTag, SectionCard, UsageMeter, staticNotice } from '@/components/ilcp/ops/ops-shared'
import { AssetIdLink, AssetLifecycle, AssetQualBadge, BreakdownBadge, LifecycleBadge } from '@/components/ilcp/assets/asset-ui'
import { assetAlerts, getAsset, isActive, type Asset } from '@/lib/asset-data'
import { columns as allColumns } from '@/lib/column-data'
import { getVendor } from '@/lib/vendor-data'
import { daysUntil, formatDate } from '@/lib/format'

const TABS = ['overview', 'calibration', 'maintenance', 'breakdowns', 'amc', 'documents', 'history'] as const
type Tab = (typeof TABS)[number]

const resultTone = (r: string) => (r === 'Pass' || r === 'Completed' || r === 'Resolved' ? 'success' : r === 'Fail' || r === 'Overdue' || r === 'Open' || r === 'Under repair' ? 'danger' : r === 'Pending' || r === 'Scheduled' ? 'info' : r === 'Not required' ? 'neutral' : 'warning')

export function AssetDetail({ id, initialTab }: { id: string; initialTab?: string }) {
  const [tab, setTab] = useState<Tab>((TABS as readonly string[]).includes(initialTab ?? '') ? (initialTab as Tab) : 'overview')
  const a = getAsset(id)
  if (!a) notFound()
  const active = isActive(a)

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Asset management', href: '/assets' }, { label: 'Equipment register', href: '/assets/register' }, { label: a.id }]}
        eyebrow={`${a.id} · ${a.category}`}
        title={a.name}
        description={`${a.manufacturer} ${a.model} · S/N ${a.serialNumber} · ${a.location}`}
        meta={
          <>
            <LifecycleBadge status={a.lifecycleStatus} />
            <AssetQualBadge status={a.qualificationStatus} />
            {a.breakdownStatus !== 'None' && a.breakdownStatus !== 'Resolved' && <BreakdownBadge status={a.breakdownStatus} />}
          </>
        }
        actions={
          active ? (
            <>
              <Button variant="outline" onClick={() => staticNotice('Breakdown reported')}>
                <TriangleAlert data-icon="inline-start" />
                Report breakdown
              </Button>
              <Button variant="outline" render={<Link href={`/assets/${a.id}/edit`} />} nativeButton={false}>
                <Pencil data-icon="inline-start" />
                Edit
              </Button>
              <Button variant="outline" onClick={() => staticNotice('Retirement request submitted for QA approval')}>
                <Archive data-icon="inline-start" />
                Retire
              </Button>
            </>
          ) : undefined
        }
      />
      <div className="flex flex-col gap-6">
        <DemoNotice>Static design preview on mock equipment. Actions only show a confirmation.</DemoNotice>
        <SectionCard title="Lifecycle">
          <AssetLifecycle asset={a} />
        </SectionCard>
        <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
          <div className="overflow-x-auto">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="calibration">Calibration</TabsTrigger>
              <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
              <TabsTrigger value="breakdowns">Breakdowns</TabsTrigger>
              <TabsTrigger value="amc">AMC</TabsTrigger>
              <TabsTrigger value="documents">Documents</TabsTrigger>
              <TabsTrigger value="history">History</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="overview" className="pt-4">
            <OverviewPanel a={a} />
          </TabsContent>
          <TabsContent value="calibration" className="pt-4">
            <CalibrationPanel a={a} />
          </TabsContent>
          <TabsContent value="maintenance" className="pt-4">
            <MaintenancePanel a={a} />
          </TabsContent>
          <TabsContent value="breakdowns" className="pt-4">
            <BreakdownPanel a={a} />
          </TabsContent>
          <TabsContent value="amc" className="pt-4">
            <AmcPanel a={a} />
          </TabsContent>
          <TabsContent value="documents" className="pt-4">
            <DocumentsPanel a={a} />
          </TabsContent>
          <TabsContent value="history" className="pt-4">
            <SectionCard title="Audit history">
              <HistoryList entries={a.history} />
            </SectionCard>
          </TabsContent>
        </Tabs>
      </div>
    </>
  )
}

function OverviewPanel({ a }: { a: Asset }) {
  const alerts = assetAlerts().filter((x) => x.asset.id === a.id)
  const fitted = allColumns.filter((c) => c.instrumentId === a.id)
  const supplierVendor = a.procurement.vendorId ? getVendor(a.procurement.vendorId) : undefined
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-3">
        <SectionCard title="Equipment details" className="lg:col-span-2">
          <dl className="grid gap-4 sm:grid-cols-3">
            <Detail label="Asset ID">{a.id}</Detail>
            <Detail label="Equipment name">{a.name}</Detail>
            <Detail label="Category">{a.category}</Detail>
            <Detail label="Manufacturer">{a.manufacturer}</Detail>
            <Detail label="Model">{a.model}</Detail>
            <Detail label="Serial number">
              <span className="font-mono text-xs">{a.serialNumber}</span>
            </Detail>
            <Detail label="Location">{a.location}</Detail>
            <Detail label="Owner">{a.owner}</Detail>
            <Detail label="Lifecycle status">
              <LifecycleBadge status={a.lifecycleStatus} />
            </Detail>
            <Detail label="Qualification status">
              <AssetQualBadge status={a.qualificationStatus} />
            </Detail>
            <Detail label="Calibration due">{a.calibrationDue && isActive(a) ? <DateFlag date={a.calibrationDue} /> : '—'}</Detail>
            <Detail label="Maintenance due">{a.maintenanceDue && isActive(a) ? <DateFlag date={a.maintenanceDue} /> : '—'}</Detail>
            <Detail label="Breakdown status">
              <BreakdownBadge status={a.breakdownStatus} />
            </Detail>
            <Detail label="AMC">{a.amc ? `${a.amc.contractNo} · until ${formatDate(a.amc.end)}` : 'No AMC'}</Detail>
            <Detail label={<>Requalification due <ProposedTag /></>}>{a.requalificationDue && isActive(a) ? <DateFlag date={a.requalificationDue} /> : '—'}</Detail>
          </dl>
        </SectionCard>
        <div className="flex flex-col gap-6">
          <SectionCard title="Alerts">
            {alerts.length ? (
              <ul className="flex flex-col gap-2">
                {alerts.map((x) => (
                  <li key={x.kind} className="flex flex-col gap-1">
                    <StatusBadge tone={x.tone}>{x.kind}</StatusBadge>
                    <span className="text-sm text-muted-foreground">{x.detail}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyNote>No open alerts for this equipment.</EmptyNote>
            )}
          </SectionCard>
          <SectionCard title={<>Columns installed <ProposedTag /></>}>
            {fitted.length ? (
              <ul className="flex flex-col gap-2">
                {fitted.map((c) => (
                  <li key={c.id} className="flex flex-col">
                    <Link href={`/columns/${c.id}`} className="font-mono text-xs font-medium text-primary hover:underline">
                      {c.id}
                    </Link>
                    <span className="text-xs text-muted-foreground">
                      {c.type} · {c.chemistry}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyNote>No columns linked to this equipment.</EmptyNote>
            )}
          </SectionCard>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard title="Procurement record">
          <dl className="grid gap-4 sm:grid-cols-2">
            <Detail label="Purchase order">{a.procurement.poNumber}</Detail>
            <Detail label="Procurement date">{formatDate(a.procurement.date)}</Detail>
            <Detail label="Supplier" className="sm:col-span-2">
              {supplierVendor ? (
                <Link href={`/vendors/${supplierVendor.id}`} className="text-primary underline-offset-4 hover:underline">
                  {a.procurement.supplier}
                </Link>
              ) : (
                a.procurement.supplier
              )}
            </Detail>
            <Detail label={<>Purchase cost <ProposedTag /></>}>{a.procurement.cost}</Detail>
            <Detail label={<>Warranty until <ProposedTag /></>}>{a.procurement.warrantyUntil ? formatDate(a.procurement.warrantyUntil) : '—'}</Detail>
          </dl>
        </SectionCard>
        <SectionCard title="Installation">
          {a.installation ? (
            <dl className="grid gap-4 sm:grid-cols-2">
              <Detail label="Installation date">{formatDate(a.installation.date)}</Detail>
              <Detail label="Installed by">{a.installation.by}</Detail>
              <Detail label="Remarks" className="sm:col-span-2">
                {a.installation.remarks}
              </Detail>
            </dl>
          ) : (
            <div className="flex flex-col items-start gap-3">
              <EmptyNote>Not installed yet. Equipment is awaiting installation.</EmptyNote>
              <Button variant="outline" size="sm" onClick={() => staticNotice('Installation recorded')}>
                <CalendarPlus data-icon="inline-start" />
                Record installation
              </Button>
            </div>
          )}
        </SectionCard>
      </div>

      <SectionCard title="Qualification (DQ / IQ / OQ / PQ)" description="Equipment is released for GMP use only after every required phase passes and QA approves.">
        <DataTable
          caption={`Qualification records for ${a.id}`}
          rows={a.qualification}
          getRowId={(q) => q.phase}
          columns={[
            { id: 'phase', header: 'Phase', cell: (q) => <span className="text-sm font-medium">{q.phase}</span> },
            { id: 'protocol', header: 'Protocol', cell: (q) => <span className="font-mono text-xs">{q.protocol}</span> },
            { id: 'by', header: 'Executed by', cell: (q) => <span className="text-sm">{q.by ?? '—'}</span> },
            { id: 'date', header: 'Date', cell: (q) => <span className="text-sm tabular-nums">{q.date ? formatDate(q.date) : '—'}</span> },
            { id: 'result', header: 'Result', cell: (q) => <StatusBadge tone={resultTone(q.result)}>{q.result}</StatusBadge> },
          ]}
        />
      </SectionCard>

      {a.retirement && (
        <SectionCard title="Retirement">
          <dl className="grid gap-4 sm:grid-cols-3">
            <Detail label="Retired on">{formatDate(a.retirement.date)}</Detail>
            <Detail label="Approved by">{a.retirement.approvedBy}</Detail>
            <Detail label="Replaced by">{a.retirement.replacedBy ? <AssetIdLink id={a.retirement.replacedBy} /> : '—'}</Detail>
            <Detail label="Reason" className="sm:col-span-3">
              {a.retirement.reason}
            </Detail>
            <Detail label="Decommissioning method" className="sm:col-span-3">
              {a.retirement.method}
            </Detail>
          </dl>
        </SectionCard>
      )}
    </div>
  )
}

function CalibrationPanel({ a }: { a: Asset }) {
  return (
    <SectionCard
      title="Calibration records"
      description={a.calibrationDue && isActive(a) ? `${a.calibrationFrequency ?? 'Periodic'} · next due ${formatDate(a.calibrationDue)}` : a.calibrationFrequency}
      action={isActive(a) ? <Button size="sm" variant="outline" onClick={() => staticNotice('Calibration recorded')}>Record calibration</Button> : undefined}
    >
      {a.calibrations.length ? (
        <DataTable
          caption={`Calibration records for ${a.id}`}
          rows={a.calibrations}
          getRowId={(c) => c.id}
          columns={[
            { id: 'id', header: 'Record', cell: (c) => <span className="font-mono text-xs font-medium">{c.id}</span> },
            { id: 'date', header: 'Date', cell: (c) => <span className="text-sm tabular-nums">{formatDate(c.date)}</span> },
            { id: 'type', header: 'Type', cell: (c) => <span className="text-sm">{c.type}</span> },
            { id: 'agency', header: 'Agency', cell: (c) => <span className="text-sm">{c.agency}</span> },
            { id: 'result', header: 'Result', cell: (c) => <StatusBadge tone={resultTone(c.result)}>{c.result}</StatusBadge> },
            { id: 'cert', header: 'Certificate', cell: (c) => <span className="font-mono text-xs">{c.certificate}</span> },
            { id: 'next', header: 'Next due', cell: (c) => <span className="text-sm tabular-nums">{formatDate(c.nextDue)}</span> },
          ]}
        />
      ) : (
        <EmptyNote>No calibration recorded yet. The first calibration follows qualification.</EmptyNote>
      )}
    </SectionCard>
  )
}

function MaintenancePanel({ a }: { a: Asset }) {
  return (
    <SectionCard
      title="Maintenance records"
      description={a.maintenanceDue && isActive(a) ? `${a.maintenanceFrequency ?? 'Periodic'} preventive maintenance · next due ${formatDate(a.maintenanceDue)}` : a.maintenanceFrequency}
      action={isActive(a) ? <Button size="sm" variant="outline" onClick={() => staticNotice('Maintenance recorded')}>Record maintenance</Button> : undefined}
    >
      {a.maintenance.length ? (
        <DataTable
          caption={`Maintenance records for ${a.id}`}
          rows={a.maintenance}
          getRowId={(m) => m.id}
          columns={[
            { id: 'id', header: 'Record', cell: (m) => <span className="font-mono text-xs font-medium">{m.id}</span> },
            { id: 'date', header: 'Date', cell: (m) => <span className="text-sm tabular-nums">{formatDate(m.date)}</span> },
            { id: 'type', header: 'Type', cell: (m) => <span className="text-sm">{m.type}</span> },
            { id: 'by', header: 'Performed by', cell: (m) => <span className="text-sm">{m.by}</span> },
            { id: 'act', header: 'Activities', cell: (m) => <span className="block min-w-60 text-sm">{m.activities}</span> },
            { id: 'status', header: 'Status', cell: (m) => <StatusBadge tone={resultTone(m.status)}>{m.status}</StatusBadge> },
          ]}
        />
      ) : (
        <EmptyNote>No maintenance recorded yet.</EmptyNote>
      )}
    </SectionCard>
  )
}

function BreakdownPanel({ a }: { a: Asset }) {
  return (
    <SectionCard
      title="Breakdown records"
      action={isActive(a) ? <Button size="sm" variant="outline" onClick={() => staticNotice('Breakdown reported')}>Report breakdown</Button> : undefined}
    >
      {a.breakdowns.length ? (
        <ul className="flex flex-col gap-4">
          {a.breakdowns.map((b) => (
            <li key={b.id} className="flex flex-col gap-3 rounded-lg border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-medium">{b.id}</span>
                <StatusBadge tone={resultTone(b.status)}>{b.status}</StatusBadge>
              </div>
              <p className="text-sm">{b.description}</p>
              <dl className="grid gap-3 sm:grid-cols-3">
                <Detail label="Reported">{`${formatDate(b.reportedOn)} · ${b.reportedBy}`}</Detail>
                <Detail label="Resolved">{b.resolvedOn ? formatDate(b.resolvedOn) : 'Open'}</Detail>
                <Detail label="Downtime">{b.downtimeHours !== undefined ? `${b.downtimeHours} h` : '—'}</Detail>
                <Detail label="Impact" className="sm:col-span-2">
                  {b.impact}
                </Detail>
                <Detail label="Linked event">{b.eventRef ?? '—'}</Detail>
                <Detail label="Root cause" className="sm:col-span-3">
                  {b.rootCause ?? 'Under investigation'}
                </Detail>
              </dl>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyNote>No breakdowns recorded for this equipment.</EmptyNote>
      )}
    </SectionCard>
  )
}

function AmcPanel({ a }: { a: Asset }) {
  if (!a.amc)
    return (
      <SectionCard title="Annual maintenance contract">
        <EmptyNote>{a.procurement.warrantyUntil && daysUntil(a.procurement.warrantyUntil) >= 0 ? `Covered by warranty until ${formatDate(a.procurement.warrantyUntil)}.` : 'No AMC in place for this equipment.'}</EmptyNote>
      </SectionCard>
    )
  const amc = a.amc
  const vendor = amc.vendorId ? getVendor(amc.vendorId) : undefined
  const days = daysUntil(amc.end)
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <SectionCard title="Annual maintenance contract" className="lg:col-span-2" action={days <= 60 ? <Button size="sm" variant="outline" onClick={() => staticNotice('AMC renewal request raised')}>Request renewal</Button> : undefined}>
        <dl className="grid gap-4 sm:grid-cols-3">
          <Detail label="Contract no.">{amc.contractNo}</Detail>
          <Detail label="Provider">
            {vendor ? (
              <Link href={`/vendors/${vendor.id}`} className="text-primary underline-offset-4 hover:underline">
                {vendor.name}
              </Link>
            ) : (
              amc.provider
            )}
          </Detail>
          <Detail label="Coverage">{amc.type}</Detail>
          <Detail label="Start">{formatDate(amc.start)}</Detail>
          <Detail label="End">
            <DateFlag date={amc.end} warnWithin={60} past="Expired" soon="Ends" />
          </Detail>
          <Detail label="Value">{amc.value}</Detail>
          <Detail label="Service contact" className="sm:col-span-3">
            <a href={`mailto:${amc.contact}`} className="text-primary underline-offset-4 hover:underline">
              {amc.contact}
            </a>
          </Detail>
        </dl>
      </SectionCard>
      <SectionCard title="PM visits">
        <UsageMeter value={amc.visitsDone} limit={amc.visitsPerYear} unit="visits" label="Visits used this contract year" />
      </SectionCard>
    </div>
  )
}

function DocumentsPanel({ a }: { a: Asset }) {
  return (
    <SectionCard title="Documents" action={<Button size="sm" variant="outline" onClick={() => toast.info('Document upload is not available in this preview.')}>Attach document</Button>}>
      {a.documents.length ? (
        <DataTable
          caption={`Documents for ${a.id}`}
          rows={a.documents}
          getRowId={(d) => d.ref}
          columns={[
            { id: 'name', header: 'Document', cell: (d) => <span className="text-sm font-medium">{d.name}</span> },
            { id: 'type', header: 'Type', cell: (d) => <StatusBadge tone="neutral">{d.type}</StatusBadge> },
            { id: 'ref', header: 'Reference', cell: (d) => <span className="font-mono text-xs">{d.ref}</span> },
            { id: 'date', header: 'Date', cell: (d) => <span className="text-sm tabular-nums">{formatDate(d.date)}</span> },
          ]}
        />
      ) : (
        <EmptyNote>No documents attached.</EmptyNote>
      )}
    </SectionCard>
  )
}
