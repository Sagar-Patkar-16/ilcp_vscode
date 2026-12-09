'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ilcp/page-header'
import { DataTable, useSortedRows, type DataTableColumn } from '@/components/ilcp/data-table'
import { ALL, FilterBar } from '@/components/ilcp/filter-bar'
import { CompletionBadge, SopRef, TrainingDue, TrainingSubnav } from '@/components/ilcp/training/training-shared'
import { formatDate } from '@/lib/format'
import {
  COMPLETION_STATUSES,
  TRAINING_DEPARTMENTS,
  TRAINING_TYPES,
  assignmentRows,
  completionStatus,
  isAssigneeOverdue,
  needsAcknowledgement,
  needsAssessment,
  type AssignmentRow,
} from '@/lib/training-data'

const views: Record<string, { label: string; match: (r: AssignmentRow) => boolean }> = {
  open: { label: 'Open', match: (r) => r.assignee.status !== 'Qualified' },
  completed: { label: 'Completed', match: (r) => r.assignee.status === 'Qualified' },
  overdue: { label: 'Overdue', match: (r) => isAssigneeOverdue(r.training, r.assignee) },
  acknowledgement: { label: 'Pending acknowledgement', match: (r) => needsAcknowledgement(r.assignee) },
  assessment: { label: 'Assessment due', match: (r) => needsAssessment(r.training, r.assignee) },
  review: { label: 'Awaiting review', match: (r) => r.assignee.status === 'Under review' },
}

const columns: DataTableColumn<AssignmentRow>[] = [
  {
    id: 'id',
    header: 'Training ID',
    sortValue: (r) => r.training.id,
    cell: (r) => (
      <Link href={`/training/${r.training.id}?employee=${r.employee.id}`} className="font-mono text-xs font-medium text-primary underline-offset-4 hover:underline">
        {r.training.id}
      </Link>
    ),
  },
  { id: 'title', header: 'Training title', sortValue: (r) => r.training.title, cell: (r) => <span className="line-clamp-2 min-w-48 text-sm">{r.training.title}</span> },
  { id: 'sop', header: 'SOP / reference', sortValue: (r) => r.training.sop.id, cell: (r) => <SopRef id={r.training.sop.id} version={r.training.sop.version} /> },
  { id: 'type', header: 'Type', sortValue: (r) => r.training.type, cell: (r) => <span className="text-sm text-muted-foreground">{r.training.type}</span> },
  {
    id: 'employee',
    header: 'Assigned employee',
    sortValue: (r) => r.employee.name,
    cell: (r) => (
      <span className="flex flex-col">
        <span className="text-sm">{r.employee.name}</span>
        <span className="font-mono text-xs text-muted-foreground">{r.employee.id}</span>
      </span>
    ),
  },
  { id: 'dept', header: 'Department', sortValue: (r) => r.employee.department, cell: (r) => <span className="text-sm">{r.employee.department}</span> },
  { id: 'assigned', header: 'Assigned', sortValue: (r) => r.training.assignedDate, cell: (r) => <span className="text-sm tabular-nums">{formatDate(r.training.assignedDate)}</span> },
  { id: 'due', header: 'Due', sortValue: (r) => r.training.dueDate, cell: (r) => <TrainingDue training={r.training} assignee={r.assignee} /> },
  { id: 'status', header: 'Completion status', sortValue: (r) => completionStatus(r.training, r.assignee), cell: (r) => <CompletionBadge status={completionStatus(r.training, r.assignee)} /> },
  { id: 'approver', header: 'Approver', sortValue: (r) => r.training.approver, cell: (r) => <span className="text-sm">{r.training.approver}</span> },
]

export function TrainingRegister({ initialView }: { initialView?: string }) {
  const all = useMemo(() => assignmentRows(), [])
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState(ALL)
  const [type, setType] = useState(ALL)
  const [dept, setDept] = useState(ALL)
  const [view, setView] = useState(initialView && views[initialView] ? views[initialView].label : ALL)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const viewDef = Object.values(views).find((v) => v.label === view)
    return all.filter(
      (r) =>
        (!q || [r.training.id, r.training.title, r.training.sop.id, r.employee.name, r.employee.id].some((s) => s.toLowerCase().includes(q))) &&
        (status === ALL || completionStatus(r.training, r.assignee) === status) &&
        (type === ALL || r.training.type === type) &&
        (dept === ALL || r.employee.department === dept) &&
        (!viewDef || viewDef.match(r)),
    )
  }, [all, query, status, type, dept, view])
  const { sorted: rows, sort, toggle } = useSortedRows(filtered, columns, { id: 'due', direction: 'asc' })

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Training management', href: '/training' }, { label: 'Training register' }]}
        eyebrow="People & competency"
        title="Training register"
        description="One row per employee assignment. Overdue assignments are flagged in red."
        actions={
          <Button render={<Link href="/training/new" />} nativeButton={false}>
            <Plus data-icon="inline-start" />
            Assign training
          </Button>
        }
      />
      <TrainingSubnav />
      <div className="flex flex-col gap-4">
        <FilterBar
          query={query}
          onQueryChange={setQuery}
          searchPlaceholder="Search ID, title, SOP or employee"
          filters={[
            { id: 'view', label: 'Views', value: view, options: Object.values(views).map((v) => v.label), onChange: setView },
            { id: 'status', label: 'Statuses', value: status, options: COMPLETION_STATUSES, onChange: setStatus },
            { id: 'type', label: 'Types', value: type, options: [...TRAINING_TYPES], onChange: setType },
            { id: 'dept', label: 'Departments', value: dept, options: [...TRAINING_DEPARTMENTS], onChange: setDept },
          ]}
          onReset={() => {
            setQuery('')
            setStatus(ALL)
            setType(ALL)
            setDept(ALL)
            setView(ALL)
          }}
          resultLabel={`${rows.length} of ${all.length} assignments`}
        />
        <DataTable caption="Training assignments" columns={columns} rows={rows} getRowId={(r) => r.key} sort={sort} onSortChange={toggle} empty="No assignments match these filters." />
      </div>
    </>
  )
}
