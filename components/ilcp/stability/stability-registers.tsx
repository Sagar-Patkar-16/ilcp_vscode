'use client'

import { OpsRegister, type RegisterView } from '@/components/ilcp/ops/ops-register'
import type { DataTableColumn } from '@/components/ilcp/data-table'
import { DateFlag } from '@/components/ilcp/ops/ops-shared'
import { PullStatusBadge, SampleStatusBadge, StabilitySubnav, StudyLink, StudyStatusBadge } from '@/components/ilcp/stability/stability-ui'
import { PULL_STATUSES, SAMPLE_STATUSES, STUDY_STATUSES, STUDY_TYPES, allSamples, allTimePoints, getStudy, studies, timePointsFor, type StabilitySample, type StabilityStudy, type TimePoint } from '@/lib/stability-data'
import { formatDate } from '@/lib/format'

const crumbs = (label: string) => [{ label: 'Stability', href: '/stability' }, { label }]

const productCell = (studyId: string) => {
  const s = getStudy(studyId)
  return (
    <span className="flex min-w-44 flex-col">
      <span className="text-sm font-medium">{s?.product}</span>
      <span className="text-xs text-muted-foreground">{`Batch ${s?.batch} · ${s?.condition}`}</span>
    </span>
  )
}

const protocolCols: DataTableColumn<StabilityStudy>[] = [
  { id: 'id', header: 'Protocol ID', sortValue: (s) => s.id, cell: (s) => <StudyLink id={s.id} /> },
  { id: 'product', header: 'Product / batch', sortValue: (s) => s.product, cell: (s) => productCell(s.id) },
  { id: 'type', header: 'Study type', sortValue: (s) => s.studyType, cell: (s) => <span className="whitespace-nowrap text-sm">{s.studyType}</span> },
  { id: 'tps', header: 'Time points', cell: (s) => <span className="block min-w-36 text-xs text-muted-foreground">{s.timePoints.map((t) => t.label).join(' · ')}</span> },
  {
    id: 'next',
    header: 'Next pull',
    sortValue: (s) => timePointsFor(s).find((t) => !t.pulled)?.scheduled ?? '9999',
    cell: (s) => {
      const next = timePointsFor(s).find((t) => !t.pulled)
      if (!next || s.status === 'Completed') return <span className="text-sm text-muted-foreground">—</span>
      return (
        <span className="flex flex-col gap-1">
          <span className="whitespace-nowrap text-sm tabular-nums">{`${next.label} · ${formatDate(next.scheduled)}`}</span>
          {s.status !== 'Draft' && <DateFlag date={next.scheduled} warnWithin={14} />}
        </span>
      )
    },
  },
  { id: 'owner', header: 'Owner', sortValue: (s) => s.owner, cell: (s) => <span className="whitespace-nowrap text-sm">{s.owner}</span> },
  { id: 'status', header: 'Study status', sortValue: (s) => STUDY_STATUSES.indexOf(s.status), cell: (s) => <StudyStatusBadge status={s.status} /> },
]

export function ProtocolRegister({ initialView }: { initialView?: string }) {
  const views: Record<string, RegisterView<StabilityStudy>> = {
    active: { label: 'Active', match: (s) => s.status === 'Ongoing' || s.status === 'On hold' },
    draft: { label: 'Draft', match: (s) => s.status === 'Draft' },
    completed: { label: 'Completed', match: (s) => s.status === 'Completed' },
  }
  return (
    <OpsRegister
      breadcrumbs={crumbs('Protocol register')}
      eyebrow="Stability"
      title="Protocol register"
      description="All stability protocols with storage condition, study type, time points and status."
      subnav={<StabilitySubnav />}
      newHref="/stability/new"
      newLabel="Create protocol"
      rows={studies}
      columns={protocolCols}
      getRowId={(s) => s.id}
      searchText={(s) => [s.id, s.product, s.batch, s.condition, s.owner]}
      searchPlaceholder="Search protocol, product, batch or condition"
      filters={[
        { id: 'type', label: 'Study types', options: STUDY_TYPES, get: (s) => s.studyType },
        { id: 'status', label: 'Statuses', options: STUDY_STATUSES, get: (s) => s.status },
      ]}
      views={views}
      initialView={initialView}
      defaultSort={{ id: 'next', direction: 'asc' }}
      noun="protocols"
    />
  )
}

const scheduleCols: DataTableColumn<TimePoint>[] = [
  { id: 'study', header: 'Protocol', sortValue: (t) => t.studyId, cell: (t) => <StudyLink id={t.studyId} /> },
  { id: 'product', header: 'Product / condition', cell: (t) => productCell(t.studyId) },
  { id: 'tp', header: 'Time point', sortValue: (t) => t.months, cell: (t) => <span className="font-mono text-xs">{t.label}</span> },
  {
    id: 'scheduled',
    header: 'Scheduled pull',
    sortValue: (t) => t.scheduled,
    cell: (t) => (
      <span className="flex flex-col gap-1">
        <span className="whitespace-nowrap text-sm tabular-nums">{formatDate(t.scheduled)}</span>
        {(t.status === 'Due' || t.status === 'Overdue') && <DateFlag date={t.scheduled} warnWithin={14} />}
      </span>
    ),
  },
  { id: 'pulled', header: 'Actual pull', sortValue: (t) => t.pulled ?? '', cell: (t) => <span className="whitespace-nowrap text-sm tabular-nums">{t.pulled ? formatDate(t.pulled) : '—'}</span> },
  { id: 'status', header: 'Pull / result status', sortValue: (t) => PULL_STATUSES.indexOf(t.status), cell: (t) => <PullStatusBadge status={t.status} /> },
]

export function ScheduleRegister({ initialView }: { initialView?: string }) {
  const views: Record<string, RegisterView<TimePoint>> = {
    overdue: { label: 'Overdue', match: (t) => t.status === 'Overdue' },
    due: { label: 'Due in 14 days', match: (t) => t.status === 'Due' },
    testing: { label: 'In testing', match: (t) => t.status === 'In testing' },
    flagged: { label: 'Flagged', match: (t) => t.status === 'Flagged' },
  }
  return (
    <OpsRegister
      breadcrumbs={crumbs('Pull schedule')}
      eyebrow="Stability"
      title="Pull schedule"
      description="Every scheduled time point across all studies, with pull and result status."
      subnav={<StabilitySubnav />}
      newHref="/stability/new"
      newLabel="Create protocol"
      rows={allTimePoints()}
      columns={scheduleCols}
      getRowId={(t) => `${t.studyId}-${t.label}`}
      searchText={(t) => [t.studyId, t.label, getStudy(t.studyId)?.product ?? '']}
      searchPlaceholder="Search protocol, product or time point"
      filters={[{ id: 'status', label: 'Statuses', options: PULL_STATUSES, get: (t) => t.status }]}
      views={views}
      initialView={initialView}
      defaultSort={{ id: 'scheduled', direction: 'asc' }}
      noun="time points"
    />
  )
}

const sampleCols: DataTableColumn<StabilitySample>[] = [
  { id: 'id', header: 'Sample ID', sortValue: (s) => s.id, cell: (s) => <span className="whitespace-nowrap font-mono text-xs">{s.id}</span> },
  { id: 'study', header: 'Protocol', sortValue: (s) => s.studyId, cell: (s) => <StudyLink id={s.studyId} /> },
  { id: 'product', header: 'Product / condition', cell: (s) => productCell(s.studyId) },
  { id: 'tp', header: 'Time point', cell: (s) => <span className="font-mono text-xs">{s.timePoint}</span> },
  { id: 'location', header: 'Location', sortValue: (s) => s.location, cell: (s) => <span className="whitespace-nowrap text-sm">{s.location}</span> },
  { id: 'qty', header: 'Units', cell: (s) => <span className="text-sm tabular-nums">{s.quantity}</span> },
  { id: 'status', header: 'Sample status', sortValue: (s) => SAMPLE_STATUSES.indexOf(s.status), cell: (s) => <SampleStatusBadge status={s.status} /> },
]

export function SampleRegister({ initialView }: { initialView?: string }) {
  const views: Record<string, RegisterView<StabilitySample>> = {
    chamber: { label: 'In chamber', match: (s) => s.status === 'In chamber' },
    testing: { label: 'In testing', match: (s) => s.status === 'In testing' },
  }
  return (
    <OpsRegister
      breadcrumbs={crumbs('Sample tracking')}
      eyebrow="Stability"
      title="Sample tracking"
      description="Linked stability samples by protocol, time point and storage location."
      subnav={<StabilitySubnav />}
      newHref="/stability/new"
      newLabel="Create protocol"
      rows={allSamples()}
      columns={sampleCols}
      getRowId={(s) => s.id}
      searchText={(s) => [s.id, s.studyId, s.location]}
      searchPlaceholder="Search sample, protocol or location"
      filters={[{ id: 'status', label: 'Statuses', options: SAMPLE_STATUSES, get: (s) => s.status }]}
      views={views}
      initialView={initialView}
      defaultSort={{ id: 'id', direction: 'asc' }}
      noun="samples"
    />
  )
}
