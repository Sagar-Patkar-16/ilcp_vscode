'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { Plus, SearchX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { AREAS } from '@/lib/demo-data'
import { formatDate } from '@/lib/format'
import { highestRiskLevel, isReviewOverdue, RISK_STAGES, riskLevelRank, unmitigatedHighRisks } from '@/lib/risk-workflow'
import type { RiskAssessment } from '@/lib/types'
import { DataTable, useSortedRows, type DataTableColumn } from '../data-table'
import { ControlledProcessHub } from '../controlled/cp-hub'
import { DemoNotice } from '../demo-notice'
import { ALL, FilterBar } from '../filter-bar'
import { PageHeader } from '../page-header'
import { PaginationControls, paginate } from '../pagination-controls'
import { RiskLevelBadge, RiskStatusBadge } from '../status-badge'
import { useWorkspace } from '../workspace-store'

const PAGE_SIZE = 8
const ALL_STATUSES = [...RISK_STAGES, 'Retired', 'Cancelled']

const columns: DataTableColumn<RiskAssessment>[] = [
  {
    id: 'id',
    header: 'Assessment',
    sortValue: (r) => r.id,
    cell: (r) => (
      <Link href={`/quality/risk-management/${r.id}`} className="flex flex-col gap-0.5 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span className="font-mono text-xs text-muted-foreground">
          {r.id} · Rev {r.revision}
        </span>
        <span className="max-w-xs truncate font-medium text-foreground hover:underline">{r.title}</span>
      </Link>
    ),
  },
  { id: 'status', header: 'Status', sortValue: (r) => ALL_STATUSES.indexOf(r.status), cell: (r) => <RiskStatusBadge status={r.status} /> },
  {
    id: 'level',
    header: 'Highest risk',
    sortValue: (r) => riskLevelRank(highestRiskLevel(r)),
    cell: (r) => {
      const open = unmitigatedHighRisks(r).length
      return (
        <span className="flex flex-col items-start gap-1">
          <RiskLevelBadge level={highestRiskLevel(r)} />
          {open > 0 && <span className="text-[11px] text-destructive">{open} unmitigated</span>}
        </span>
      )
    },
  },
  {
    id: 'modes',
    header: 'Failure modes',
    sortValue: (r) => r.failureModes.length,
    className: 'hidden md:table-cell',
    cell: (r) => <span className="tabular-nums text-muted-foreground">{r.failureModes.length}</span>,
  },
  { id: 'area', header: 'Area', sortValue: (r) => r.area, cell: (r) => <span className="text-muted-foreground">{r.area}</span>, className: 'hidden lg:table-cell' },
  { id: 'owner', header: 'Owner', sortValue: (r) => r.owner, cell: (r) => r.owner, className: 'hidden lg:table-cell' },
  {
    id: 'review',
    header: 'Next review',
    sortValue: (r) => r.nextReviewOn ?? '9999',
    cell: (r) => {
      if (!r.nextReviewOn) return <span className="text-muted-foreground">—</span>
      const overdue = isReviewOverdue(r)
      return (
        <span className={overdue ? 'font-medium text-destructive' : 'text-muted-foreground'}>
          {formatDate(r.nextReviewOn)}
          {overdue && <span className="block text-[11px]">Review overdue</span>}
        </span>
      )
    },
  },
]

export function RiskList() {
  const { risks } = useWorkspace()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState(ALL)
  const [level, setLevel] = useState(ALL)
  const [area, setArea] = useState(ALL)
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return risks.filter(
      (r) =>
        (status === ALL || r.status === status) &&
        (level === ALL || (highestRiskLevel(r) ?? 'Not scored') === level) &&
        (area === ALL || r.area === area) &&
        (!q || [r.id, r.title, r.owner, r.area, ...r.linkedRecords].some((v) => v.toLowerCase().includes(q))),
    )
  }, [risks, query, status, level, area])

  const { sorted, sort, toggle } = useSortedRows(filtered, columns)
  const { pageRows, pageCount, page: safePage } = paginate(sorted, page, PAGE_SIZE)
  const withReset = (fn: (v: string) => void) => (v: string) => {
    fn(v)
    setPage(1)
  }

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Quality management', href: '/quality' }, { label: 'Risk management' }]}
        eyebrow="Quality management"
        title="Risk management"
        description="FMEA-based quality risk assessments aligned with ICH Q9, with residual risk acceptance and periodic review."
        actions={
          <Button render={<Link href="/quality/risk-management/new" />} nativeButton={false}>
            <Plus data-icon="inline-start" />
            New risk assessment
          </Button>
        }
      />
      <DemoNotice />
      <FilterBar
        query={query}
        onQueryChange={withReset(setQuery)}
        searchPlaceholder="Search ID, title, owner, linked record"
        filters={[
          { id: 'status', label: 'Statuses', value: status, options: ALL_STATUSES, onChange: withReset(setStatus) },
          { id: 'level', label: 'Risk levels', value: level, options: ['High', 'Medium', 'Low', 'Not scored'], onChange: withReset(setLevel) },
          { id: 'area', label: 'Areas', value: area, options: AREAS, onChange: withReset(setArea) },
        ]}
        onReset={() => {
          setQuery('')
          setStatus(ALL)
          setLevel(ALL)
          setArea(ALL)
          setPage(1)
        }}
        resultLabel={`${filtered.length} of ${risks.length} records`}
      />
      <DataTable
        caption="Risk assessments"
        columns={columns}
        rows={pageRows}
        getRowId={(r) => r.id}
        sort={sort}
        onSortChange={toggle}
        empty={
          <Empty className="py-12">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <SearchX />
              </EmptyMedia>
              <EmptyTitle>No matching risk assessments</EmptyTitle>
              <EmptyDescription>Adjust the search or filters to see more records.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        }
      />
      <PaginationControls page={safePage} pageCount={pageCount} pageSize={PAGE_SIZE} totalItems={sorted.length} onPageChange={setPage} />
      <ControlledProcessHub module="Risk" />
    </>
  )
}
