// 'use client'

// import { useMemo, useState } from 'react'
// import Link from 'next/link'
// import { PageHeader } from '@/components/ilcp/page-header'
// import { DataTable, useSortedRows, type DataTableColumn } from '@/components/ilcp/data-table'
// import { ALL, FilterBar } from '@/components/ilcp/filter-bar'
// import { CompetencyBadge, SopRef, TrainingSubnav } from '@/components/ilcp/training/training-shared'
// import { formatDate } from '@/lib/format'
// import { TRAINING_DEPARTMENTS, historyRows, isQualificationExpired, type AssignmentRow } from '@/lib/training-data'

// const columns: DataTableColumn<AssignmentRow>[] = [
//   {
//     id: 'employee',
//     header: 'Employee',
//     sortValue: (r) => r.employee.name,
//     cell: (r) => (
//       <span className="flex flex-col">
//         <span className="text-sm">{r.employee.name}</span>
//         <span className="text-xs text-muted-foreground">{r.employee.department}</span>
//       </span>
//     ),
//   },
//   {
//     id: 'training',
//     header: 'Training',
//     sortValue: (r) => r.training.title,
//     cell: (r) => (
//       <Link href={`/training/${r.training.id}?employee=${r.employee.id}&tab=review`} className="flex min-w-48 flex-col hover:underline">
//         <span className="text-sm">{r.training.title}</span>
//         <span className="font-mono text-xs text-muted-foreground">{r.training.id}</span>
//       </Link>
//     ),
//   },
//   { id: 'sop', header: 'SOP version', sortValue: (r) => `${r.training.sop.id}${r.training.sop.version}`, cell: (r) => <SopRef id={r.training.sop.id} version={r.training.sop.version} /> },
//   { id: 'assigned', header: 'Assigned', sortValue: (r) => r.training.assignedDate, cell: (r) => <span className="text-sm tabular-nums">{formatDate(r.training.assignedDate)}</span> },
//   { id: 'completed', header: 'Completed', sortValue: (r) => r.assignee.completedAt ?? '', cell: (r) => <span className="text-sm tabular-nums">{r.assignee.completedAt ? formatDate(r.assignee.completedAt) : '—'}</span> },
//   { id: 'score', header: 'Score', sortValue: (r) => r.assignee.attempts.at(-1)?.score ?? -1, cell: (r) => <span className="text-sm tabular-nums">{r.assignee.attempts.at(-1) ? `${r.assignee.attempts.at(-1)!.score}%` : 'N/A'}</span> },
//   { id: 'qual', header: 'Qualification', sortValue: (r) => (isQualificationExpired(r.assignee) ? 'Expired' : 'Qualified'), cell: (r) => <CompetencyBadge status={isQualificationExpired(r.assignee) ? 'Expired' : 'Qualified'} /> },
//   { id: 'reviewer', header: 'Reviewer', sortValue: (r) => r.assignee.review?.reviewer ?? '', cell: (r) => <span className="text-sm">{r.assignee.review?.reviewer ?? '—'}</span> },
// ]

// export function TrainingHistory() {
//   const all = useMemo(() => historyRows(), [])
//   const [query, setQuery] = useState('')
//   const [dept, setDept] = useState(ALL)
//   const filtered = useMemo(() => {
//     const q = query.trim().toLowerCase()
//     return all.filter((r) => (!q || [r.employee.name, r.training.title, r.training.id, r.training.sop.id].some((s) => s.toLowerCase().includes(q))) && (dept === ALL || r.employee.department === dept))
//   }, [all, query, dept])
//   const { sorted: rows, sort, toggle } = useSortedRows(filtered, columns, { id: 'completed', direction: 'desc' })

//   return (
//     <>
//       <PageHeader breadcrumbs={[{ label: 'Training management', href: '/training' }, { label: 'History' }]} eyebrow="People & competency" title="Training history" description="Completed training records with SOP version, score, qualification and reviewer." />
//       <TrainingSubnav />
//       <div className="flex flex-col gap-4">
//         <FilterBar
//           query={query}
//           onQueryChange={setQuery}
//           searchPlaceholder="Search employee, training or SOP"
//           filters={[{ id: 'dept', label: 'Departments', value: dept, options: [...TRAINING_DEPARTMENTS], onChange: setDept }]}
//           onReset={() => {
//             setQuery('')
//             setDept(ALL)
//           }}
//           resultLabel={`${rows.length} of ${all.length} records`}
//         />
//         <DataTable caption="Training history" columns={columns} rows={rows} getRowId={(r) => r.key} sort={sort} onSortChange={toggle} empty="No records match these filters." />
//       </div>
//     </>
//   )
// }



'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { PageHeader } from '@/components/ilcp/page-header'
import { DataTable, useSortedRows, type DataTableColumn } from '@/components/ilcp/data-table'
import { ALL, FilterBar } from '@/components/ilcp/filter-bar'
import { CompetencyBadge, SopRef, TrainingSubnav } from '@/components/ilcp/training/training-shared'
import { formatDate } from '@/lib/format'
import { TRAINING_DEPARTMENTS, historyRows, isQualificationExpired, type AssignmentRow } from '@/lib/training-data'

const columns: DataTableColumn<AssignmentRow>[] = [
  {
    id: 'employee',
    header: 'Employee',
    sortValue: (r) => r.employee.name,
    cell: (r) => (
      <span className="flex flex-col">
        <span className="text-sm">{r.employee.name}</span>
        <span className="text-xs text-muted-foreground">{r.employee.subGroup} · {r.employee.department}</span>
      </span>
    ),
  },
  {
    id: 'training',
    header: 'Course / Session',
    sortValue: (r) => r.training.title,
    cell: (r) => (
      <Link href={`/training/${r.training.id}?employee=${r.employee.id}&tab=review`} className="flex min-w-48 flex-col hover:underline">
        <span className="text-sm">{r.training.title}</span>
        <span className="font-mono text-xs text-muted-foreground">{r.training.sessionCode} ({r.training.sessionMode})</span>
      </Link>
    ),
  },
  { id: 'sop', header: 'Linked Doc', sortValue: (r) => `${r.training.sop.id}${r.training.sop.version}`, cell: (r) => <SopRef id={r.training.sop.id} version={r.training.sop.version} /> },
  {
    id: 'certificate',
    header: 'Certificate No.',
    sortValue: (r) => r.assignee.certificateNo ?? '',
    cell: (r) => <span className="font-mono text-xs font-medium text-primary">{r.assignee.certificateNo ?? `CERT-${r.training.id}-${r.employee.id}`}</span>,
  },
  { id: 'completed', header: 'Issued on', sortValue: (r) => r.assignee.completedAt ?? '', cell: (r) => <span className="text-sm tabular-nums">{r.assignee.completedAt ? formatDate(r.assignee.completedAt) : '—'}</span> },
  { id: 'score', header: 'Answer Paper', sortValue: (r) => r.assignee.attempts.at(-1)?.score ?? -1, cell: (r) => <span className="text-sm tabular-nums">{r.assignee.attempts.at(-1) ? `${r.assignee.attempts.at(-1)!.score}% (PASS)` : 'N/A'}</span> },
  { id: 'qual', header: 'Status', sortValue: (r) => (isQualificationExpired(r.assignee) ? 'Expired' : 'Qualified'), cell: (r) => <CompetencyBadge status={isQualificationExpired(r.assignee) ? 'Expired' : 'Qualified'} /> },
  { id: 'reviewer', header: 'Evaluator', sortValue: (r) => r.assignee.review?.reviewer ?? '', cell: (r) => <span className="text-sm">{r.assignee.review?.reviewer ?? '—'}</span> },
]

export function TrainingHistory() {
  const all = useMemo(() => historyRows(), [])
  const [query, setQuery] = useState('')
  const [dept, setDept] = useState(ALL)
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return all.filter(
      (r) =>
        (!q ||
          [r.employee.name, r.training.title, r.training.sessionCode, r.training.sop.id, r.assignee.certificateNo ?? ''].some((s) =>
            s.toLowerCase().includes(q),
          )) &&
        (dept === ALL || r.employee.department === dept),
    )
  }, [all, query, dept])
  const { sorted: rows, sort, toggle } = useSortedRows(filtered, columns, { id: 'completed', direction: 'desc' })

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Training management', href: '/training' }, { label: 'Certificates & history' }]}
        eyebrow="Course Manager On-Line Flow"
        title="Certificates & training history"
        description="Issued Certificates from PASS evaluations with linked Document version, Answer Paper score, and Evaluator sign-off."
      />
      <TrainingSubnav />
      <div className="flex flex-col gap-4">
        <FilterBar
          query={query}
          onQueryChange={setQuery}
          searchPlaceholder="Search employee, certificate no., session or SOP"
          filters={[{ id: 'dept', label: 'Departments', value: dept, options: [...TRAINING_DEPARTMENTS], onChange: setDept }]}
          onReset={() => {
            setQuery('')
            setDept(ALL)
          }}
          resultLabel={`${rows.length} of ${all.length} certificates`}
        />
        <DataTable caption="Issued certificates and training history" columns={columns} rows={rows} getRowId={(r) => r.key} sort={sort} onSortChange={toggle} empty="No records match these filters." />
      </div>
    </>
  )
}