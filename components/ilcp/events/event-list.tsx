'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { Plus, SearchX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { AREAS } from '@/lib/demo-data'
import { EVENT_KINDS, EVENT_STATUSES, eventHref, isEventOpen } from '@/lib/event-workflow'
import { daysUntil, formatDate } from '@/lib/format'
import type { EventKind, QualityEvent } from '@/lib/types'
import { DataTable, useSortedRows, type DataTableColumn } from '../data-table'
import { ControlledProcessHub } from '../controlled/cp-hub'
import { DemoNotice } from '../demo-notice'
import { ALL, FilterBar } from '../filter-bar'
import { PageHeader } from '../page-header'
import { PaginationControls, paginate } from '../pagination-controls'
import { EventStatusBadge, SeverityBadge, StatusBadge } from '../status-badge'
import { useWorkspace } from '../workspace-store'

const PAGE_SIZE = 8
const SEVERITY_ORDER = ['Minor', 'Major', 'Critical']

function kindColumn(kind: EventKind): DataTableColumn<QualityEvent> {
  if (kind === 'Complaint') {
    return {
      id: 'customer',
      header: 'Customer',
      sortValue: (e) => e.customer ?? '',
      className: 'hidden md:table-cell',
      cell: (e) => (
        <span className="flex flex-col items-start gap-1">
          <span className="max-w-48 truncate text-muted-foreground">{e.customer}</span>
          {e.reportable && <StatusBadge tone="danger">Reportable</StatusBadge>}
        </span>
      ),
    }
  }
  if (kind === 'Non-conformance') {
    return {
      id: 'material',
      header: 'Material',
      sortValue: (e) => e.material ?? '',
      className: 'hidden md:table-cell',
      cell: (e) => (
        <span className="flex flex-col gap-0.5">
          <span className="max-w-48 truncate text-muted-foreground">{e.material}</span>
          <span className="text-[11px] text-muted-foreground">{e.disposition ?? 'Disposition pending'}</span>
        </span>
      ),
    }
  }
  return { id: 'area', header: 'Area', sortValue: (e) => e.area, className: 'hidden md:table-cell', cell: (e) => <span className="text-muted-foreground">{e.area}</span> }
}

function buildColumns(kind: EventKind): DataTableColumn<QualityEvent>[] {
  return [
    {
      id: 'id',
      header: 'Record',
      sortValue: (e) => e.id,
      cell: (e) => (
        <Link href={eventHref(e)} className="flex flex-col gap-0.5 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <span className="font-mono text-xs text-muted-foreground">{e.id}</span>
          <span className="max-w-xs truncate font-medium text-foreground hover:underline">{e.title}</span>
        </Link>
      ),
    },
    { id: 'status', header: 'Status', sortValue: (e) => EVENT_STATUSES.indexOf(e.status), cell: (e) => <EventStatusBadge status={e.status} /> },
    { id: 'severity', header: 'Severity', sortValue: (e) => SEVERITY_ORDER.indexOf(e.severity), cell: (e) => <SeverityBadge severity={e.severity} /> },
    kindColumn(kind),
    { id: 'owner', header: 'Owner', sortValue: (e) => e.owner, cell: (e) => e.owner, className: 'hidden lg:table-cell' },
    {
      id: 'due',
      header: 'Due',
      sortValue: (e) => e.dueOn,
      cell: (e) => {
        const overdue = isEventOpen(e.status) && daysUntil(e.dueOn) < 0
        return (
          <span className={overdue ? 'font-medium text-destructive' : 'text-muted-foreground'}>
            {formatDate(e.dueOn)}
            {overdue && <span className="block text-[11px]">Overdue</span>}
          </span>
        )
      },
    },
  ]
}

export function EventList({ kind }: { kind: EventKind }) {
  const config = EVENT_KINDS[kind]
  const { events } = useWorkspace()
  const records = useMemo(() => events.filter((e) => e.kind === kind), [events, kind])
  const columns = useMemo(() => buildColumns(kind), [kind])
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState(ALL)
  const [severity, setSeverity] = useState(ALL)
  const [area, setArea] = useState(ALL)
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return records.filter(
      (e) =>
        (status === ALL || e.status === status) &&
        (severity === ALL || e.severity === severity) &&
        (area === ALL || e.area === area) &&
        (!q ||
          [e.id, e.title, e.owner, e.area, e.product, e.batch, e.customer, e.material, e.supplier, ...e.linkedRecords].some((v) => v?.toLowerCase().includes(q))),
    )
  }, [records, query, status, severity, area])

  const { sorted, sort, toggle } = useSortedRows(filtered, columns)
  const { pageRows, pageCount, page: safePage } = paginate(sorted, page, PAGE_SIZE)
  const withReset = (fn: (v: string) => void) => (v: string) => {
    fn(v)
    setPage(1)
  }

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Quality management', href: '/quality' }, { label: config.label }]}
        eyebrow="Quality management"
        title={config.label}
        description={config.description}
        actions={
          <Button render={<Link href={`${config.href}/new`} />} nativeButton={false}>
            <Plus data-icon="inline-start" />
            {config.newLabel}
          </Button>
        }
      />
      <DemoNotice />
      <FilterBar
        query={query}
        onQueryChange={withReset(setQuery)}
        searchPlaceholder={kind === 'Complaint' ? 'Search ID, title, customer, batch' : kind === 'Non-conformance' ? 'Search ID, title, material, supplier' : 'Search ID, title, owner, area'}
        filters={[
          { id: 'status', label: 'Statuses', value: status, options: EVENT_STATUSES, onChange: withReset(setStatus) },
          { id: 'severity', label: 'Severities', value: severity, options: ['Critical', 'Major', 'Minor'], onChange: withReset(setSeverity) },
          { id: 'area', label: 'Areas', value: area, options: AREAS, onChange: withReset(setArea) },
        ]}
        onReset={() => {
          setQuery('')
          setStatus(ALL)
          setSeverity(ALL)
          setArea(ALL)
          setPage(1)
        }}
        resultLabel={`${filtered.length} of ${records.length} records`}
      />
      <DataTable
        caption={config.label}
        columns={columns}
        rows={pageRows}
        getRowId={(e) => e.id}
        sort={sort}
        onSortChange={toggle}
        empty={
          <Empty className="py-12">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <SearchX />
              </EmptyMedia>
              <EmptyTitle>No matching records</EmptyTitle>
              <EmptyDescription>Adjust the search or filters to see more records.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        }
      />
      <PaginationControls page={safePage} pageCount={pageCount} pageSize={PAGE_SIZE} totalItems={sorted.length} onPageChange={setPage} />
      {(kind === 'Complaint' || kind === 'Incident') && <ControlledProcessHub module={kind} />}
    </>
  )
}
