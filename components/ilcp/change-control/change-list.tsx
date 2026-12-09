'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { Plus, SearchX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { CC_STATUSES, CC_TONES, flowFor, isCcTerminal, useChangeFlowState, type CcStatus } from '@/lib/change-flow'
import { pendingAssessments } from '@/lib/change-workflow'
import { CHANGE_CATEGORIES } from '@/lib/demo-change-data'
import { daysUntil, formatDate } from '@/lib/format'
import type { ChangeRequest } from '@/lib/types'
import { DataTable, useSortedRows, type DataTableColumn } from '../data-table'
import { DemoNotice } from '../demo-notice'
import { ALL, FilterBar } from '../filter-bar'
import { PageHeader } from '../page-header'
import { PaginationControls, paginate } from '../pagination-controls'
import { SeverityBadge, StatusBadge } from '../status-badge'
import { useWorkspace } from '../workspace-store'

const PAGE_SIZE = 8
const CLASS_ORDER = { Critical: 0, Major: 1, Minor: 2 }
const ALL_STATUSES: string[] = [...CC_STATUSES]

const makeColumns = (statusOf: (c: ChangeRequest) => CcStatus): DataTableColumn<ChangeRequest>[] => [
  {
    id: 'id',
    header: 'Record',
    sortValue: (c) => c.id,
    cell: (c) => (
      <Link href={`/quality/change-control/${c.id}`} className="flex flex-col gap-0.5 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span className="font-mono text-xs text-muted-foreground">{c.id}</span>
        <span className="max-w-xs truncate font-medium text-foreground hover:underline">{c.title}</span>
      </Link>
    ),
  },
  { id: 'classification', header: 'Class', sortValue: (c) => CLASS_ORDER[c.classification], cell: (c) => <SeverityBadge severity={c.classification} /> },
  { id: 'status', header: 'Status', sortValue: (c) => ALL_STATUSES.indexOf(statusOf(c)), cell: (c) => <StatusBadge tone={CC_TONES[statusOf(c)]}>{statusOf(c)}</StatusBadge> },
  { id: 'category', header: 'Category', sortValue: (c) => c.category, cell: (c) => <span className="text-muted-foreground">{c.category}</span>, className: 'hidden md:table-cell' },
  {
    id: 'impact',
    header: 'Assessments',
    sortValue: (c) => c.impacts.length - pendingAssessments(c).length,
    className: 'hidden lg:table-cell',
    cell: (c) => (
      <span className="tabular-nums text-muted-foreground">
        {c.impacts.length - pendingAssessments(c).length} / {c.impacts.length}
        {c.regulatoryImpact && <span className="block text-[11px] text-foreground">Regulatory filing</span>}
      </span>
    ),
  },
  { id: 'owner', header: 'Owner', sortValue: (c) => c.owner, cell: (c) => c.owner, className: 'hidden lg:table-cell' },
  {
    id: 'target',
    header: 'Target',
    sortValue: (c) => c.targetDate,
    cell: (c) => {
      const overdue = !isCcTerminal(statusOf(c)) && daysUntil(c.targetDate) < 0
      return (
        <span className={overdue ? 'font-medium text-destructive' : 'text-muted-foreground'}>
          {formatDate(c.targetDate)}
          {overdue && <span className="block text-[11px]">Overdue</span>}
        </span>
      )
    },
  },
]

export function ChangeList() {
  const { changes } = useWorkspace()
  const flowState = useChangeFlowState()
  const columns = useMemo(() => makeColumns((c) => flowFor(flowState, c).status), [flowState])
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState(ALL)
  const [classification, setClassification] = useState(ALL)
  const [category, setCategory] = useState(ALL)
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return changes.filter(
      (c) =>
        (status === ALL || flowFor(flowState, c).status === status) &&
        (classification === ALL || c.classification === classification) &&
        (category === ALL || c.category === category) &&
        (!q || [c.id, c.title, c.owner, c.area].some((v) => v.toLowerCase().includes(q))),
    )
  }, [changes, flowState, query, status, classification, category])

  const { sorted, sort, toggle } = useSortedRows(filtered, columns)
  const { pageRows, pageCount, page: safePage } = paginate(sorted, page, PAGE_SIZE)
  const withReset = (fn: (v: string) => void) => (v: string) => {
    fn(v)
    setPage(1)
  }

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Quality management', href: '/quality' }, { label: 'Change control' }]}
        eyebrow="Quality management"
        title="Change control"
        description="Assess, approve and implement changes to GxP processes, systems and materials."
        actions={
          <Button render={<Link href="/quality/change-control/new" />} nativeButton={false}>
            <Plus data-icon="inline-start" />
            New change request
          </Button>
        }
      />
      <DemoNotice />
      <FilterBar
        query={query}
        onQueryChange={withReset(setQuery)}
        searchPlaceholder="Search ID, title, owner, area"
        filters={[
          { id: 'status', label: 'Statuses', value: status, options: ALL_STATUSES, onChange: withReset(setStatus) },
          { id: 'classification', label: 'Classes', value: classification, options: ['Critical', 'Major', 'Minor'], onChange: withReset(setClassification) },
          { id: 'category', label: 'Categories', value: category, options: CHANGE_CATEGORIES, onChange: withReset(setCategory) },
        ]}
        onReset={() => {
          setQuery('')
          setStatus(ALL)
          setClassification(ALL)
          setCategory(ALL)
          setPage(1)
        }}
        resultLabel={`${filtered.length} of ${changes.length} records`}
      />
      <DataTable
        caption="Change requests"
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
              <EmptyTitle>No matching change requests</EmptyTitle>
              <EmptyDescription>Adjust the search or filters to see more records.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        }
      />
      <PaginationControls page={safePage} pageCount={pageCount} pageSize={PAGE_SIZE} totalItems={sorted.length} onPageChange={setPage} />
    </>
  )
}
