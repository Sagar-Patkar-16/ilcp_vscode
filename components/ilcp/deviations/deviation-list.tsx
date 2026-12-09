'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { Plus, SearchX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { AREAS } from '@/lib/demo-data'
import { DEVIATION_STAGES } from '@/lib/deviation-workflow'
import { daysUntil, formatDate } from '@/lib/format'
import type { Deviation } from '@/lib/types'
import { DataTable, useSortedRows, type DataTableColumn } from '../data-table'
import { DemoNotice } from '../demo-notice'
import { ALL, FilterBar } from '../filter-bar'
import { PageHeader } from '../page-header'
import { PaginationControls, paginate } from '../pagination-controls'
import { DeviationStatusBadge, SeverityBadge } from '../status-badge'
import { useWorkspace } from '../workspace-store'

const PAGE_SIZE = 8
const SEVERITY_ORDER = { Critical: 0, Major: 1, Minor: 2 }

const columns: DataTableColumn<Deviation>[] = [
  {
    id: 'id',
    header: 'Record',
    sortValue: (d) => d.id,
    cell: (d) => (
      <Link href={`/quality/deviations/${d.id}`} className="flex flex-col gap-0.5 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span className="font-mono text-xs text-muted-foreground">{d.id}</span>
        <span className="max-w-xs truncate font-medium text-foreground hover:underline">{d.title}</span>
      </Link>
    ),
  },
  { id: 'severity', header: 'Severity', sortValue: (d) => (d.severity ? SEVERITY_ORDER[d.severity] : 99), cell: (d) => <SeverityBadge severity={d.severity} /> },
  { id: 'status', header: 'Status', sortValue: (d) => DEVIATION_STAGES.indexOf(d.status), cell: (d) => <DeviationStatusBadge status={d.status} /> },
  { id: 'area', header: 'Area', sortValue: (d) => d.area, cell: (d) => <span className="text-muted-foreground">{d.area}</span>, className: 'hidden md:table-cell' },
  { id: 'owner', header: 'Owner', sortValue: (d) => d.owner, cell: (d) => d.owner, className: 'hidden lg:table-cell' },
  {
    id: 'due',
    header: 'Due',
    sortValue: (d) => d.dueOn,
    cell: (d) => {
      const open = d.status !== 'Closed' && d.status !== 'Cancelled'
      const overdue = open && daysUntil(d.dueOn) < 0
      return (
        <span className={overdue ? 'font-medium text-destructive' : 'text-muted-foreground'}>
          {formatDate(d.dueOn)}
          {overdue && <span className="block text-[11px]">Overdue</span>}
        </span>
      )
    },
  },
]

export function DeviationList({ initialSeverity }: { initialSeverity?: string }) {
  const { deviations } = useWorkspace()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState(ALL)
  const [severity, setSeverity] = useState(initialSeverity && ['Critical', 'Major', 'Minor'].includes(initialSeverity) ? initialSeverity : ALL)
  const [area, setArea] = useState(ALL)
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return deviations.filter(
      (d) =>
        (status === ALL || d.status === status) &&
        (severity === ALL || d.severity === severity) &&
        (area === ALL || d.area === area) &&
        (!q || [d.id, d.title, d.owner, d.product, d.batch].some((v) => v?.toLowerCase().includes(q))),
    )
  }, [deviations, query, status, severity, area])

  const { sorted, sort, toggle } = useSortedRows(filtered, columns)
  const { pageRows, pageCount, page: safePage } = paginate(sorted, page, PAGE_SIZE)
  const withReset = (fn: (v: string) => void) => (v: string) => {
    fn(v)
    setPage(1)
  }

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Quality management', href: '/quality' }, { label: 'Deviations' }]}
        eyebrow="Quality management"
        title="Deviations"
        description="Report, investigate, review and close departures from approved procedures."
        actions={
          <Button render={<Link href="/quality/deviations/new" />} nativeButton={false}>
            <Plus data-icon="inline-start" />
            Report deviation
          </Button>
        }
      />
      <DemoNotice />
      <FilterBar
        query={query}
        onQueryChange={withReset(setQuery)}
        searchPlaceholder="Search ID, title, owner, batch"
        filters={[
          { id: 'status', label: 'Statuses', value: status, options: [...DEVIATION_STAGES, 'Cancelled'], onChange: withReset(setStatus) },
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
        resultLabel={`${filtered.length} of ${deviations.length} records`}
      />
      <DataTable
        caption="Deviation records"
        columns={columns}
        rows={pageRows}
        getRowId={(d) => d.id}
        sort={sort}
        onSortChange={toggle}
        empty={
          <Empty className="py-12">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <SearchX />
              </EmptyMedia>
              <EmptyTitle>No matching deviations</EmptyTitle>
              <EmptyDescription>Adjust the search or filters to see more records.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        }
      />
      <PaginationControls page={safePage} pageCount={pageCount} pageSize={PAGE_SIZE} totalItems={sorted.length} onPageChange={setPage} />
    </>
  )
}
