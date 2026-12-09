'use client'

import { useState } from 'react'
import { Chips, LimsHeader, MasterTable, Mono, Pill, SectionTabs } from '@/components/ilcp/samples/lims-kit'
import { SectionCard } from '@/components/ilcp/samples/sample-shared'
import { cn } from '@/lib/utils'
import { MASTER_STATUSES, SPECIFICATION_IDS, TEST_CATEGORIES, WORKSHEET_STATUSES, coaTemplates, testMasters, worksheetHeaders, worksheets, type CoaTemplate, type Worksheet } from '@/lib/lims-data'

const headerName = (id: string) => worksheetHeaders.find((h) => h.id === id)?.name ?? id

export function PreviewPicker<T>({ items, selected, onSelect, id, label }: { items: T[]; selected: string; onSelect: (id: string) => void; id: (t: T) => string; label: (t: T) => string }) {
  return (
    <div role="radiogroup" aria-label="Choose a preview" className="flex flex-wrap gap-1.5">
      {items.map((t) => (
        <button
          key={id(t)}
          type="button"
          role="radio"
          aria-checked={selected === id(t)}
          onClick={() => onSelect(id(t))}
          className={cn('rounded-md border px-2.5 py-1 text-xs font-medium transition-colors', selected === id(t) ? 'border-primary bg-primary/10 text-foreground' : 'text-muted-foreground hover:bg-muted')}
        >
          {label(t)}
        </button>
      ))}
    </div>
  )
}

export function WorksheetPreview({ ws }: { ws: Worksheet }) {
  const header = worksheetHeaders.find((h) => h.id === ws.headerId)
  return (
    <article aria-label={`${ws.name} preview`} className="mx-auto w-full max-w-2xl rounded-md border bg-background text-sm shadow-sm">
      <header className="flex flex-col gap-1 border-b bg-muted/40 px-5 py-3">
        {header?.layout.map((line, i) => (
          <p key={line} className={cn(i === 0 ? 'text-xs font-semibold uppercase tracking-wide text-foreground' : 'text-xs text-muted-foreground')}>
            {line}
          </p>
        ))}
      </header>
      <div className="flex flex-col gap-3 px-5 py-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-semibold text-foreground">{ws.name}</h3>
          <span className="font-mono text-xs text-muted-foreground">
            {ws.id} · {ws.version}
          </span>
        </div>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
          <dt className="text-muted-foreground">Sample ID</dt>
          <dd className="font-mono">SMP-26-0142</dd>
          <dt className="text-muted-foreground">Specification</dt>
          <dd className="font-mono">{ws.specificationId}</dd>
        </dl>
        <table className="w-full border text-xs">
          <thead className="bg-muted/50">
            <tr>
              <th scope="col" className="border-b px-2 py-1.5 text-left font-medium">Parameter</th>
              <th scope="col" className="border-b px-2 py-1.5 text-left font-medium">Entry</th>
            </tr>
          </thead>
          <tbody>
            {ws.rows.map((r) => (
              <tr key={r.parameter} className="border-b last:border-0">
                <td className="px-2 py-1.5">{r.parameter}</td>
                <td className="px-2 py-1.5 font-mono tabular-nums">{r.entry}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="grid grid-cols-2 gap-4 pt-2 text-xs text-muted-foreground">
          <p className="border-t pt-1">Analysed by · date</p>
          <p className="border-t pt-1">Checked by · date</p>
        </div>
      </div>
    </article>
  )
}

export function CoaPreview({ t }: { t: CoaTemplate }) {
  const rows = t.tests.map((name) => testMasters.find((m) => m.name === name)).filter(Boolean)
  return (
    <article aria-label={`${t.name} preview`} className="mx-auto w-full max-w-2xl rounded-md border bg-background text-sm shadow-sm">
      <header className="border-b px-5 py-4 text-center">
        <p className="text-xs font-semibold uppercase tracking-wide text-foreground">{t.header}</p>
        <p className="mt-1 text-xs text-muted-foreground">Template {t.id}</p>
      </header>
      <div className="flex flex-col gap-3 px-5 py-4">
        <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs sm:grid-cols-4">
          <dt className="text-muted-foreground">Product</dt>
          <dd>Paracetamol Tablets 500 mg</dd>
          <dt className="text-muted-foreground">Batch</dt>
          <dd className="font-mono">PCM500-26-0391</dd>
          <dt className="text-muted-foreground">Sample ID</dt>
          <dd className="font-mono">SMP-26-0124</dd>
          <dt className="text-muted-foreground">Category</dt>
          <dd>{t.category}</dd>
        </dl>
        <table className="w-full border text-xs">
          <thead className="bg-muted/50">
            <tr>
              <th scope="col" className="border-b px-2 py-1.5 text-left font-medium">Test</th>
              <th scope="col" className="border-b px-2 py-1.5 text-left font-medium">Method</th>
              <th scope="col" className="border-b px-2 py-1.5 text-left font-medium">Specification</th>
              <th scope="col" className="border-b px-2 py-1.5 text-left font-medium">Result</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((m) => (
              <tr key={m!.code} className="border-b last:border-0">
                <td className="px-2 py-1.5">{m!.name}</td>
                <td className="px-2 py-1.5 font-mono">{m!.method}</td>
                <td className="px-2 py-1.5 font-mono">{m!.specificationId}</td>
                <td className="px-2 py-1.5 text-muted-foreground">Complies</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="border-t pt-2 text-xs text-muted-foreground">{t.footer}</p>
      </div>
    </article>
  )
}

function Worksheets() {
  const [selected, setSelected] = useState(worksheets[0].id)
  const ws = worksheets.find((w) => w.id === selected)!
  return (
    <>
      <MasterTable
        title="Worksheets"
        description="Analytical worksheets linked to a test, category, specification and header."
        caption="Worksheets"
        rows={worksheets}
        getRowId={(r) => r.id}
        searchText={(r) => `${r.id} ${r.name} ${r.test} ${r.specificationId}`}
        addLabel="New worksheet"
        fields={[
          { key: 'id', label: 'Worksheet ID', required: true },
          { key: 'name', label: 'Worksheet name', required: true },
          { key: 'headerId', label: 'Worksheet header', type: 'search', options: worksheetHeaders.map((h) => ({ value: h.id, label: h.name, hint: h.id })), required: true },
          { key: 'test', label: 'Associated test', type: 'search', options: testMasters.map((t) => t.name), required: true },
          { key: 'category', label: 'Associated test category', type: 'select', options: TEST_CATEGORIES },
          { key: 'specificationId', label: 'Specification ID', type: 'search', options: SPECIFICATION_IDS },
          { key: 'status', label: 'Worksheet status', type: 'select', options: WORKSHEET_STATUSES, required: true },
        ]}
        toRecord={(r) => ({ ...r }) as unknown as Record<string, string>}
        columns={[
          { id: 'id', header: 'Worksheet', cell: (r) => <span className="flex flex-col"><Mono>{r.id}</Mono><span className="font-medium text-foreground">{r.name}</span></span>, className: 'min-w-52' },
          { id: 'header', header: 'Header', cell: (r) => headerName(r.headerId) },
          { id: 'test', header: 'Test', cell: (r) => r.test },
          { id: 'cat', header: 'Category', cell: (r) => r.category },
          { id: 'spec', header: 'Specification', cell: (r) => <Mono>{r.specificationId}</Mono> },
          { id: 'ver', header: 'Version', cell: (r) => <Mono>{r.version}</Mono> },
          { id: 'status', header: 'Status', cell: (r) => <Pill value={r.status} /> },
        ]}
      />
      <SectionCard title="Worksheet preview" description="Sample layout with static entries.">
        <PreviewPicker items={worksheets} selected={selected} onSelect={setSelected} id={(w) => w.id} label={(w) => w.name} />
        <WorksheetPreview ws={ws} />
      </SectionCard>
    </>
  )
}

function Headers() {
  return (
    <MasterTable
      title="Worksheet headers"
      description="Reusable header blocks printed at the top of worksheets."
      caption="Worksheet headers"
      rows={worksheetHeaders}
      getRowId={(r) => r.id}
      searchText={(r) => `${r.id} ${r.name} ${r.description}`}
      addLabel="New worksheet header"
      fields={[
        { key: 'name', label: 'Header name', required: true },
        { key: 'worksheetId', label: 'Associated worksheet', type: 'search', options: worksheets.map((w) => ({ value: w.id, label: w.name, hint: w.id })) },
        { key: 'description', label: 'Header description', type: 'textarea' },
        { key: 'layout', label: 'Header content / layout', type: 'textarea' },
      ]}
      toRecord={(r) => ({ ...r, layout: r.layout.join('\n') })}
      columns={[
        { id: 'id', header: 'ID', cell: (r) => <Mono>{r.id}</Mono> },
        { id: 'name', header: 'Header name', cell: (r) => <span className="font-medium text-foreground">{r.name}</span> },
        { id: 'desc', header: 'Description', cell: (r) => <span className="text-muted-foreground">{r.description}</span>, className: 'min-w-56' },
        {
          id: 'layout',
          header: 'Content / layout',
          className: 'min-w-64',
          cell: (r) => (
            <ol className="flex flex-col gap-0.5 rounded-md border bg-muted/30 p-2 text-xs">
              {r.layout.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ol>
          ),
        },
        { id: 'ws', header: 'Worksheet', cell: (r) => <Mono>{r.worksheetId}</Mono> },
      ]}
    />
  )
}

function Coa() {
  const [selected, setSelected] = useState(coaTemplates[0].id)
  const t = coaTemplates.find((c) => c.id === selected)!
  return (
    <>
      <MasterTable
        title="COA templates"
        description="Certificate of analysis layouts per test category."
        caption="COA templates"
        rows={coaTemplates}
        getRowId={(r) => r.id}
        searchText={(r) => `${r.id} ${r.name} ${r.category} ${r.tests.join(' ')}`}
        addLabel="New COA template"
        fields={[
          { key: 'id', label: 'Template ID', required: true },
          { key: 'name', label: 'Template name', required: true },
          { key: 'header', label: 'Template header', wide: true, required: true },
          { key: 'category', label: 'Associated test category', type: 'select', options: TEST_CATEGORIES, required: true },
          { key: 'status', label: 'Template status', type: 'select', options: MASTER_STATUSES, required: true },
          { key: 'tests', label: 'Associated tests', wide: true, placeholder: 'Comma-separated' },
        ]}
        toRecord={(r) => ({ ...r, tests: r.tests.join(', ') })}
        columns={[
          { id: 'id', header: 'Template', cell: (r) => <span className="flex flex-col"><Mono>{r.id}</Mono><span className="font-medium text-foreground">{r.name}</span></span>, className: 'min-w-52' },
          { id: 'header', header: 'Header', cell: (r) => <span className="text-muted-foreground">{r.header}</span>, className: 'min-w-56' },
          { id: 'cat', header: 'Category', cell: (r) => r.category },
          { id: 'tests', header: 'Associated tests', cell: (r) => <Chips items={r.tests} />, className: 'min-w-56' },
          { id: 'status', header: 'Status', cell: (r) => <Pill value={r.status} /> },
        ]}
      />
      <SectionCard title="COA preview" description="Sample certificate rendered with static results.">
        <PreviewPicker items={coaTemplates} selected={selected} onSelect={setSelected} id={(c) => c.id} label={(c) => c.name} />
        <CoaPreview t={t} />
      </SectionCard>
    </>
  )
}

export function LimsWorksheets({ initialTab }: { initialTab?: string }) {
  return (
    <>
      <LimsHeader crumb="Worksheets & COA" title="Worksheet management and COA templates" description="Analytical worksheets, their header blocks, and certificate of analysis templates." />
      <SectionTabs
        initial={initialTab}
        tabs={[
          { value: 'worksheets', label: 'Worksheets', count: worksheets.length, content: <Worksheets /> },
          { value: 'headers', label: 'Worksheet headers', count: worksheetHeaders.length, content: <Headers /> },
          { value: 'coa', label: 'COA templates', count: coaTemplates.length, content: <Coa /> },
        ]}
      />
    </>
  )
}
