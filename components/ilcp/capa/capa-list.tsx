'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { Plus, SearchX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { CAPA_STAGES, isCapaOpen } from '@/lib/capa-workflow'
import { daysUntil, formatDate } from '@/lib/format'
import type { Capa } from '@/lib/types'
import { DataTable, useSortedRows, type DataTableColumn } from '../data-table'
import { DemoNotice } from '../demo-notice'
import { ALL, FilterBar } from '../filter-bar'
import { PageHeader } from '../page-header'
import { PaginationControls, paginate } from '../pagination-controls'
import { CapaStatusBadge, PriorityBadge } from '../status-badge'
import { useWorkspace } from '../workspace-store'

const PAGE_SIZE = 8
const PRIORITY_ORDER = { High: 0, Medium: 1, Low: 2 }

const columns: DataTableColumn<Capa>[] = [
  {
    id: 'id',
    header: 'Record',
    sortValue: (c) => c.id,
    cell: (c) => (
      <Link href={`/quality/capa/${c.id}`} className="flex flex-col gap-0.5 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span className="font-mono text-xs text-muted-foreground">{c.id}</span>
        <span className="max-w-xs truncate font-medium text-foreground hover:underline">{c.title}</span>
      </Link>
    ),
  },
  { id: 'priority', header: 'Priority', sortValue: (c) => PRIORITY_ORDER[c.priority], cell: (c) => <PriorityBadge priority={c.priority} /> },
  { id: 'status', header: 'Status', sortValue: (c) => CAPA_STAGES.indexOf(c.status), cell: (c) => <CapaStatusBadge status={c.status} /> },
  {
    id: 'source',
    header: 'Source',
    sortValue: (c) => c.sourceRef,
    className: 'hidden md:table-cell',
    cell: (c) =>
      c.sourceType === 'Deviation' ? (
        <Link href={`/quality/deviations/${c.sourceRef}`} className="font-mono text-xs text-primary underline-offset-2 hover:underline">
          {c.sourceRef}
        </Link>
      ) : (
        <span className="text-xs text-muted-foreground">
          {c.sourceType} · {c.sourceRef}
        </span>
      ),
  },
  {
    id: 'progress',
    header: 'Actions',
    sortValue: (c) => (c.actions.length ? c.actions.filter((a) => a.completedOn).length / c.actions.length : -1),
    className: 'hidden lg:table-cell',
    cell: (c) => (
      <span className="tabular-nums text-muted-foreground">
        {c.actions.length ? `${c.actions.filter((a) => a.completedOn).length} / ${c.actions.length} done` : 'None yet'}
      </span>
    ),
  },
  { id: 'owner', header: 'Owner', sortValue: (c) => c.owner, cell: (c) => c.owner, className: 'hidden lg:table-cell' },
  {
    id: 'due',
    header: 'Due',
    sortValue: (c) => c.dueOn,
    cell: (c) => {
      const overdue = isCapaOpen(c.status) && daysUntil(c.dueOn) < 0
      return (
        <span className={overdue ? 'font-medium text-destructive' : 'text-muted-foreground'}>
          {formatDate(c.dueOn)}
          {overdue && <span className="block text-[11px]">Overdue</span>}
        </span>
      )
    },
  },
]

export function CapaList() {
  const { capas } = useWorkspace()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState(ALL)
  const [priority, setPriority] = useState(ALL)
  const [source, setSource] = useState(ALL)
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return capas.filter(
      (c) =>
        (status === ALL || c.status === status) &&
        (priority === ALL || c.priority === priority) &&
        (source === ALL || c.sourceType === source) &&
        (!q || [c.id, c.title, c.owner, c.sourceRef].some((v) => v.toLowerCase().includes(q))),
    )
  }, [capas, query, status, priority, source])

  const { sorted, sort, toggle } = useSortedRows(filtered, columns)
  const { pageRows, pageCount, page: safePage } = paginate(sorted, page, PAGE_SIZE)
  const withReset = (fn: (v: string) => void) => (v: string) => {
    fn(v)
    setPage(1)
  }

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Quality management', href: '/quality' }, { label: 'CAPA' }]}
        eyebrow="Quality management"
        title="Corrective and preventive actions"
        description="Plan, approve, implement and verify actions that address root causes."
        actions={
          <Button render={<Link href="/quality/capa/new" />} nativeButton={false}>
            <Plus data-icon="inline-start" />
            New CAPA
          </Button>
        }
      />
      <DemoNotice />
      <FilterBar
        query={query}
        onQueryChange={withReset(setQuery)}
        searchPlaceholder="Search ID, title, owner, source"
        filters={[
          { id: 'status', label: 'Statuses', value: status, options: [...CAPA_STAGES, 'Cancelled'], onChange: withReset(setStatus) },
          { id: 'priority', label: 'Priorities', value: priority, options: ['High', 'Medium', 'Low'], onChange: withReset(setPriority) },
          { id: 'source', label: 'Sources', value: source, options: ['Deviation', 'Audit finding', 'Complaint', 'Trend review'], onChange: withReset(setSource) },
        ]}
        onReset={() => {
          setQuery('')
          setStatus(ALL)
          setPriority(ALL)
          setSource(ALL)
          setPage(1)
        }}
        resultLabel={`${filtered.length} of ${capas.length} records`}
      />
      <DataTable
        caption="CAPA records"
        columns={columns}
        rows={pageRows}
        getRowId={(c) => c.id}
        sort={sort}
        onSortChange={toggle}
        empty={
          <Empty className="py-12">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <SearchX />
              </EmptyMedia>
              <EmptyTitle>No matching CAPAs</EmptyTitle>
              <EmptyDescription>Adjust the search or filters to see more records.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        }
      />
      <PaginationControls page={safePage} pageCount={pageCount} pageSize={PAGE_SIZE} totalItems={sorted.length} onPageChange={setPage} />
    </>
  )
}
