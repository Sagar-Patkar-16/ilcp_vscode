'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ilcp/page-header'
import { DataTable, useSortedRows, type DataTableColumn } from '@/components/ilcp/data-table'
import { ALL, FilterBar } from '@/components/ilcp/filter-bar'
import { AuditSubnav, FindingStatusBadge, LinkedRecordLink, SeverityBadge, TargetDate } from '@/components/ilcp/audits/audit-shared'
import { FindingDialog } from '@/components/ilcp/audits/finding-dialogs'
import { AUDIT_DEPARTMENTS, SEVERITIES, findings, isFindingOverdue, type Finding } from '@/lib/audit-data'

const views: Record<string, { label: string; match: (f: Finding) => boolean }> = {
  open: { label: 'Open', match: (f) => f.status !== 'Closed' },
  critical: { label: 'Critical & major open', match: (f) => f.status !== 'Closed' && (f.severity === 'Critical' || f.severity === 'Major') },
  capa: { label: 'Pending CAPA', match: (f) => f.status !== 'Closed' && (f.linked?.type === 'CAPA' || (!f.linked && f.severity !== 'Observation')) },
  unlinked: { label: 'Not linked to NC/CAPA', match: (f) => f.status !== 'Closed' && !f.linked },
  overdue: { label: 'Overdue', match: isFindingOverdue },
}
const viewLabels = Object.values(views).map((v) => v.label)

const columns: DataTableColumn<Finding>[] = [
  { id: 'id', header: 'Finding ID', sortValue: (f) => f.id, cell: (f) => <span className="font-mono text-xs font-medium">{f.id}</span> },
  {
    id: 'observation',
    header: 'Observation',
    sortValue: (f) => f.title,
    cell: (f) => (
      <span className="flex min-w-64 flex-col">
        <span className="font-medium">{f.title}</span>
        <span className="line-clamp-2 text-xs text-muted-foreground">{f.observation}</span>
      </span>
    ),
  },
  {
    id: 'audit',
    header: 'Audit',
    sortValue: (f) => f.auditId,
    cell: (f) => (
      <Link href={`/audits/${f.auditId}?tab=findings`} className="font-mono text-xs text-primary underline-offset-4 hover:underline">
        {f.auditId}
      </Link>
    ),
  },
  { id: 'severity', header: 'Severity', sortValue: (f) => SEVERITIES.indexOf(f.severity), cell: (f) => <SeverityBadge severity={f.severity} /> },
  { id: 'evidence', header: 'Evidence', cell: (f) => <span className="line-clamp-2 min-w-40 text-xs">{f.evidence}</span> },
  { id: 'reference', header: 'Requirement', sortValue: (f) => f.reference, cell: (f) => <span className="font-mono text-xs">{f.reference}</span> },
  { id: 'dept', header: 'Department', sortValue: (f) => f.department, cell: (f) => f.department },
  { id: 'owner', header: 'Owner', sortValue: (f) => f.owner, cell: (f) => f.owner },
  { id: 'target', header: 'Target date', sortValue: (f) => f.targetDate, cell: (f) => <TargetDate finding={f} /> },
  { id: 'linked', header: 'Linked CAPA / NC', sortValue: (f) => f.linked?.id ?? '', cell: (f) => <LinkedRecordLink linked={f.linked} /> },
  { id: 'status', header: 'Status', sortValue: (f) => f.status, cell: (f) => <FindingStatusBadge status={f.status} /> },
]

export function FindingsRegister({ initialView }: { initialView?: string }) {
  const [query, setQuery] = useState('')
  const [severity, setSeverity] = useState(ALL)
  const [status, setStatus] = useState(ALL)
  const [dept, setDept] = useState(ALL)
  const [view, setView] = useState(initialView && views[initialView] ? views[initialView].label : ALL)
  const [creating, setCreating] = useState(false)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const viewDef = Object.values(views).find((v) => v.label === view)
    return findings.filter(
      (f) =>
        (!q || `${f.id} ${f.title} ${f.observation} ${f.reference} ${f.auditId}`.toLowerCase().includes(q)) &&
        (severity === ALL || f.severity === severity) &&
        (status === ALL || f.status === status) &&
        (dept === ALL || f.department === dept) &&
        (!viewDef || viewDef.match(f)),
    )
  }, [query, severity, status, dept, view])

  const { sorted: rows, sort, toggle } = useSortedRows(filtered, columns, { id: 'severity', direction: 'asc' })

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Audit management', href: '/audits' }, { label: 'Findings' }]}
        eyebrow="Audit management"
        title="Findings register"
        description="Every audit finding with its severity, evidence, requirement, owner, target date and linked NC or CAPA."
        actions={
          <Button onClick={() => setCreating(true)}>
            <Plus data-icon="inline-start" />
            Record finding
          </Button>
        }
      />
      <AuditSubnav />
      <FilterBar
        query={query}
        onQueryChange={setQuery}
        searchPlaceholder="Search finding, requirement, audit"
        filters={[
          { id: 'view', label: 'Views', value: view, options: viewLabels, onChange: setView },
          { id: 'severity', label: 'Severities', value: severity, options: [...SEVERITIES], onChange: setSeverity },
          { id: 'status', label: 'Statuses', value: status, options: ['Open', 'CAPA in progress', 'Closed'], onChange: setStatus },
          { id: 'dept', label: 'Departments', value: dept, options: [...AUDIT_DEPARTMENTS], onChange: setDept },
        ]}
        onReset={() => {
          setQuery('')
          setSeverity(ALL)
          setStatus(ALL)
          setDept(ALL)
          setView(ALL)
        }}
        resultLabel={`${rows.length} of ${findings.length} findings`}
      />
      <DataTable
        caption="Findings register"
        columns={columns}
        rows={rows}
        getRowId={(f) => f.id}
        sort={sort}
        onSortChange={toggle}
        empty={<p className="py-10 text-center text-sm text-muted-foreground">No findings match these filters.</p>}
      />
      <FindingDialog open={creating} onOpenChange={setCreating} />
    </>
  )
}
