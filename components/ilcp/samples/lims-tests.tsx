'use client'

import { Chips, LimsHeader, MasterTable, Mono, Pill, SectionTabs } from '@/components/ilcp/samples/lims-kit'
import { SectionCard } from '@/components/ilcp/samples/sample-shared'
import { SAMPLE_TYPES } from '@/lib/sample-data'
import { MASTER_STATUSES, SPECIFICATION_IDS, TEST_CATEGORIES, WOS_TESTS, money, testMasters } from '@/lib/lims-data'

function Tests() {
  return (
    <MasterTable
      title="Test master"
      description="Each test carries its category, governing specification, applicable sample types and WOS (work-order sheet) test association."
      caption="Test master"
      rows={testMasters}
      getRowId={(r) => r.code}
      searchText={(r) => `${r.code} ${r.name} ${r.category} ${r.specificationId} ${r.wosTest} ${r.sampleTypes.join(' ')}`}
      addLabel="New test"
      fields={[
        { key: 'code', label: 'Test code', required: true },
        { key: 'name', label: 'Test name', required: true },
        { key: 'category', label: 'Test category', type: 'select', options: TEST_CATEGORIES, required: true },
        { key: 'specificationId', label: 'Test specification ID', type: 'search', options: SPECIFICATION_IDS, required: true },
        { key: 'wosTest', label: 'WOS test', type: 'search', options: WOS_TESTS },
        { key: 'method', label: 'Method / STP reference' },
        { key: 'sampleTypes', label: 'Applicable sample types', wide: true, placeholder: `e.g. ${SAMPLE_TYPES.slice(0, 2).join(', ')}` },
        { key: 'unitCost', label: 'Standard cost (INR)', type: 'number' },
        { key: 'status', label: 'Status', type: 'select', options: MASTER_STATUSES, required: true },
      ]}
      toRecord={(r) => ({ ...r, sampleTypes: r.sampleTypes.join(', '), unitCost: String(r.unitCost) })}
      columns={[
        { id: 'code', header: 'Code', cell: (r) => <Mono>{r.code}</Mono>, sortValue: (r) => r.code },
        { id: 'name', header: 'Test', cell: (r) => <span className="flex flex-col"><span className="font-medium text-foreground">{r.name}</span><span className="font-mono text-xs text-muted-foreground">{r.method}</span></span>, className: 'min-w-48' },
        { id: 'cat', header: 'Category', cell: (r) => r.category },
        { id: 'spec', header: 'Specification', cell: (r) => <Mono>{r.specificationId}</Mono> },
        { id: 'types', header: 'Applicable sample types', cell: (r) => <Chips items={r.sampleTypes} />, className: 'min-w-56' },
        { id: 'wos', header: 'WOS test', cell: (r) => <Mono>{r.wosTest}</Mono> },
        { id: 'cost', header: 'Std cost', cell: (r) => <span className="whitespace-nowrap tabular-nums">{money(r.unitCost, 'INR')}</span> },
        { id: 'status', header: 'Status', cell: (r) => <Pill value={r.status} /> },
      ]}
    />
  )
}

function Categories() {
  return (
    <SectionCard title="Test categories" description="Categories group tests for planning, worksheets and COA templates.">
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {TEST_CATEGORIES.map((c) => {
          const tests = testMasters.filter((t) => t.category === c)
          return (
            <li key={c} className="flex flex-col gap-2 rounded-lg border p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-foreground">{c}</h3>
                <span className="text-xs text-muted-foreground tabular-nums">{tests.length} tests</span>
              </div>
              <Chips items={tests.map((t) => t.name)} />
            </li>
          )
        })}
      </ul>
    </SectionCard>
  )
}

function Wos() {
  return (
    <MasterTable
      title="WOS tests"
      description="Work-order sheet tests and the master tests mapped to them."
      caption="WOS test associations"
      rows={WOS_TESTS.map((w) => ({ id: w, tests: testMasters.filter((t) => t.wosTest === w) }))}
      getRowId={(r) => r.id}
      searchText={(r) => `${r.id} ${r.tests.map((t) => t.name).join(' ')}`}
      columns={[
        { id: 'id', header: 'WOS test', cell: (r) => <Mono>{r.id}</Mono> },
        { id: 'tests', header: 'Associated tests', cell: (r) => <Chips items={r.tests.map((t) => t.name)} /> },
        { id: 'cat', header: 'Category', cell: (r) => Array.from(new Set(r.tests.map((t) => t.category))).join(', ') },
        { id: 'status', header: 'Status', cell: (r) => <Pill value={r.tests.some((t) => t.status === 'Active') ? 'Active' : 'Inactive'} /> },
      ]}
    />
  )
}

export function LimsTests({ initialTab }: { initialTab?: string }) {
  return (
    <>
      <LimsHeader crumb="Test master" title="Test master" description="Configure laboratory tests, categories, specifications and WOS test associations." />
      <SectionTabs
        initial={initialTab}
        tabs={[
          { value: 'tests', label: 'Tests', count: testMasters.length, content: <Tests /> },
          { value: 'categories', label: 'Test categories', count: TEST_CATEGORIES.length, content: <Categories /> },
          { value: 'wos', label: 'WOS tests', count: WOS_TESTS.length, content: <Wos /> },
        ]}
      />
    </>
  )
}
