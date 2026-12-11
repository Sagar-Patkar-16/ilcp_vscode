// 'use client'

// import Link from 'next/link'
// import { useMemo, useState } from 'react'
// import { Plus } from 'lucide-react'
// import { Button } from '@/components/ui/button'
// import { PageHeader } from '@/components/ilcp/page-header'
// import { DataTable, useSortedRows, type DataTableColumn } from '@/components/ilcp/data-table'
// import { ALL, FilterBar } from '@/components/ilcp/filter-bar'
// import { SopStatusBadge, SopSubnav } from '@/components/ilcp/sop/sop-shared'
// import { formatDate } from '@/lib/format'
// import { SOP_CATEGORIES, SOP_DEPARTMENTS, SOP_LIFECYCLE, isPendingApproval, reviewTiming, sops, type Sop } from '@/lib/sop-data'

// const views: Record<string, { label: string; match: (s: Sop) => boolean }> = {
//   effective: { label: 'Effective', match: (s) => s.status === 'Issued' },
//   drafts: { label: 'Drafts', match: (s) => s.status === 'Draft' },
//   'pending-review': { label: 'Pending review', match: (s) => s.status === 'Under Review' && !isPendingApproval(s) },
//   'pending-approval': { label: 'Pending approval', match: isPendingApproval },
//   due: { label: 'Due for review', match: (s) => reviewTiming(s) === 'due' },
//   overdue: { label: 'Overdue', match: (s) => reviewTiming(s) === 'overdue' },
//   obsolete: { label: 'Obsolete', match: (s) => s.status === 'Obsolete' },
// }
// const viewLabels = Object.values(views).map((v) => v.label)

// const columns: DataTableColumn<Sop>[] = [
//   {
//     id: 'number',
//     header: 'SOP number',
//     sortValue: (s) => s.number,
//     cell: (s) => (
//       <Link href={`/sop-issuance/${s.id}`} className="font-medium text-primary underline-offset-4 hover:underline">
//         {s.number}
//       </Link>
//     ),
//   },
//   { id: 'title', header: 'Title', sortValue: (s) => s.title, cell: (s) => <span className="line-clamp-2 min-w-48">{s.title}</span> },
//   { id: 'department', header: 'Department', sortValue: (s) => s.department, cell: (s) => s.department },
//   { id: 'version', header: 'Version', sortValue: (s) => Number(s.version), cell: (s) => <span className="tabular-nums">{s.version}</span> },
//   { id: 'category', header: 'Category', sortValue: (s) => s.category, cell: (s) => s.category },
//   { id: 'author', header: 'Author', sortValue: (s) => s.author, cell: (s) => s.author },
//   {
//     id: 'effective',
//     header: 'Effective date',
//     sortValue: (s) => s.effectiveDate ?? '',
//     cell: (s) => (s.effectiveDate ? formatDate(s.effectiveDate) : <span className="text-muted-foreground">Not set</span>),
//   },
//   {
//     id: 'review',
//     header: 'Review date',
//     sortValue: (s) => s.reviewDate,
//     cell: (s) => {
//       const timing = reviewTiming(s)
//       return (
//         <span className={timing === 'overdue' ? 'font-medium text-destructive' : timing === 'due' ? 'font-medium text-warning' : undefined}>
//           {formatDate(s.reviewDate)}
//           {timing && <span className="sr-only"> ({timing === 'overdue' ? 'overdue' : 'due soon'})</span>}
//         </span>
//       )
//     },
//   },
//   { id: 'status', header: 'Status', sortValue: (s) => SOP_LIFECYCLE.indexOf(s.status), cell: (s) => <SopStatusBadge status={s.status} /> },
//   { id: 'reviewer', header: 'Assigned reviewer', sortValue: (s) => s.reviewer, cell: (s) => s.reviewer },
// ]

// export function SopRegister({ initialView }: { initialView?: string }) {
//   const [query, setQuery] = useState('')
//   const [status, setStatus] = useState(ALL)
//   const [department, setDepartment] = useState(ALL)
//   const [category, setCategory] = useState(ALL)
//   const [view, setView] = useState(initialView && views[initialView] ? views[initialView].label : ALL)

//   const filtered = useMemo(() => {
//     const q = query.trim().toLowerCase()
//     const viewDef = Object.values(views).find((v) => v.label === view)
//     return sops.filter(
//       (s) =>
//         (!q || `${s.number} ${s.title} ${s.author} ${s.reviewer}`.toLowerCase().includes(q)) &&
//         (status === ALL || s.status === status) &&
//         (department === ALL || s.department === department) &&
//         (category === ALL || s.category === category) &&
//         (!viewDef || viewDef.match(s)),
//     )
//   }, [query, status, department, category, view])

//   const { sorted: rows, sort, toggle: toggleSort } = useSortedRows(filtered, columns, { id: 'number', direction: 'asc' })

//   return (
//     <>
//       <PageHeader
//         breadcrumbs={[{ label: 'SOP issuance', href: '/sop-issuance' }, { label: 'Register' }]}
//         eyebrow="SOP issuance"
//         title="SOP register"
//         description="Every SOP across its lifecycle, with version, dates, owner and assigned reviewer."
//         actions={
//           <Button render={<Link href="/sop-issuance/new" />} nativeButton={false}>
//             <Plus data-icon="inline-start" />
//             Create SOP
//           </Button>
//         }
//       />
//       <SopSubnav />
//       <FilterBar
//         query={query}
//         onQueryChange={setQuery}
//         searchPlaceholder="Search number, title, author"
//         filters={[
//           { id: 'view', label: 'Views', value: view, options: viewLabels, onChange: setView },
//           { id: 'status', label: 'Statuses', value: status, options: [...SOP_LIFECYCLE], onChange: setStatus },
//           { id: 'department', label: 'Departments', value: department, options: [...SOP_DEPARTMENTS], onChange: setDepartment },
//           { id: 'category', label: 'Categories', value: category, options: [...SOP_CATEGORIES], onChange: setCategory },
//         ]}
//         onReset={() => {
//           setQuery('')
//           setStatus(ALL)
//           setDepartment(ALL)
//           setCategory(ALL)
//           setView(ALL)
//         }}
//         resultLabel={`${rows.length} of ${sops.length} SOPs`}
//       />
//       <DataTable
//         caption="SOP register"
//         columns={columns}
//         rows={rows}
//         getRowId={(s) => s.id}
//         sort={sort}
//         onSortChange={toggleSort}
//         empty={<p className="py-10 text-center text-sm text-muted-foreground">No SOPs match these filters.</p>}
//       />
//     </>
//   )
// }


'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { BellRing, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ilcp/page-header'
import { DataTable, useSortedRows, type DataTableColumn } from '@/components/ilcp/data-table'
import { ALL, FilterBar } from '@/components/ilcp/filter-bar'
import { SopStatusBadge, SopSubnav, staticNotice } from '@/components/ilcp/sop/sop-shared'
import { formatDate } from '@/lib/format'
import { SOP_CATEGORIES, SOP_DEPARTMENTS, SOP_LIFECYCLE, isPendingApproval, reviewTiming, sops, type Sop } from '@/lib/sop-data'

const views: Record<string, { label: string; match: (s: Sop) => boolean }> = {
  effective: { label: 'Effective (SOP Index)', match: (s) => s.status === 'Issued' },
  drafts: { label: 'Drafts', match: (s) => s.status === 'Draft' },
  'pending-review': { label: 'Pending review', match: (s) => s.status === 'Under Review' && !isPendingApproval(s) },
  'pending-approval': { label: 'Pending Head QA', match: isPendingApproval },
  due: { label: 'Due for review', match: (s) => reviewTiming(s) === 'due' },
  overdue: { label: 'Overdue review', match: (s) => reviewTiming(s) === 'overdue' },
  obsolete: { label: 'Obsolete / Archived', match: (s) => s.status === 'Obsolete' },
}
const viewLabels = Object.values(views).map((v) => v.label)

const columns: DataTableColumn<Sop>[] = [
  {
    id: 'number',
    header: 'SOP number',
    sortValue: (s) => s.number,
    cell: (s) => (
      <Link href={`/sop-issuance/${s.id}`} className="font-medium text-primary underline-offset-4 hover:underline">
        {s.number}
      </Link>
    ),
  },
  { id: 'title', header: 'Title', sortValue: (s) => s.title, cell: (s) => <span className="line-clamp-2 min-w-48">{s.title}</span> },
  { id: 'department', header: 'Initiating dept', sortValue: (s) => s.department, cell: (s) => s.department },
  { id: 'version', header: 'Version', sortValue: (s) => Number(s.version), cell: (s) => <span className="tabular-nums">{s.version}</span> },
  { id: 'category', header: 'Category', sortValue: (s) => s.category, cell: (s) => s.category },
  { id: 'author', header: 'Author', sortValue: (s) => s.author, cell: (s) => s.author },
  {
    id: 'effective',
    header: 'Effective date',
    sortValue: (s) => s.effectiveDate ?? '',
    cell: (s) => (s.effectiveDate ? formatDate(s.effectiveDate) : <span className="text-muted-foreground">Pending TMS</span>),
  },
  {
    id: 'review',
    header: 'Next review date',
    sortValue: (s) => s.reviewDate,
    cell: (s) => {
      const timing = reviewTiming(s)
      return (
        <span className={timing === 'overdue' ? 'font-medium text-destructive' : timing === 'due' ? 'font-medium text-warning' : undefined}>
          {formatDate(s.reviewDate)}
          {timing && <span className="sr-only"> ({timing === 'overdue' ? 'overdue' : 'due soon'})</span>}
        </span>
      )
    },
  },
  { id: 'status', header: 'Status', sortValue: (s) => SOP_LIFECYCLE.indexOf(s.status), cell: (s) => <SopStatusBadge status={s.status} /> },
  {
    id: 'notify',
    header: 'Revision alert',
    cell: (s) => {
      const timing = reviewTiming(s)
      return timing ? (
        <Button
          size="sm"
          variant="outline"
          onClick={() => toast.success(staticNotice(`In-app revision notification sent to ${s.department} for ${s.number}`))}
        >
          <BellRing data-icon="inline-start" />
          Notify Dept
        </Button>
      ) : (
        <span className="text-xs text-muted-foreground">—</span>
      )
    },
  },
]

export function SopRegister({ initialView }: { initialView?: string }) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState(ALL)
  const [department, setDepartment] = useState(ALL)
  const [category, setCategory] = useState(ALL)
  const [view, setView] = useState(initialView && views[initialView] ? views[initialView].label : ALL)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const viewDef = Object.values(views).find((v) => v.label === view)
    return sops.filter(
      (s) =>
        (!q || `${s.number} ${s.title} ${s.author} ${s.reviewer}`.toLowerCase().includes(q)) &&
        (status === ALL || s.status === status) &&
        (department === ALL || s.department === department) &&
        (category === ALL || s.category === category) &&
        (!viewDef || viewDef.match(s)),
    )
  }, [query, status, department, category, view])

  const { sorted: rows, sort, toggle: toggleSort } = useSortedRows(filtered, columns, { id: 'number', direction: 'asc' })

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'SOP issuance', href: '/sop-issuance' }, { label: 'SOP Index & Register' }]}
        eyebrow="SOP issuance"
        title="SOP Index & Register"
        description="Auto-generated SOP Index with Effective Date, Next Review Date, and in-app revision notifications to initiating departments."
        actions={
          <Button render={<Link href="/sop-issuance/new" />} nativeButton={false}>
            <Plus data-icon="inline-start" />
            Create SOP
          </Button>
        }
      />
      <SopSubnav />
      <FilterBar
        query={query}
        onQueryChange={setQuery}
        searchPlaceholder="Search number, title, author"
        filters={[
          { id: 'view', label: 'Views', value: view, options: viewLabels, onChange: setView },
          { id: 'status', label: 'Statuses', value: status, options: [...SOP_LIFECYCLE], onChange: setStatus },
          { id: 'department', label: 'Departments', value: department, options: [...SOP_DEPARTMENTS], onChange: setDepartment },
          { id: 'category', label: 'Categories', value: category, options: [...SOP_CATEGORIES], onChange: setCategory },
        ]}
        onReset={() => {
          setQuery('')
          setStatus(ALL)
          setDepartment(ALL)
          setCategory(ALL)
          setView(ALL)
        }}
        resultLabel={`${rows.length} of ${sops.length} SOPs`}
      />
      <DataTable
        caption="SOP Index and Register"
        columns={columns}
        rows={rows}
        getRowId={(s) => s.id}
        sort={sort}
        onSortChange={toggleSort}
        empty={<p className="py-10 text-center text-sm text-muted-foreground">No SOPs match these filters.</p>}
      />
    </>
  )
}