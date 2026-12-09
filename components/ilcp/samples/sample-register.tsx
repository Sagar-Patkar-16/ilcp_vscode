'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { PageHeader } from '@/components/ilcp/page-header'
import { DataTable, useSortedRows, type DataTableColumn } from '@/components/ilcp/data-table'
import { ALL, FilterBar } from '@/components/ilcp/filter-bar'
import { DueLabel, SampleStatusBadge, SampleSubnav } from '@/components/ilcp/samples/sample-shared'
import { RegisterSampleButton, RegistrationUnavailable, ScenarioSwitcher, useRegistrationEnabled, useSampleMaster } from '@/components/ilcp/samples/master-sample-shared'
import { formatDate } from '@/lib/format'
import { materialLabel } from '@/lib/lims-data'
import { useMasterStore } from '@/lib/master-sample-store'
import { ANALYSTS, SAMPLE_LIFECYCLE, SAMPLE_TYPES, isDisposalDue, isOverdue, samples, type Sample } from '@/lib/sample-data'

const views: Record<string, { label: string; match: (s: Sample) => boolean }> = {
  received: { label: 'Received', match: (s) => s.status === 'Received' },
  testing: { label: 'Under testing', match: (s) => s.status === 'Under Testing' },
  review: { label: 'Pending review', match: (s) => s.status === 'Review' },
  approved: { label: 'Approved', match: (s) => s.status === 'Approved' },
  overdue: { label: 'Overdue', match: isOverdue },
  completed: { label: 'Completed', match: (s) => s.status === 'Completed' },
  'disposal-due': { label: 'Disposal due', match: isDisposalDue },
}
const viewLabels = Object.values(views).map((v) => v.label)

function MasterCell({ sampleId, field = 'master' }: { sampleId: string; field?: 'master' | 'material' | 'plan' }) {
  const link = useSampleMaster(sampleId)
  if (!link) return <span className="text-muted-foreground">—</span>
  const { master, revision } = link
  if (field === 'material') return <span className="min-w-40">{master.productMaterial ? materialLabel(master.productMaterial) : '—'}</span>
  if (field === 'plan') return master.testPlan ? <span className="font-mono text-xs">{master.testPlan.id}</span> : <span className="text-muted-foreground">—</span>
  return (
    <span className="flex min-w-40 flex-col">
      <Link href={`/samples/masters/${master.id}`} className="font-mono text-xs font-medium text-primary underline-offset-4 hover:underline">
        {master.id}
        <span className="text-muted-foreground">{` · Rev ${revision}`}</span>
      </Link>
      <span className="line-clamp-1 text-xs text-muted-foreground">{master.name}</span>
    </span>
  )
}

const columns: DataTableColumn<Sample>[] = [
  {
    id: 'id',
    header: 'Sample ID',
    sortValue: (s) => s.id,
    cell: (s) => (
      <Link href={`/samples/${s.id}`} className="font-mono text-xs font-medium text-primary underline-offset-4 hover:underline">
        {s.id}
      </Link>
    ),
  },
  { id: 'master', header: 'Master sample', cell: (s) => <MasterCell sampleId={s.id} /> },
  { id: 'material', header: 'Product material', cell: (s) => <MasterCell sampleId={s.id} field="material" /> },
  { id: 'plan', header: 'Test plan', cell: (s) => <MasterCell sampleId={s.id} field="plan" /> },
  { id: 'type', header: 'Sample type', sortValue: (s) => s.sampleType, cell: (s) => s.sampleType },
  { id: 'batch', header: 'Batch number', sortValue: (s) => s.batchNumber, cell: (s) => <span className="font-mono text-xs">{s.batchNumber}</span> },
  { id: 'from', header: 'Received from', sortValue: (s) => s.receivedFrom, cell: (s) => <span className="line-clamp-2 min-w-40">{s.receivedFrom}</span> },
  { id: 'received', header: 'Registration date', sortValue: (s) => s.receivedDate, cell: (s) => formatDate(s.receivedDate) },
  { id: 'quantity', header: 'Quantity', sortValue: (s) => s.quantity, cell: (s) => <span className="tabular-nums">{`${s.quantity} ${s.unit}`}</span> },
  { id: 'storage', header: 'Storage condition', sortValue: (s) => s.storageCondition, cell: (s) => <span className="min-w-36">{s.storageCondition}</span> },
  { id: 'analyst', header: 'Assigned analyst', sortValue: (s) => s.assignedAnalyst ?? '', cell: (s) => s.assignedAnalyst ?? <span className="text-muted-foreground">Unassigned</span> },
  { id: 'due', header: 'Due date', sortValue: (s) => s.dueDate, cell: (s) => <DueLabel sample={s} /> },
  { id: 'status', header: 'Status', sortValue: (s) => SAMPLE_LIFECYCLE.indexOf(s.status), cell: (s) => <SampleStatusBadge status={s.status} /> },
]

export function SampleRegister({ initialView }: { initialView?: string }) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState(ALL)
  const [type, setType] = useState(ALL)
  const [analyst, setAnalyst] = useState(ALL)
  const [view, setView] = useState(initialView && views[initialView] ? views[initialView].label : ALL)

  const registered = useMasterStore((s) => s.registered)
  const enabled = useRegistrationEnabled()
  const all = useMemo(() => [...registered, ...samples], [registered])
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const viewDef = Object.values(views).find((v) => v.label === view)
    return all.filter(
      (s) =>
        (!q || `${s.id} ${s.batchNumber} ${s.product} ${s.receivedFrom}`.toLowerCase().includes(q)) &&
        (status === ALL || s.status === status) &&
        (type === ALL || s.sampleType === type) &&
        (analyst === ALL || s.assignedAnalyst === analyst) &&
        (!viewDef || viewDef.match(s)),
    )
  }, [all, query, status, type, analyst, view])

  const { sorted: rows, sort, toggle } = useSortedRows(filtered, columns, { id: 'received', direction: 'desc' })

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Sample management', href: '/samples' }, { label: 'Register' }]}
        eyebrow="Sample management"
        title="Sample register"
        description="Every laboratory sample with its batch, source, storage, analyst, due date and lifecycle status."
        actions={<RegisterSampleButton />}
      />
      <SampleSubnav />
      <ScenarioSwitcher />
      {!enabled && <RegistrationUnavailable />}
      <FilterBar
        query={query}
        onQueryChange={setQuery}
        searchPlaceholder="Search sample ID, batch, product"
        filters={[
          { id: 'view', label: 'Views', value: view, options: viewLabels, onChange: setView },
          { id: 'status', label: 'Statuses', value: status, options: [...SAMPLE_LIFECYCLE], onChange: setStatus },
          { id: 'type', label: 'Sample types', value: type, options: [...SAMPLE_TYPES], onChange: setType },
          { id: 'analyst', label: 'Analysts', value: analyst, options: [...ANALYSTS], onChange: setAnalyst },
        ]}
        onReset={() => {
          setQuery('')
          setStatus(ALL)
          setType(ALL)
          setAnalyst(ALL)
          setView(ALL)
        }}
        resultLabel={`${rows.length} of ${all.length} samples`}
      />
      <DataTable
        caption="Sample register"
        columns={columns}
        rows={rows}
        getRowId={(s) => s.id}
        sort={sort}
        onSortChange={toggle}
        empty={<p className="py-10 text-center text-sm text-muted-foreground">No samples match these filters.</p>}
      />
    </>
  )
}
