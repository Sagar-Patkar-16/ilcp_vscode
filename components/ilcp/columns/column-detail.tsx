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
import { StatusBadge } from '@/components/ilcp/status-badge'
import { DateFlag, Detail, EmptyNote, HistoryList, IllustrativeTag, ProposedTag, SectionCard, UsageMeter, staticNotice } from '@/components/ilcp/ops/ops-shared'
import { AssetLink, ColumnLifecycle, ColumnQualBadge, ColumnStatusBadge, PerfBadge } from '@/components/ilcp/columns/column-ui'
import { formatDate } from '@/lib/format'
import { columnAlerts, getColumn, type Column, type MaintenanceEntry, type MethodLink, type PerformanceCheck, type QualificationEntry, type UsageEntry } from '@/lib/column-data'

const TABS = ['overview', 'usage', 'methods', 'performance', 'maintenance', 'qualification', 'retirement', 'history'] as const
type Tab = (typeof TABS)[number]

export function ColumnDetail({ id, initialTab }: { id: string; initialTab?: string }) {
  const column = getColumn(id)
  if (!column) notFound()
  const [tab, setTab] = useState<Tab>((TABS as readonly string[]).includes(initialTab ?? '') ? (initialTab as Tab) : 'overview')

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Column management', href: '/columns' }, { label: 'Column register', href: '/columns/register' }, { label: column.id }]}
        eyebrow={`${column.id} · ${column.type}`}
        title={`${column.chemistry} · ${column.dimensions}, ${column.particleSize}`}
        description={`${column.manufacturer} · S/N ${column.serialNumber} · Custodian ${column.custodian}`}
        meta={
          <>
            <ColumnStatusBadge status={column.status} />
            <ColumnQualBadge status={column.qualificationStatus} />
          </>
        }
        actions={
          column.status !== 'Retired' && (
            <Button variant="outline" render={<Link href={`/columns/${column.id}/edit`} />} nativeButton={false}>
              <Pencil data-icon="inline-start" />
              Edit
            </Button>
          )
        }
      />
      <div className="flex flex-col gap-6">
        <DemoNotice>Static design preview. Recording usage, approving qualification or retiring only shows a confirmation; nothing is saved.</DemoNotice>
        <SectionCard title="Column lifecycle">
          <ColumnLifecycle column={column} />
        </SectionCard>

        <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
          <TabsList className="w-full justify-start overflow-x-auto">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="usage">Usage history</TabsTrigger>
            <TabsTrigger value="methods">Method linkage</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
            <TabsTrigger value="qualification">Qualification</TabsTrigger>
            <TabsTrigger value="retirement">Retirement</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="pt-4">
            <OverviewPanel column={column} />
          </TabsContent>
          <TabsContent value="usage" className="pt-4">
            <UsagePanel column={column} />
          </TabsContent>
          <TabsContent value="methods" className="pt-4">
            <MethodsPanel column={column} />
          </TabsContent>
          <TabsContent value="performance" className="pt-4">
            <PerformancePanel column={column} />
          </TabsContent>
          <TabsContent value="maintenance" className="pt-4">
            <MaintenancePanel column={column} />
          </TabsContent>
          <TabsContent value="qualification" className="pt-4">
            <QualificationPanel column={column} />
          </TabsContent>
          <TabsContent value="retirement" className="pt-4">
            <RetirementPanel column={column} />
          </TabsContent>
          <TabsContent value="history" className="pt-4">
            <SectionCard title="Audit history">
              <HistoryList entries={column.history} />
            </SectionCard>
          </TabsContent>
        </Tabs>
      </div>
    </>
  )
}

function OverviewPanel({ column: c }: { column: Column }) {
  const alerts = columnAlerts().filter((a) => a.column.id === c.id)
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <SectionCard title="Column details" className="lg:col-span-2">
        <dl className="grid gap-4 sm:grid-cols-3">
          <Detail label="Column ID">{c.id}</Detail>
          <Detail label="Serial number">{c.serialNumber}</Detail>
          <Detail label="Column type">{c.type}</Detail>
          <Detail label="Manufacturer">{c.manufacturer}</Detail>
          <Detail label="Chemistry">{c.chemistry}</Detail>
          <Detail label="Dimensions">
            {c.dimensions}, {c.particleSize}
          </Detail>
          <Detail label="Purchase date">{formatDate(c.purchaseDate)}</Detail>
          <Detail label="Expiry date">{c.status === 'Retired' ? formatDate(c.expiryDate) : <DateFlag date={c.expiryDate} warnWithin={60} past="Expired" soon="Expires" />}</Detail>
          <Detail label="Instrument">
            <AssetLink id={c.instrumentId} />
          </Detail>
          <Detail label="Injection count">{c.injectionCount.toLocaleString('en-US')}</Detail>
          <Detail label="Usage hours">{c.usageHours}</Detail>
          <Detail label="Current status">
            <ColumnStatusBadge status={c.status} />
          </Detail>
          <Detail label={<>Part number <ProposedTag /></>}>{c.partNumber}</Detail>
          <Detail label={<>Storage location <ProposedTag /></>}>{c.location}</Detail>
          <Detail label={<>Custodian <ProposedTag /></>}>{c.custodian}</Detail>
        </dl>
      </SectionCard>
      <div className="flex flex-col gap-6">
        <SectionCard title={<>Column life <IllustrativeTag /></>} description="Indicative only; not a validated prediction.">
          <UsageMeter value={c.injectionCount} limit={c.injectionLimit} unit="inj." label="Injections used" />
          <p className="text-xs text-muted-foreground">
            {c.status === 'Retired' ? 'Column retired.' : `Est. ${Math.max(0, c.injectionLimit - c.injectionCount).toLocaleString('en-US')} injections remaining at the current limit.`}
          </p>
        </SectionCard>
        <SectionCard title="Expiry alert panel">
          {alerts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No active alerts.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {alerts.map((a, i) => (
                <li key={i} className={`flex flex-col gap-1 rounded-lg border-l-4 bg-muted/40 p-3 ${a.tone === 'danger' ? 'border-l-destructive' : 'border-l-warning'}`}>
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

function UsagePanel({ column: c }: { column: Column }) {
  const [entry, setEntry] = useState({ reference: '', injections: '', hours: '' })
  return (
    <div className="flex flex-col gap-6">
      {c.status !== 'Retired' && (
        <SectionCard title="Usage entry" description="Record injections and run time after each analytical sequence.">
          <form
            className="grid gap-3 sm:grid-cols-[1fr_8rem_8rem_auto] sm:items-end"
            onSubmit={(e) => {
              e.preventDefault()
              if (!entry.reference || !entry.injections) {
                toast.error('Enter a reference and the injection count')
                return
              }
              toast.success(staticNotice(`Usage recorded for ${c.id}`))
              setEntry({ reference: '', injections: '', hours: '' })
            }}
          >
            <label className="flex flex-col gap-1.5 text-xs text-muted-foreground">
              Sample / sequence reference *
              <Input value={entry.reference} onChange={(e) => setEntry({ ...entry, reference: e.target.value })} placeholder="e.g. SMP-26-0142" />
            </label>
            <label className="flex flex-col gap-1.5 text-xs text-muted-foreground">
              Injections *
              <Input type="number" min={1} value={entry.injections} onChange={(e) => setEntry({ ...entry, injections: e.target.value })} />
            </label>
            <label className="flex flex-col gap-1.5 text-xs text-muted-foreground">
              Run hours
              <Input type="number" min={0} step="0.5" value={entry.hours} onChange={(e) => setEntry({ ...entry, hours: e.target.value })} />
            </label>
            <Button type="submit">Record usage</Button>
          </form>
        </SectionCard>
      )}
      <SectionCard title="Usage history" description={`${c.injectionCount.toLocaleString('en-US')} injections · ${c.usageHours} hours lifetime`}>
        <DataTable<UsageEntry>
          caption="Usage history"
          rows={c.usage}
          getRowId={(u) => `${u.date}-${u.reference}`}
          empty="No usage recorded."
          columns={[
            { id: 'date', header: 'Date', cell: (u) => <span className="text-sm tabular-nums">{formatDate(u.date)}</span> },
            { id: 'analyst', header: 'Analyst', cell: (u) => <span className="text-sm">{u.analyst}</span> },
            { id: 'method', header: 'Method', cell: (u) => <span className="font-mono text-xs">{u.method}</span> },
            { id: 'ref', header: 'Reference', cell: (u) => (u.reference.startsWith('SMP-') ? <Link href={`/samples/${u.reference}`} className="font-mono text-xs text-primary hover:underline">{u.reference}</Link> : <span className="text-xs">{u.reference}</span>) },
            { id: 'inj', header: 'Injections', cell: (u) => <span className="text-sm tabular-nums">{u.injections}</span> },
            { id: 'hrs', header: 'Hours', cell: (u) => <span className="text-sm tabular-nums">{u.hours}</span> },
            { id: 'p', header: 'Pressure (bar)', cell: (u) => <span className="text-sm tabular-nums">{u.pressure}</span> },
            { id: 'rem', header: 'Remarks', cell: (u) => <span className="text-sm text-muted-foreground">{u.remarks ?? '—'}</span> },
          ]}
        />
      </SectionCard>
    </div>
  )
}

function MethodsPanel({ column: c }: { column: Column }) {
  return (
    <SectionCard title="Method linkage" description="Analytical methods qualified to run on this column." action={c.status !== 'Retired' && <Button variant="outline" size="sm" onClick={() => toast.success(staticNotice('Method link requested'))}>Link method</Button>}>
      <DataTable<MethodLink>
        caption="Linked methods"
        rows={c.methods}
        getRowId={(m) => m.id}
        columns={[
          { id: 'id', header: 'Method ID', cell: (m) => <span className="font-mono text-xs font-medium">{m.id}</span> },
          { id: 'title', header: 'Method title', cell: (m) => <span className="text-sm">{m.title}</span> },
          { id: 'product', header: 'Product', cell: (m) => <span className="text-sm text-muted-foreground">{m.product}</span> },
          { id: 'linked', header: 'Linked on', cell: (m) => <span className="text-sm tabular-nums">{formatDate(m.linkedOn)}</span> },
          { id: 'primary', header: 'Role', cell: (m) => <StatusBadge tone={m.primary ? 'info' : 'neutral'}>{m.primary ? 'Primary' : 'Alternate'}</StatusBadge> },
        ]}
      />
    </SectionCard>
  )
}

function PerformancePanel({ column: c }: { column: Column }) {
  return (
    <SectionCard title="Performance history" description="System suitability parameters from periodic column checks. Limits: plates ≥ 10,000 · tailing ≤ 1.5 · resolution ≥ 2.0.">
      <DataTable<PerformanceCheck>
        caption="Performance checks"
        rows={c.performance}
        getRowId={(p) => p.date}
        empty="No performance checks recorded."
        columns={[
          { id: 'date', header: 'Date', cell: (p) => <span className="text-sm tabular-nums">{formatDate(p.date)}</span> },
          { id: 'plates', header: 'Theoretical plates', cell: (p) => <span className="text-sm tabular-nums">{p.plates.toLocaleString('en-US')}</span> },
          { id: 'tail', header: 'Tailing', cell: (p) => <span className={`text-sm tabular-nums ${p.tailing > 1.5 ? 'font-medium text-destructive' : ''}`}>{p.tailing}</span> },
          { id: 'rs', header: 'Resolution', cell: (p) => <span className={`text-sm tabular-nums ${p.resolution < 2 ? 'font-medium text-destructive' : ''}`}>{p.resolution}</span> },
          { id: 'p', header: 'Pressure (bar)', cell: (p) => <span className="text-sm tabular-nums">{p.pressure}</span> },
          { id: 'by', header: 'Checked by', cell: (p) => <span className="text-sm">{p.by}</span> },
          { id: 'res', header: 'Result', cell: (p) => <PerfBadge result={p.result} /> },
        ]}
      />
    </SectionCard>
  )
}

function MaintenancePanel({ column: c }: { column: Column }) {
  const expiringSoon = c.status !== 'Retired'
  return (
    <div className="flex flex-col gap-6">
      <SectionCard title="Maintenance record" action={c.status !== 'Retired' && <Button variant="outline" size="sm" onClick={() => toast.success(staticNotice('Maintenance entry added'))}>Add maintenance</Button>}>
        <DataTable<MaintenanceEntry>
          caption="Maintenance record"
          rows={c.maintenance}
          getRowId={(m) => `${m.date}-${m.type}`}
          empty="No maintenance recorded."
          columns={[
            { id: 'date', header: 'Date', cell: (m) => <span className="text-sm tabular-nums">{formatDate(m.date)}</span> },
            { id: 'type', header: 'Activity', cell: (m) => <span className="text-sm font-medium">{m.type}</span> },
            { id: 'desc', header: 'Description', cell: (m) => <span className="text-sm">{m.description}</span> },
            { id: 'out', header: 'Outcome', cell: (m) => <span className="text-sm text-muted-foreground">{m.outcome}</span> },
            { id: 'by', header: 'Performed by', cell: (m) => <span className="text-sm">{m.by}</span> },
          ]}
        />
      </SectionCard>
      {expiringSoon && (
        <SectionCard title="Maintenance / expiry review" description="Decide whether the column continues in use, needs requalification or should be retired.">
          <dl className="grid gap-4 sm:grid-cols-3">
            <Detail label="Expiry">
              <DateFlag date={c.expiryDate} warnWithin={60} past="Expired" soon="Expires" />
            </Detail>
            <Detail label="Injections">
              {c.injectionCount.toLocaleString('en-US')} / {c.injectionLimit.toLocaleString('en-US')}
            </Detail>
            <Detail label="Last performance">{c.performance.at(-1) ? <PerfBadge result={c.performance.at(-1)!.result} /> : '—'}</Detail>
          </dl>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => toast.success(staticNotice('Continue in use'))}>Continue in use</Button>
            <Button size="sm" variant="outline" onClick={() => toast.success(staticNotice('Requalification requested'))}>Request requalification</Button>
            <Button size="sm" variant="destructive" onClick={() => toast.success(staticNotice('Retirement initiated'))}>Initiate retirement</Button>
          </div>
        </SectionCard>
      )}
    </div>
  )
}

function QualificationPanel({ column: c }: { column: Column }) {
  return (
    <div className="flex flex-col gap-6">
      {c.qualificationStatus === 'Pending' && (
        <SectionCard title="Qualification awaiting approval" description="Qualification injections recorded against QP-COL-001. QA approval releases the column for routine use.">
          {c.performance.at(-1) && (
            <dl className="grid gap-4 sm:grid-cols-4">
              <Detail label="Plates">{c.performance.at(-1)!.plates.toLocaleString('en-US')}</Detail>
              <Detail label="Tailing">{c.performance.at(-1)!.tailing}</Detail>
              <Detail label="Resolution">{c.performance.at(-1)!.resolution}</Detail>
              <Detail label="Result">
                <PerfBadge result={c.performance.at(-1)!.result} />
              </Detail>
            </dl>
          )}
          <div className="flex gap-2">
            <Button size="sm" onClick={() => toast.success(staticNotice('Qualification approved'))}>Approve qualification</Button>
            <Button size="sm" variant="outline" onClick={() => toast.success(staticNotice('Qualification rejected'))}>Reject</Button>
          </div>
        </SectionCard>
      )}
      <SectionCard title="Qualification history">
        <DataTable<QualificationEntry>
          caption="Qualification history"
          rows={c.qualifications}
          getRowId={(q) => `${q.date}-${q.type}`}
          empty="No approved qualifications yet."
          columns={[
            { id: 'date', header: 'Date', cell: (q) => <span className="text-sm tabular-nums">{formatDate(q.date)}</span> },
            { id: 'type', header: 'Type', cell: (q) => <span className="text-sm">{q.type}</span> },
            { id: 'protocol', header: 'Protocol', cell: (q) => <span className="font-mono text-xs">{q.protocol}</span> },
            { id: 'res', header: 'Result', cell: (q) => <StatusBadge tone={q.result === 'Pass' ? 'success' : 'danger'}>{q.result}</StatusBadge> },
            { id: 'by', header: 'Approved by', cell: (q) => <span className="text-sm">{q.approvedBy}</span> },
          ]}
        />
      </SectionCard>
    </div>
  )
}

function RetirementPanel({ column: c }: { column: Column }) {
  if (!c.retirement) {
    return (
      <EmptyNote>
        This column is not retired. Retirement is initiated from the maintenance / expiry review and requires QA approval.
      </EmptyNote>
    )
  }
  const r = c.retirement
  return (
    <SectionCard title="Retirement summary" description="Column permanently withdrawn from use.">
      <dl className="grid gap-4 sm:grid-cols-3">
        <Detail label="Retired on">{formatDate(r.date)}</Detail>
        <Detail label="Requested by">{r.requestedBy}</Detail>
        <Detail label="Approved by">{r.approvedBy}</Detail>
        <Detail label="Final injection count">{r.finalInjections.toLocaleString('en-US')}</Detail>
        <Detail label="Lifetime usage hours">{c.usageHours}</Detail>
        <Detail label="Linked methods">{c.methods.map((m) => m.id).join(', ')}</Detail>
        <Detail label="Reason" className="sm:col-span-3">
          {r.reason}
        </Detail>
        <Detail label="Disposal" className="sm:col-span-3">
          {r.disposal}
        </Detail>
      </dl>
    </SectionCard>
  )
}
