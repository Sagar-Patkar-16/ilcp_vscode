'use client'

import Link from 'next/link'
import { OpsRegister, type RegisterView } from '@/components/ilcp/ops/ops-register'
import type { DataTableColumn } from '@/components/ilcp/data-table'
import { EmSubnav, GradeChip, LevelBadge, RecordLink, RecordStatusBadge, ThresholdBar } from '@/components/ilcp/em/em-ui'
import { GRADES, LEVELS, RECORD_STATUSES, SAMPLE_TYPES, getPoint, levelFor, points, recordLevel, records, type EmRecord, type MonitoringPoint } from '@/lib/em-data'
import { formatDate } from '@/lib/format'

const crumbs = (label: string) => [{ label: 'Environmental monitoring', href: '/environmental-monitoring' }, { label }]
const fmt = (n: number | null) => (n === null ? '—' : n.toLocaleString('en-GB'))

const pointCell = (id: string) => {
  const p = getPoint(id)
  return (
    <span className="flex min-w-48 flex-col">
      <span className="text-sm font-medium">{p?.location}</span>
      <span className="text-xs text-muted-foreground">{`${id} · ${p?.room} · ${p?.sampleType}`}</span>
    </span>
  )
}

const recordCols: DataTableColumn<EmRecord>[] = [
  { id: 'id', header: 'Record', sortValue: (r) => r.id, cell: (r) => <RecordLink id={r.id} /> },
  { id: 'point', header: 'Location / point', sortValue: (r) => r.pointId, cell: (r) => pointCell(r.pointId) },
  { id: 'grade', header: 'Grade', sortValue: (r) => getPoint(r.pointId)?.grade ?? '', cell: (r) => <GradeChip grade={getPoint(r.pointId)!.grade} /> },
  { id: 'ref', header: 'Sample ref', cell: (r) => <span className="whitespace-nowrap font-mono text-xs">{r.sampleRef}</span> },
  { id: 'date', header: 'Monitoring date', sortValue: (r) => r.date, cell: (r) => <span className="whitespace-nowrap text-sm tabular-nums">{formatDate(r.date)}</span> },
  {
    id: 'result',
    header: 'Result vs limits',
    sortValue: (r) => r.result ?? -1,
    cell: (r) => {
      const p = getPoint(r.pointId)!
      return (
        <span className="flex flex-col gap-1">
          <span className="whitespace-nowrap text-sm tabular-nums">{`${fmt(r.result)} ${r.result === null ? '' : p.unit}`}</span>
          <ThresholdBar point={p} result={r.result} compact />
        </span>
      )
    },
  },
  { id: 'level', header: 'Level', sortValue: (r) => LEVELS.indexOf(recordLevel(r)), cell: (r) => <LevelBadge level={recordLevel(r)} /> },
  { id: 'action', header: 'Related action', cell: (r) => <span className="whitespace-nowrap font-mono text-xs">{r.relatedAction ?? '—'}</span> },
  { id: 'status', header: 'Status', sortValue: (r) => RECORD_STATUSES.indexOf(r.status), cell: (r) => <RecordStatusBadge status={r.status} /> },
]

export function RecordRegister({ initialView }: { initialView?: string }) {
  const views: Record<string, RegisterView<EmRecord>> = {
    flagged: { label: 'Flagged', match: (r) => recordLevel(r) === 'Alert' || recordLevel(r) === 'Action' },
    alert: { label: 'Alert level', match: (r) => recordLevel(r) === 'Alert' },
    action: { label: 'Action level', match: (r) => recordLevel(r) === 'Action' },
    incubating: { label: 'Incubating', match: (r) => r.status === 'Incubating' },
    closed: { label: 'Closed', match: (r) => r.status === 'Closed' },
  }
  return (
    <OpsRegister
      breadcrumbs={crumbs('Monitoring register')}
      eyebrow="Environmental monitoring"
      title="Monitoring register"
      description="Every monitoring sample with result, alert/action status and related action."
      subnav={<EmSubnav />}
      newHref="/environmental-monitoring/new"
      newLabel="Create record"
      rows={records}
      columns={recordCols}
      getRowId={(r) => r.id}
      searchText={(r) => [r.id, r.sampleRef, r.pointId, getPoint(r.pointId)?.location ?? '', r.relatedAction ?? '']}
      searchPlaceholder="Search record, sample ref, point or location"
      filters={[
        { id: 'grade', label: 'Grades', options: GRADES, get: (r) => getPoint(r.pointId)?.grade ?? 'A' },
        { id: 'level', label: 'Levels', options: LEVELS, get: (r) => recordLevel(r) },
        { id: 'status', label: 'Statuses', options: RECORD_STATUSES, get: (r) => r.status },
      ]}
      views={views}
      initialView={initialView}
      defaultSort={{ id: 'date', direction: 'desc' }}
      noun="records"
    />
  )
}

const pointCols: DataTableColumn<MonitoringPoint>[] = [
  { id: 'id', header: 'Point', sortValue: (p) => p.id, cell: (p) => <span className="whitespace-nowrap font-mono text-xs font-medium">{p.id}</span> },
  {
    id: 'location',
    header: 'Location',
    sortValue: (p) => p.location,
    cell: (p) => (
      <span className="flex min-w-44 flex-col">
        <span className="text-sm font-medium">{p.location}</span>
        <span className="text-xs text-muted-foreground">{`Room ${p.room} · ${p.frequency}`}</span>
      </span>
    ),
  },
  { id: 'grade', header: 'Grade', sortValue: (p) => p.grade, cell: (p) => <GradeChip grade={p.grade} /> },
  { id: 'type', header: 'Sample type', sortValue: (p) => p.sampleType, cell: (p) => <span className="whitespace-nowrap text-sm">{p.sampleType}</span> },
  { id: 'limits', header: 'Alert / action', cell: (p) => <span className="whitespace-nowrap text-sm tabular-nums">{`${fmt(p.alertLevel)} / ${fmt(p.actionLevel)} ${p.unit}`}</span> },
  {
    id: 'latest',
    header: 'Latest result',
    cell: (p) => {
      const latest = p.trend.at(-1) ?? null
      return (
        <span className="flex items-center gap-3">
          <ThresholdBar point={p} result={latest} compact />
          <LevelBadge level={levelFor(latest, p)} />
        </span>
      )
    },
  },
  {
    id: 'trend',
    header: 'Trend',
    cell: (p) => (
      <Link href={`/environmental-monitoring/trends?point=${p.id}`} className="whitespace-nowrap text-sm text-primary underline-offset-4 hover:underline">
        View trend
      </Link>
    ),
  },
]

export function PointRegister() {
  return (
    <OpsRegister
      breadcrumbs={crumbs('Monitoring points')}
      eyebrow="Environmental monitoring"
      title="Monitoring points"
      description="Monitoring locations with grade, sample type, alert and action levels and the latest result."
      subnav={<EmSubnav />}
      newHref="/environmental-monitoring/new"
      newLabel="Create record"
      rows={points}
      columns={pointCols}
      getRowId={(p) => p.id}
      searchText={(p) => [p.id, p.location, p.room]}
      searchPlaceholder="Search point, location or room"
      filters={[
        { id: 'grade', label: 'Grades', options: GRADES, get: (p) => p.grade },
        { id: 'type', label: 'Sample types', options: SAMPLE_TYPES, get: (p) => p.sampleType },
      ]}
      defaultSort={{ id: 'id', direction: 'asc' }}
      noun="points"
    />
  )
}
