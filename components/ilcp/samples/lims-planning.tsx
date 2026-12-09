'use client'

import Link from 'next/link'
import { AlarmClock, ClipboardList, Hourglass, ListChecks } from 'lucide-react'
import { Chips, LimsHeader, MasterTable, Mono, Pill, Progress, SectionTabs } from '@/components/ilcp/samples/lims-kit'
import { KpiGrid } from '@/components/ilcp/ops/ops-shared'
import { formatDate, formatDateTime, daysUntil } from '@/lib/format'
import { ANALYSTS, SAMPLE_DEPARTMENTS, SAMPLE_PRIORITIES, SAMPLE_TYPES, samples } from '@/lib/sample-data'
import { ASSIGNMENT_STATUSES, SPECIFICATION_IDS, TEST_CATEGORIES, TEST_PLAN_STATUSES, WOS_TESTS, assignments, materialLabel, productMaterials, testMasters, testPlans } from '@/lib/lims-data'

const sampleLink = (id: string) => (
  <Link href={`/samples/${id}`} className="font-mono text-xs text-primary underline-offset-2 hover:underline">
    {id}
  </Link>
)

function Plans() {
  return (
    <MasterTable
      title="Test plans"
      description="A test plan fixes the tests, specification and WOS test for one sample."
      caption="Test plans"
      rows={testPlans}
      getRowId={(r) => r.id}
      searchText={(r) => `${r.id} ${r.name} ${r.sampleId} ${r.productMaterial} ${r.tests.join(' ')}`}
      addLabel="New test plan"
      fields={[
        { key: 'id', label: 'Test plan ID', required: true },
        { key: 'name', label: 'Test plan name', required: true },
        { key: 'sampleId', label: 'Sample ID', type: 'search', options: samples.map((s) => ({ value: s.id, label: s.id, hint: s.product })), required: true },
        { key: 'productMaterial', label: 'Product material', type: 'search', options: productMaterials.map((p) => ({ value: p.code, label: `${p.name} (${p.code})` })), required: true },
        { key: 'sampleType', label: 'Sample type', type: 'select', options: SAMPLE_TYPES, required: true },
        { key: 'specificationId', label: 'Specification ID', type: 'search', options: SPECIFICATION_IDS, required: true },
        { key: 'category', label: 'Test category', type: 'select', options: TEST_CATEGORIES, required: true },
        { key: 'wosTest', label: 'WOS test', type: 'search', options: WOS_TESTS },
        { key: 'tests', label: 'Selected tests', wide: true, placeholder: testMasters.slice(0, 3).map((t) => t.name).join(', ') },
        { key: 'comments', label: 'Test plan comments', type: 'textarea' },
        { key: 'status', label: 'Status', type: 'select', options: TEST_PLAN_STATUSES, required: true },
      ]}
      toRecord={(r) => ({ ...r, tests: r.tests.join(', ') })}
      columns={[
        { id: 'id', header: 'Plan', cell: (r) => <span className="flex flex-col"><Mono>{r.id}</Mono><span className="font-medium text-foreground">{r.name}</span></span>, className: 'min-w-52' },
        { id: 'sample', header: 'Sample', cell: (r) => sampleLink(r.sampleId) },
        { id: 'mat', header: 'Product material', cell: (r) => <span className="flex flex-col"><span>{materialLabel(r.productMaterial)}</span><span className="text-xs text-muted-foreground">{r.sampleType}</span></span>, className: 'min-w-48' },
        { id: 'spec', header: 'Specification', cell: (r) => <Mono>{r.specificationId}</Mono> },
        { id: 'cat', header: 'Category', cell: (r) => r.category },
        { id: 'tests', header: 'Selected tests', cell: (r) => <Chips items={r.tests} />, className: 'min-w-56' },
        { id: 'wos', header: 'WOS test', cell: (r) => <Mono>{r.wosTest}</Mono> },
        { id: 'comments', header: 'Comments', cell: (r) => <span className="text-muted-foreground">{r.comments || '—'}</span>, className: 'min-w-56' },
        { id: 'created', header: 'Created', cell: (r) => <span className="flex flex-col whitespace-nowrap"><span>{r.createdBy}</span><span className="text-xs text-muted-foreground">{formatDateTime(r.createdAt)}</span></span> },
        { id: 'status', header: 'Status', cell: (r) => <Pill value={r.status} /> },
      ]}
    />
  )
}

function Assignments() {
  const open = assignments.filter((a) => a.status !== 'Completed')
  return (
    <>
      <KpiGrid
        items={[
          { label: 'Assigned', value: assignments.filter((a) => a.status === 'Assigned').length, icon: ClipboardList, href: '/samples/planning?tab=assignments' },
          { label: 'In progress', value: assignments.filter((a) => a.status === 'In Progress').length, icon: Hourglass, href: '/samples/planning?tab=assignments', tone: 'warning' },
          { label: 'Pending review', value: assignments.filter((a) => a.status === 'Pending Review').length, icon: ListChecks, href: '/samples/planning?tab=assignments', tone: 'warning' },
          { label: 'Overdue', value: open.filter((a) => daysUntil(a.dueDate) < 0).length, icon: AlarmClock, href: '/samples/planning?tab=assignments', tone: 'danger' },
        ]}
      />
      <MasterTable
        title="Test plan assignments"
        description="Tests from each plan assigned to an analyst, with due date and progress."
        caption="Test plan assignments"
        rows={assignments}
        getRowId={(r) => r.id}
        searchText={(r) => `${r.id} ${r.planId} ${r.sampleId} ${r.test} ${r.analyst} ${r.status}`}
        addLabel="New assignment"
        fields={[
          { key: 'id', label: 'Assignment ID', required: true },
          { key: 'planId', label: 'Test plan ID', type: 'search', options: testPlans.map((p) => ({ value: p.id, label: p.id, hint: p.name })), required: true },
          { key: 'sampleId', label: 'Sample ID', type: 'search', options: samples.map((s) => ({ value: s.id, label: s.id, hint: s.product })), required: true },
          { key: 'test', label: 'Test', type: 'search', options: testMasters.map((t) => t.name) },
          { key: 'analyst', label: 'Assigned analyst', type: 'select', options: ANALYSTS, required: true },
          { key: 'department', label: 'Assigned department', type: 'select', options: SAMPLE_DEPARTMENTS, required: true },
          { key: 'assignedAt', label: 'Assigned date', type: 'date' },
          { key: 'dueDate', label: 'Due date', type: 'date', required: true },
          { key: 'priority', label: 'Priority', type: 'select', options: SAMPLE_PRIORITIES },
          { key: 'status', label: 'Assignment status', type: 'select', options: ASSIGNMENT_STATUSES, required: true },
          { key: 'comments', label: 'Assignment comments', type: 'textarea' },
        ]}
        toRecord={(r) => ({ ...r, assignedAt: r.assignedAt.slice(0, 10), dueDate: r.dueDate.slice(0, 10), progress: String(r.progress) })}
        columns={[
          { id: 'id', header: 'Assignment', cell: (r) => <Mono>{r.id}</Mono> },
          { id: 'plan', header: 'Plan / sample', cell: (r) => <span className="flex flex-col gap-0.5"><Mono>{r.planId}</Mono>{sampleLink(r.sampleId)}</span> },
          { id: 'test', header: 'Test', cell: (r) => <span className="font-medium text-foreground">{r.test}</span> },
          { id: 'analyst', header: 'Analyst', cell: (r) => <span className="flex flex-col whitespace-nowrap"><span>{r.analyst}</span><span className="text-xs text-muted-foreground">{r.department}</span></span> },
          { id: 'assigned', header: 'Assigned', cell: (r) => <span className="whitespace-nowrap">{formatDate(r.assignedAt)}</span> },
          {
            id: 'due',
            header: 'Due',
            sortValue: (r) => r.dueDate,
            cell: (r) => (
              <span className="flex flex-col whitespace-nowrap">
                <span>{formatDate(r.dueDate)}</span>
                {r.status !== 'Completed' && daysUntil(r.dueDate) < 0 && <span className="text-xs font-medium text-destructive">Overdue</span>}
              </span>
            ),
          },
          { id: 'priority', header: 'Priority', cell: (r) => r.priority },
          { id: 'progress', header: 'Progress', cell: (r) => <Progress value={r.progress} /> },
          { id: 'status', header: 'Status', cell: (r) => <Pill value={r.status} /> },
          { id: 'comments', header: 'Comments', cell: (r) => <span className="text-muted-foreground">{r.comments || '—'}</span>, className: 'min-w-48' },
        ]}
      />
    </>
  )
}

export function LimsPlanning({ initialTab }: { initialTab?: string }) {
  return (
    <>
      <LimsHeader crumb="Test planning" title="Test planning and assignment" description="Build test plans for registered samples and assign their tests to analysts." />
      <SectionTabs
        initial={initialTab}
        tabs={[
          { value: 'plans', label: 'Test plans', count: testPlans.length, content: <Plans /> },
          { value: 'assignments', label: 'Test plan assignment', count: assignments.length, content: <Assignments /> },
        ]}
      />
    </>
  )
}
