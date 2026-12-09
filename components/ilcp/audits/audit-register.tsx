'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ilcp/page-header'
import { DataTable, useSortedRows, type DataTableColumn } from '@/components/ilcp/data-table'
import { ALL, FilterBar } from '@/components/ilcp/filter-bar'
import { AuditStatusBadge, AuditSubnav, AuditTypeBadge } from '@/components/ilcp/audits/audit-shared'
import { cn } from '@/lib/utils'
import { formatDate } from '@/lib/format'
import { AUDITORS, AUDIT_DEPARTMENTS, AUDIT_STATUSES, AUDIT_TYPES, auditFindings, audits, isAuditOverdue, stageIndex, type Audit } from '@/lib/audit-data'

const views: Record<string, { label: string; match: (a: Audit) => boolean }> = {
  planned: { label: 'Planned', match: (a) => a.status === 'Planned' || a.status === 'Checklist ready' },
  'in-progress': { label: 'In progress', match: (a) => a.status === 'In progress' },
  overdue: { label: 'Overdue', match: isAuditOverdue },
  open: { label: 'Not closed', match: (a) => a.status !== 'Closed' },
  closed: { label: 'Closed', match: (a) => a.status === 'Closed' },
}
const viewLabels = Object.values(views).map((v) => v.label)

const columns: DataTableColumn<Audit>[] = [
  {
    id: 'id',
    header: 'Audit ID',
    sortValue: (a) => a.id,
    cell: (a) => (
      <Link href={`/audits/${a.id}`} className="font-mono text-xs font-medium text-primary underline-offset-4 hover:underline">
        {a.id}
      </Link>
    ),
  },
  { id: 'title', header: 'Title', sortValue: (a) => a.title, cell: (a) => <span className="line-clamp-2 min-w-48 font-medium">{a.title}</span> },
  { id: 'type', header: 'Type', sortValue: (a) => a.type, cell: (a) => <AuditTypeBadge type={a.type} /> },
  {
    id: 'dept',
    header: 'Department / site',
    sortValue: (a) => a.department,
    cell: (a) => (
      <span className="flex min-w-36 flex-col">
        {a.department}
        <span className="text-xs text-muted-foreground">{a.site}</span>
      </span>
    ),
  },
  { id: 'auditor', header: 'Lead auditor', sortValue: (a) => a.leadAuditor, cell: (a) => a.leadAuditor },
  {
    id: 'planned',
    header: 'Planned date',
    sortValue: (a) => a.plannedStart,
    cell: (a) => (
      <span className={cn('flex flex-col', isAuditOverdue(a) && 'font-medium text-destructive')}>
        {formatDate(a.plannedStart)}
        {isAuditOverdue(a) && <span className="text-xs font-normal">Overdue</span>}
      </span>
    ),
  },
  { id: 'status', header: 'Status', sortValue: (a) => stageIndex(a.status), cell: (a) => <AuditStatusBadge status={a.status} /> },
  {
    id: 'findings',
    header: 'Findings',
    sortValue: (a) => auditFindings(a.id).length,
    cell: (a) => {
      const list = auditFindings(a.id)
      const open = list.filter((f) => f.status !== 'Closed').length
      return (
        <span className="tabular-nums">
          {list.length}
          {open > 0 && <span className="text-xs text-muted-foreground"> · {open} open</span>}
        </span>
      )
    },
  },
  { id: 'closure', header: 'Closure date', sortValue: (a) => a.closureDate ?? '', cell: (a) => (a.closureDate ? formatDate(a.closureDate) : <span className="text-muted-foreground">—</span>) },
]

export function AuditRegister({ initialView }: { initialView?: string }) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState(ALL)
  const [type, setType] = useState(ALL)
  const [dept, setDept] = useState(ALL)
  const [auditor, setAuditor] = useState(ALL)
  const [view, setView] = useState(initialView && views[initialView] ? views[initialView].label : ALL)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const viewDef = Object.values(views).find((v) => v.label === view)
    return audits.filter(
      (a) =>
        (!q || `${a.id} ${a.title} ${a.scope} ${a.auditee}`.toLowerCase().includes(q)) &&
        (status === ALL || a.status === status) &&
        (type === ALL || a.type === type) &&
        (dept === ALL || a.department === dept) &&
        (auditor === ALL || a.team.includes(auditor)) &&
        (!viewDef || viewDef.match(a)),
    )
  }, [query, status, type, dept, auditor, view])

  const { sorted: rows, sort, toggle } = useSortedRows(filtered, columns, { id: 'planned', direction: 'desc' })

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Audit management', href: '/audits' }, { label: 'Register' }]}
        eyebrow="Audit management"
        title="Audit register"
        description="All internal, external, regulatory, supplier and customer audits with their findings and closure status."
        actions={
          <Button render={<Link href="/audits/new" />} nativeButton={false}>
            <Plus data-icon="inline-start" />
            Create audit
          </Button>
        }
      />
      <AuditSubnav />
      <FilterBar
        query={query}
        onQueryChange={setQuery}
        searchPlaceholder="Search audit ID, title, scope"
        filters={[
          { id: 'view', label: 'Views', value: view, options: viewLabels, onChange: setView },
          { id: 'status', label: 'Statuses', value: status, options: [...AUDIT_STATUSES], onChange: setStatus },
          { id: 'type', label: 'Types', value: type, options: [...AUDIT_TYPES], onChange: setType },
          { id: 'dept', label: 'Departments', value: dept, options: [...AUDIT_DEPARTMENTS], onChange: setDept },
          { id: 'auditor', label: 'Auditors', value: auditor, options: [...AUDITORS], onChange: setAuditor },
        ]}
        onReset={() => {
          setQuery('')
          setStatus(ALL)
          setType(ALL)
          setDept(ALL)
          setAuditor(ALL)
          setView(ALL)
        }}
        resultLabel={`${rows.length} of ${audits.length} audits`}
      />
      <DataTable
        caption="Audit register"
        columns={columns}
        rows={rows}
        getRowId={(a) => a.id}
        sort={sort}
        onSortChange={toggle}
        empty={<p className="py-10 text-center text-sm text-muted-foreground">No audits match these filters.</p>}
      />
      <p className="mt-3 text-xs text-muted-foreground">Supplier and Customer audits are product-suite categories (dashed badge); Internal, External and Regulatory come from the reference documents.</p>
    </>
  )
}
