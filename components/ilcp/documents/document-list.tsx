'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { Plus, SearchX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { DOCUMENT_STATUSES, DOCUMENT_TYPES, documentHref, formatRevision, isDocumentReviewDue, isDocumentReviewOverdue } from '@/lib/document-workflow'
import { formatDate } from '@/lib/format'
import { DEPARTMENT_OPTIONS, useCp } from '@/lib/controlled-process'
import type { ControlledDocument } from '@/lib/types'
import { DataTable, useSortedRows, type DataTableColumn } from '../data-table'
import { ControlledProcessHub } from '../controlled/cp-hub'
import { DemoNotice } from '../demo-notice'
import { ALL, FilterBar } from '../filter-bar'
import { PageHeader } from '../page-header'
import { PaginationControls, paginate } from '../pagination-controls'
import { DocumentStatusBadge } from '../status-badge'
import { useWorkspace } from '../workspace-store'

const PAGE_SIZE = 8
const REVIEW_FILTERS = ['Review overdue', 'Review due in 30 days']

const splitList = (v: string) =>
  v
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

const columns: DataTableColumn<ControlledDocument>[] = [
  {
    id: 'id',
    header: 'Document',
    sortValue: (d) => d.id,
    cell: (d) => (
      <Link href={documentHref(d.id)} className="flex flex-col gap-0.5 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span className="font-mono text-xs text-muted-foreground">{d.id}</span>
        <span className="max-w-xs truncate font-medium text-foreground hover:underline">{d.title}</span>
      </Link>
    ),
  },
  { id: 'type', header: 'Type', sortValue: (d) => d.type, className: 'hidden md:table-cell', cell: (d) => <span className="text-muted-foreground">{d.type}</span> },
  {
    id: 'status',
    header: 'Status',
    sortValue: (d) => DOCUMENT_STATUSES.indexOf(d.status),
    cell: (d) => (
      <span className="flex flex-col items-start gap-1">
        <DocumentStatusBadge status={d.status} />
        {d.effectiveRevision !== undefined && d.effectiveRevision !== d.revision && d.status !== 'Obsolete' && (
          <span className="text-[11px] text-muted-foreground">{formatRevision(d.effectiveRevision)} in force</span>
        )}
      </span>
    ),
  },
  { id: 'revision', header: 'Revision', sortValue: (d) => d.revision, cell: (d) => <span className="font-mono text-xs">{formatRevision(d.revision)}</span> },
  { id: 'owner', header: 'Owner', sortValue: (d) => d.owner, className: 'hidden lg:table-cell', cell: (d) => d.owner },
  {
    id: 'review',
    header: 'Next review',
    sortValue: (d) => d.nextReviewOn ?? '9999',
    cell: (d) => {
      if (!d.nextReviewOn || d.status === 'Obsolete') return <span className="text-muted-foreground">—</span>
      const overdue = isDocumentReviewOverdue(d)
      const due = !overdue && isDocumentReviewDue(d)
      return (
        <span className={overdue ? 'font-medium text-destructive' : due ? 'font-medium text-warning' : 'text-muted-foreground'}>
          {formatDate(d.nextReviewOn)}
          {(overdue || due) && <span className="block text-[11px]">{overdue ? 'Overdue' : 'Due soon'}</span>}
        </span>
      )
    },
  },
]

export function DocumentList() {
  const { documents } = useWorkspace()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState(ALL)
  const [type, setType] = useState(ALL)
  const [review, setReview] = useState(ALL)
  const [impactedDoc, setImpactedDoc] = useState(ALL)
  const [impactedDept, setImpactedDept] = useState(ALL)
  const [page, setPage] = useState(1)
  const cp = useCp()

  const impact = useMemo(() => {
    const map = new Map<string, { docs: Set<string>; depts: Set<string> }>()
    for (const r of cp.requests) {
      if (r.module !== 'DMS') continue
      const target = r.recordId || r.prepFields.docNumber
      if (!target) continue
      const entry = map.get(target) ?? { docs: new Set<string>(), depts: new Set<string>() }
      splitList(`${r.fields.impactedDocs ?? ''},${r.prepFields.impactedDocs ?? ''}`).forEach((v) => entry.docs.add(v))
      splitList(`${r.fields.impactedDepts ?? ''},${r.prepFields.impactedDepts ?? ''}`).forEach((v) => entry.depts.add(v))
      map.set(target, entry)
    }
    return map
  }, [cp.requests])

  const impactedDocOptions = useMemo(() => [...new Set([...impact.values()].flatMap((e) => [...e.docs]))].sort(), [impact])
  const impactedDeptOptions = useMemo(
    () => [...new Set([...DEPARTMENT_OPTIONS, ...[...impact.values()].flatMap((e) => [...e.depts])])],
    [impact],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return documents.filter((d) => {
      const imp = impact.get(d.id)
      return (
        (status === ALL || d.status === status) &&
        (type === ALL || d.type === type) &&
        (review === ALL || (review === REVIEW_FILTERS[0] ? isDocumentReviewOverdue(d) : isDocumentReviewDue(d))) &&
        (impactedDoc === ALL || Boolean(imp?.docs.has(impactedDoc))) &&
        (impactedDept === ALL || Boolean(imp?.depts.has(impactedDept))) &&
        (!q || [d.id, d.title, d.owner, d.area, d.type, ...d.linkedRecords, ...(imp?.docs ?? []), ...(imp?.depts ?? [])].some((v) => v.toLowerCase().includes(q)))
      )
    })
  }, [documents, query, status, type, review, impactedDoc, impactedDept, impact])

  const { sorted, sort, toggle } = useSortedRows(filtered, columns)
  const { pageRows, pageCount, page: safePage } = paginate(sorted, page, PAGE_SIZE)
  const withReset = (fn: (v: string) => void) => (v: string) => {
    fn(v)
    setPage(1)
  }

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Document management' }]}
        eyebrow="Document control"
        title="Document management"
        description="Controlled SOPs, policies, methods and forms with revision control, review and approval, effective dates and periodic review."
        actions={
          <Button render={<Link href="/documents/new" />} nativeButton={false}>
            <Plus data-icon="inline-start" />
            Request / create document
          </Button>
        }
      />
      <DemoNotice />
      <FilterBar
        query={query}
        onQueryChange={withReset(setQuery)}
        searchPlaceholder="Search number, title, owner, linked record"
        filters={[
          { id: 'status', label: 'Statuses', value: status, options: DOCUMENT_STATUSES, onChange: withReset(setStatus) },
          { id: 'type', label: 'Types', value: type, options: DOCUMENT_TYPES, onChange: withReset(setType) },
          { id: 'review', label: 'Any review date', value: review, options: REVIEW_FILTERS, onChange: withReset(setReview) },
          { id: 'impactedDoc', label: 'Impacted documents', value: impactedDoc, options: impactedDocOptions, onChange: withReset(setImpactedDoc) },
          { id: 'impactedDept', label: 'Impacted departments', value: impactedDept, options: impactedDeptOptions, onChange: withReset(setImpactedDept) },
        ]}
        onReset={() => {
          setQuery('')
          setStatus(ALL)
          setType(ALL)
          setReview(ALL)
          setImpactedDoc(ALL)
          setImpactedDept(ALL)
          setPage(1)
        }}
        resultLabel={`${filtered.length} of ${documents.length} documents`}
      />
      <DataTable
        caption="Controlled documents"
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
              <EmptyTitle>No matching documents</EmptyTitle>
              <EmptyDescription>Adjust the search or filters to see more documents.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        }
      />
      <PaginationControls page={safePage} pageCount={pageCount} pageSize={PAGE_SIZE} totalItems={sorted.length} onPageChange={setPage} />
      <ControlledProcessHub module="DMS" />
    </>
  )
}
