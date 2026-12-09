'use client'

import { useState } from 'react'
import { notFound } from 'next/navigation'
import { Download, FileText, Paperclip, Play, Send, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { DataTable, type DataTableColumn } from '@/components/ilcp/data-table'
import { StatusBadge } from '@/components/ilcp/status-badge'
import { DateFlag, Detail, EmptyNote, HistoryList, ProposedTag, SectionCard, staticNotice } from '@/components/ilcp/ops/ops-shared'
import { ScoreBar } from '@/components/ilcp/advanced/trend-chart'
import { CsvLifecycle, CsvSubnav, DeviationStatusBadge, DocStatusBadge, ImpactBadge, ProjectStatusBadge, SeverityBadge, TestChip, TestResultBadge } from '@/components/ilcp/csv/csv-ui'
import { CSV_DELIVERABLES, DELIVERABLE_NAMES, DOC_OUTLINE, coverage, currentDeliverable, getProject, openDeviations, testStats, type DeliverableType, type Requirement, type TestCase, type ValidationDoc, type ValidationProject } from '@/lib/csv-data'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'

const TABS = ['overview', 'documents', 'requirements', 'tests', 'traceability', 'deviations', 'report', 'history'] as const
type Tab = (typeof TABS)[number]

export function CsvDetail({ id, initialTab, initialDoc }: { id: string; initialTab?: string; initialDoc?: string }) {
  const [tab, setTab] = useState<Tab>((TABS as readonly string[]).includes(initialTab ?? '') ? (initialTab as Tab) : 'overview')
  const p = getProject(id)
  if (!p) notFound()

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Computer system validation', href: '/csv' }, { label: 'Project register', href: '/csv/register' }, { label: p.id }]}
        eyebrow={`${p.id} · ${p.gampCategory}`}
        title={`${p.systemName} v${p.version}`}
        description={`${p.supplier} · Owner ${p.owner} · Validation lead ${p.validationLead}`}
        meta={
          <>
            <ProjectStatusBadge status={p.status} />
            <ImpactBadge value={p.gxpImpact} />
          </>
        }
        actions={
          p.status !== 'Validated' ? (
            <>
              <Button variant="outline" onClick={() => staticNotice('Test execution session opened')}>
                <Play data-icon="inline-start" />
                Execute tests
              </Button>
              <Button onClick={() => staticNotice('Deliverable submitted for QA review')}>
                <Send data-icon="inline-start" />
                Submit for review
              </Button>
            </>
          ) : (
            <Button variant="outline" onClick={() => staticNotice('Validation package export prepared')}>
              <Download data-icon="inline-start" />
              Export package
            </Button>
          )
        }
      />
      <CsvSubnav />
      <div className="flex flex-col gap-6">
        <DemoNotice>Static design preview on a mock validation project. Test execution, signatures and uploads only show a confirmation.</DemoNotice>
        <SectionCard title="Validation lifecycle">
          <CsvLifecycle project={p} />
        </SectionCard>
        <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
          <div className="overflow-x-auto">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="documents">Documents</TabsTrigger>
              <TabsTrigger value="requirements">Requirements</TabsTrigger>
              <TabsTrigger value="tests">Test cases</TabsTrigger>
              <TabsTrigger value="traceability">Traceability</TabsTrigger>
              <TabsTrigger value="deviations">Deviations</TabsTrigger>
              <TabsTrigger value="report">Validation report</TabsTrigger>
              <TabsTrigger value="history">History</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="overview" className="pt-4">
            <OverviewPanel p={p} />
          </TabsContent>
          <TabsContent value="documents" className="pt-4">
            <DocumentsPanel p={p} initialDoc={initialDoc} />
          </TabsContent>
          <TabsContent value="requirements" className="pt-4">
            <RequirementsPanel p={p} />
          </TabsContent>
          <TabsContent value="tests" className="pt-4">
            <TestsPanel p={p} />
          </TabsContent>
          <TabsContent value="traceability" className="pt-4">
            <TraceabilityPanel p={p} />
          </TabsContent>
          <TabsContent value="deviations" className="pt-4">
            <DeviationsPanel p={p} />
          </TabsContent>
          <TabsContent value="report" className="pt-4">
            <ReportPanel p={p} />
          </TabsContent>
          <TabsContent value="history" className="pt-4">
            <SectionCard title="Audit history">
              <HistoryList entries={p.history} />
            </SectionCard>
          </TabsContent>
        </Tabs>
      </div>
    </>
  )
}

function OverviewPanel({ p }: { p: ValidationProject }) {
  const s = testStats(p)
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <SectionCard title="Project details" className="lg:col-span-2">
        <dl className="grid gap-4 sm:grid-cols-3">
          <Detail label="Project ID">{p.id}</Detail>
          <Detail label="System name">{p.systemName}</Detail>
          <Detail label="Version">{p.version}</Detail>
          <Detail label="Supplier">{p.supplier}</Detail>
          <Detail label="GAMP 5 category">{p.gampCategory}</Detail>
          <Detail label="GxP impact">
            <ImpactBadge value={p.gxpImpact} />
          </Detail>
          <Detail label="System owner">{p.owner}</Detail>
          <Detail label="Validation lead">{p.validationLead}</Detail>
          <Detail label="QA reviewer">{p.qaReviewer}</Detail>
          <Detail label="Business area">{p.department}</Detail>
          <Detail label="Start date">{formatDate(p.startDate)}</Detail>
          <Detail label="Target go-live">{p.status === 'Validated' ? formatDate(p.targetDate) : <DateFlag date={p.targetDate} />}</Detail>
          <Detail label="Linked change control">{p.changeControlId ?? '—'}</Detail>
          <Detail label="Periodic review due">{p.periodicReviewDue ? <DateFlag date={p.periodicReviewDue} warnWithin={90} /> : '—'}</Detail>
          <Detail label="Validation status">
            <ProjectStatusBadge status={p.status} />
          </Detail>
        </dl>
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-muted-foreground">Validation scope</span>
          <p className="text-sm text-pretty">{p.scope}</p>
        </div>
      </SectionCard>
      <SectionCard title="Progress">
        <div className="flex flex-col gap-4">
          <ScoreBar label="Deliverables approved" value={p.documents.filter((d) => d.status === 'Approved').length} max={CSV_DELIVERABLES.length} suffix={` / ${CSV_DELIVERABLES.length}`} />
          <ScoreBar label="Requirement coverage" value={coverage(p)} />
          {s.total > 0 && <ScoreBar label="Tests passed" value={s.pass} max={s.total} suffix={` / ${s.total}`} />}
        </div>
        <dl className="grid grid-cols-2 gap-3">
          <Detail label="Next deliverable">{CSV_DELIVERABLES[currentDeliverable(p)] ?? 'Complete'}</Detail>
          <Detail label="Open deviations">{openDeviations(p).length}</Detail>
          <Detail label="Failed tests">{s.fail}</Detail>
          <Detail label="Blocked tests">{s.blocked}</Detail>
        </dl>
      </SectionCard>
    </div>
  )
}

const docColumns = (onOpen: (t: DeliverableType) => void): DataTableColumn<ValidationDoc>[] => [
  {
    id: 'type',
    header: 'Document type',
    cell: (d) => (
      <button type="button" onClick={() => onOpen(d.type)} className="flex min-w-48 flex-col text-left">
        <span className="text-sm font-medium text-primary hover:underline">{d.type}</span>
        <span className="text-xs text-muted-foreground">{DELIVERABLE_NAMES[d.type]}</span>
      </button>
    ),
  },
  { id: 'docId', header: 'Document ID', cell: (d) => <span className="whitespace-nowrap font-mono text-xs">{d.docId}</span> },
  { id: 'version', header: 'Version', cell: (d) => <span className="text-sm tabular-nums">{d.version}</span> },
  { id: 'author', header: 'Author', cell: (d) => <span className="whitespace-nowrap text-sm">{d.author}</span> },
  { id: 'reviewer', header: 'Reviewer', cell: (d) => <span className="whitespace-nowrap text-sm">{d.reviewer}</span> },
  { id: 'approver', header: 'Approver', cell: (d) => <span className="whitespace-nowrap text-sm">{d.approver}</span> },
  { id: 'updated', header: 'Last updated', cell: (d) => <span className="whitespace-nowrap text-sm tabular-nums">{d.updated ? formatDate(d.updated) : '—'}</span> },
  { id: 'status', header: 'Approval status', cell: (d) => <DocStatusBadge status={d.status} /> },
]

function DocumentsPanel({ p, initialDoc }: { p: ValidationProject; initialDoc?: string }) {
  const [open, setOpen] = useState<DeliverableType>((CSV_DELIVERABLES as readonly string[]).includes(initialDoc ?? '') ? (initialDoc as DeliverableType) : (CSV_DELIVERABLES[Math.min(currentDeliverable(p), CSV_DELIVERABLES.length - 1)] as DeliverableType))
  const doc = p.documents.find((d) => d.type === open) as ValidationDoc
  const linkedReqs = p.requirements.length
  const phaseTests = open === 'IQ' || open === 'OQ' || open === 'PQ' ? p.tests.filter((t) => t.phase === open) : []

  return (
    <div className="flex flex-col gap-6">
      <SectionCard title="Document index" description="All validation deliverables for this project. Select a document to open it.">
        <DataTable caption={`Validation documents for ${p.id}`} columns={docColumns(setOpen)} rows={p.documents} getRowId={(d) => d.type} />
      </SectionCard>

      <div className="flex flex-col gap-4 lg:flex-row">
        <nav aria-label="Validation documents" className="flex gap-1 overflow-x-auto lg:w-52 lg:shrink-0 lg:flex-col">
          {p.documents.map((d) => (
            <button
              key={d.type}
              type="button"
              onClick={() => setOpen(d.type)}
              aria-current={open === d.type ? 'page' : undefined}
              className={cn('flex shrink-0 items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors', open === d.type ? 'bg-primary text-primary-foreground' : 'hover:bg-muted')}
            >
              <span className="flex items-center gap-2">
                <FileText className="size-4" aria-hidden />
                {d.type}
              </span>
              <span className={cn('size-2 rounded-full', d.status === 'Approved' ? 'bg-success' : d.status === 'In review' ? 'bg-warning' : d.status === 'Rejected' ? 'bg-destructive' : 'bg-muted-foreground/40')} aria-label={d.status} />
            </button>
          ))}
        </nav>

        <article className="flex min-w-0 flex-1 flex-col rounded-lg border bg-card">
          <header className="flex flex-wrap items-start justify-between gap-3 border-b p-5">
            <div className="flex flex-col gap-1">
              <span className="font-mono text-xs text-muted-foreground">
                {doc.docId} · version {doc.version}
              </span>
              <h2 className="text-lg font-semibold text-balance">{DELIVERABLE_NAMES[doc.type]}</h2>
              <span className="text-sm text-muted-foreground">
                {p.systemName} v{p.version}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <DocStatusBadge status={doc.status} />
              <Button size="sm" variant="outline" onClick={() => staticNotice(`${doc.type} downloaded`)}>
                <Download data-icon="inline-start" />
                PDF
              </Button>
            </div>
          </header>

          <div className="grid gap-6 p-5 md:grid-cols-[1fr_16rem]">
            <div className="flex flex-col gap-5">
              <section className="flex flex-col gap-2">
                <h3 className="text-sm font-semibold">Contents</h3>
                <ol className="flex flex-col divide-y rounded-md border">
                  {DOC_OUTLINE[doc.type].map((s, i) => (
                    <li key={s} className="flex items-center gap-3 px-3 py-2 text-sm">
                      <span className="w-6 font-mono text-xs text-muted-foreground tabular-nums">{i + 1}.</span>
                      {s}
                    </li>
                  ))}
                </ol>
              </section>
              {(doc.type === 'URS' || doc.type === 'FS' || doc.type === 'DS') && (
                <section className="flex flex-col gap-2">
                  <h3 className="text-sm font-semibold">{doc.type === 'URS' ? 'Requirements in this document' : 'Requirements addressed'}</h3>
                  <p className="text-sm text-muted-foreground">
                    {linkedReqs} requirements. {doc.type === 'URS' ? 'Edit them on the Requirements tab.' : `Each requirement maps to a ${doc.type} section reference.`}
                  </p>
                  <ul className="flex flex-col gap-1.5">
                    {p.requirements.slice(0, 4).map((r) => (
                      <li key={r.id} className="flex gap-3 text-sm">
                        <span className="font-mono text-xs text-muted-foreground">{doc.type === 'URS' ? r.id : r.specRef}</span>
                        <span className="text-pretty">{r.text}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {phaseTests.length > 0 && (
                <section className="flex flex-col gap-2">
                  <h3 className="text-sm font-semibold">Test cases in this protocol</h3>
                  <ul className="flex flex-col divide-y rounded-md border">
                    {phaseTests.map((t) => (
                      <li key={t.id} className="flex items-start justify-between gap-3 px-3 py-2 text-sm">
                        <span className="flex min-w-0 gap-3">
                          <span className="shrink-0 whitespace-nowrap pt-0.5 font-mono text-xs text-muted-foreground">{t.id}</span>
                          <span className="text-pretty">{t.title}</span>
                        </span>
                        <span className="shrink-0">
                          <TestResultBadge result={t.result} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {doc.type === 'Traceability Matrix' && <p className="text-sm text-muted-foreground">The live matrix is on the Traceability tab. Coverage is currently {coverage(p)}%.</p>}
              {doc.type === 'Validation Report' && <p className="text-sm text-muted-foreground">The report summary is on the Validation report tab.</p>}
            </div>

            <aside className="flex flex-col gap-4">
              <dl className="grid gap-3">
                <Detail label="Document type">{doc.type}</Detail>
                <Detail label="Author">{doc.author}</Detail>
                <Detail label="Reviewer">{doc.reviewer}</Detail>
                <Detail label="Approver">{doc.approver}</Detail>
                <Detail label="Approved on">{doc.approvedOn ? formatDate(doc.approvedOn) : '—'}</Detail>
              </dl>
              <div className="flex flex-col gap-2 rounded-md border p-3">
                <span className="text-xs font-medium text-muted-foreground">Signatures</span>
                {(['Author', 'Reviewer', 'Approver'] as const).map((role, i) => {
                  const signed = doc.status === 'Approved' || (doc.status === 'In review' && i === 0)
                  return (
                    <div key={role} className="flex items-center justify-between gap-2 text-sm">
                      <span>{role}</span>
                      {signed ? <StatusBadge tone="success">Signed</StatusBadge> : <StatusBadge tone="neutral">Pending</StatusBadge>}
                    </div>
                  )
                })}
              </div>
              {doc.status !== 'Approved' && (
                <Button variant="outline" onClick={() => staticNotice(`${doc.type} sent for e-signature`)}>
                  <Send data-icon="inline-start" />
                  Route for approval
                </Button>
              )}
            </aside>
          </div>
        </article>
      </div>
    </div>
  )
}

function RequirementsPanel({ p }: { p: ValidationProject }) {
  const result = (id: string) => p.tests.find((t) => t.id === id)?.result
  const cols: DataTableColumn<Requirement>[] = [
    { id: 'id', header: 'Req. ID', cell: (r) => <span className="font-mono text-xs font-medium">{r.id}</span> },
    { id: 'text', header: 'Requirement', cell: (r) => <span className="block min-w-72 max-w-lg text-sm text-pretty">{r.text}</span> },
    { id: 'category', header: 'Category', cell: (r) => <span className="whitespace-nowrap text-sm">{r.category}</span> },
    { id: 'priority', header: 'Priority', cell: (r) => <SeverityBadge value={r.priority} /> },
    { id: 'spec', header: 'Spec. ref.', cell: (r) => <span className="whitespace-nowrap font-mono text-xs">{r.specRef}</span> },
    {
      id: 'tests',
      header: 'Linked tests',
      cell: (r) =>
        r.testIds.length ? (
          <span className="flex min-w-32 flex-wrap gap-1">
            {r.testIds.map((t) => (
              <TestChip key={t} id={t} result={result(t)} />
            ))}
          </span>
        ) : (
          <StatusBadge tone="danger">Not covered</StatusBadge>
        ),
    },
  ]
  return (
    <SectionCard title="Requirements" description={`${p.requirements.length} user requirements from ${p.id}-URS.`} action={<Button size="sm" variant="outline" onClick={() => staticNotice('Requirement added to draft URS')}>Add requirement</Button>}>
      <DataTable caption={`Requirements for ${p.id}`} columns={cols} rows={p.requirements} getRowId={(r) => r.id} />
    </SectionCard>
  )
}

function TestsPanel({ p }: { p: ValidationProject }) {
  const [phase, setPhase] = useState<'All' | 'IQ' | 'OQ' | 'PQ'>('All')
  const [selectedId, setSelectedId] = useState(p.tests.find((t) => t.result === 'Fail')?.id ?? p.tests[0]?.id)
  if (p.tests.length === 0) return <EmptyNote>No test cases yet. Test cases are written once the IQ, OQ and PQ protocols are drafted.</EmptyNote>
  const rows = phase === 'All' ? p.tests : p.tests.filter((t) => t.phase === phase)
  const selected = p.tests.find((t) => t.id === selectedId)

  const cols: DataTableColumn<TestCase>[] = [
    {
      id: 'id',
      header: 'Test ID',
      cell: (t) => (
        <button type="button" onClick={() => setSelectedId(t.id)} aria-pressed={t.id === selectedId} className={cn('font-mono text-xs font-medium underline-offset-4 hover:underline', t.id === selectedId ? 'text-foreground underline' : 'text-primary')}>
          {t.id}
        </button>
      ),
    },
    { id: 'title', header: 'Test case', cell: (t) => <span className="block min-w-56 text-sm">{t.title}</span> },
    { id: 'reqs', header: 'Requirements', cell: (t) => <span className="whitespace-nowrap font-mono text-xs">{t.requirementIds.join(', ') || '—'}</span> },
    { id: 'by', header: 'Executed by', cell: (t) => <span className="whitespace-nowrap text-sm">{t.executedBy ?? '—'}</span> },
    { id: 'on', header: 'Date', cell: (t) => <span className="whitespace-nowrap text-sm tabular-nums">{t.executedOn ? formatDate(t.executedOn) : '—'}</span> },
    { id: 'result', header: 'Result', cell: (t) => <TestResultBadge result={t.result} /> },
  ]

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
      <SectionCard
        title="Test cases"
        action={
          <div role="group" aria-label="Filter by phase" className="flex gap-1">
            {(['All', 'IQ', 'OQ', 'PQ'] as const).map((ph) => (
              <Button key={ph} size="sm" variant={phase === ph ? 'default' : 'outline'} onClick={() => setPhase(ph)} aria-pressed={phase === ph}>
                {ph}
              </Button>
            ))}
          </div>
        }
      >
        <DataTable caption={`Test cases for ${p.id}`} columns={cols} rows={rows} getRowId={(t) => t.id} />
      </SectionCard>

      {selected && (
        <SectionCard title={`Execution · ${selected.id}`} description={selected.title}>
          <dl className="grid gap-3">
            <Detail label="Phase">{selected.phase}</Detail>
            <Detail label="Expected result">{selected.expected}</Detail>
            <Detail label="Actual result">{selected.actual ?? <span className="text-muted-foreground">Not recorded</span>}</Detail>
            <Detail label="Result">
              <TestResultBadge result={selected.result} />
            </Detail>
            <Detail label="Executed by / on">{selected.executedBy ? `${selected.executedBy} · ${formatDate(selected.executedOn as string)}` : '—'}</Detail>
            <Detail label="Linked requirements">{selected.requirementIds.join(', ') || 'Installation check'}</Detail>
          </dl>
          <div className="flex flex-col gap-2">
            <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              Objective evidence <ProposedTag />
            </span>
            {selected.evidence.length ? (
              <ul className="flex flex-col gap-1.5">
                {selected.evidence.map((e) => (
                  <li key={e} className="flex items-center gap-2 rounded-md border px-3 py-2 text-sm">
                    <Paperclip className="size-4 text-muted-foreground" aria-hidden />
                    <span className="truncate font-mono text-xs">{e}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-center gap-2 rounded-md border border-dashed p-4 text-center">
                <Upload className="size-5 text-muted-foreground" aria-hidden />
                <span className="text-xs text-muted-foreground">Screenshots, printouts or logs attached during execution</span>
              </div>
            )}
          </div>
          {selected.result !== 'Pass' && (
            <div className="flex gap-2">
              <Button className="flex-1" onClick={() => staticNotice(`${selected.id} recorded`)}>
                Record result
              </Button>
              <Button variant="outline" onClick={() => staticNotice('Evidence attached')}>
                <Paperclip data-icon="inline-start" />
                Attach
              </Button>
            </div>
          )}
        </SectionCard>
      )}
    </div>
  )
}

function TraceabilityPanel({ p }: { p: ValidationProject }) {
  if (p.tests.length === 0) return <EmptyNote>The traceability matrix is generated once test cases are linked to requirements.</EmptyNote>
  const cellTone = { Pass: 'bg-success/15 text-success', Fail: 'bg-destructive/15 text-destructive', Blocked: 'bg-warning/15 text-warning', 'Not executed': 'bg-muted text-muted-foreground' }
  const short = { Pass: 'P', Fail: 'F', Blocked: 'B', 'Not executed': '–' }
  const linkedTests = p.tests.filter((t) => t.requirementIds.length > 0)
  return (
    <SectionCard title="Requirement-to-test traceability matrix" description={`${coverage(p)}% of requirements are covered by at least one test case.`}>
      <div className="overflow-x-auto rounded-md border">
        <table className="w-full border-collapse text-sm">
          <caption className="sr-only">Traceability matrix for {p.id}</caption>
          <thead>
            <tr className="bg-muted/50">
              <th scope="col" className="sticky left-0 z-10 min-w-64 bg-muted/50 px-3 py-2 text-left font-medium">
                Requirement
              </th>
              {linkedTests.map((t) => (
                <th key={t.id} scope="col" className="px-2 py-2 text-center font-mono text-xs font-medium">
                  {t.id}
                </th>
              ))}
              <th scope="col" className="px-3 py-2 text-left font-medium">
                Coverage
              </th>
            </tr>
          </thead>
          <tbody>
            {p.requirements.map((r) => (
              <tr key={r.id} className="border-t">
                <th scope="row" className="sticky left-0 z-10 bg-card px-3 py-2 text-left font-normal">
                  <span className="flex flex-col">
                    <span className="font-mono text-xs font-medium">{r.id}</span>
                    <span className="line-clamp-1 text-xs text-muted-foreground">{r.text}</span>
                  </span>
                </th>
                {linkedTests.map((t) => {
                  const linked = r.testIds.includes(t.id)
                  return (
                    <td key={t.id} className="px-2 py-2 text-center">
                      {linked ? (
                        <span className={cn('inline-flex size-7 items-center justify-center rounded text-xs font-semibold', cellTone[t.result])} title={t.result}>
                          {short[t.result]}
                          <span className="sr-only">{t.result}</span>
                        </span>
                      ) : (
                        <span className="sr-only">Not linked</span>
                      )}
                    </td>
                  )
                })}
                <td className="px-3 py-2">{r.testIds.length ? <StatusBadge tone="success">Covered</StatusBadge> : <StatusBadge tone="danger">Gap</StatusBadge>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">P = pass · F = fail · B = blocked · – = not executed. IQ tests without requirement links are not shown.</p>
    </SectionCard>
  )
}

function DeviationsPanel({ p }: { p: ValidationProject }) {
  if (p.deviations.length === 0) return <EmptyNote>No validation deviations raised for this project.</EmptyNote>
  return (
    <div className="flex flex-col gap-4">
      {p.deviations.map((d) => (
        <SectionCard key={d.id} title={<span className="font-mono text-sm">{d.id}</span>} action={<DeviationStatusBadge status={d.status} />}>
          <p className="text-sm text-pretty">{d.description}</p>
          <dl className="grid gap-4 sm:grid-cols-5">
            <Detail label="Test case">{d.testId}</Detail>
            <Detail label="Severity">
              <SeverityBadge value={d.severity} />
            </Detail>
            <Detail label="Owner">{d.owner}</Detail>
            <Detail label="Raised">{formatDate(d.raisedOn)}</Detail>
            <Detail label="Linked CAPA">{d.capaId ?? '—'}</Detail>
          </dl>
          {d.resolution && (
            <div className="flex flex-col gap-1 rounded-md bg-muted/50 p-3">
              <span className="text-xs font-medium text-muted-foreground">Resolution</span>
              <p className="text-sm">{d.resolution}</p>
            </div>
          )}
        </SectionCard>
      ))}
    </div>
  )
}

function ReportPanel({ p }: { p: ValidationProject }) {
  const s = testStats(p)
  const devs = openDeviations(p)
  const ready = p.status === 'Validated'
  return (
    <article className="flex flex-col rounded-lg border bg-card">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b p-5">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-xs text-muted-foreground">{p.id}-VSR</span>
          <h2 className="text-lg font-semibold">Validation summary report</h2>
          <span className="text-sm text-muted-foreground">
            {p.systemName} v{p.version} · {p.gampCategory}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge tone={ready ? 'success' : 'warning'}>{ready ? 'Approved' : 'Draft'}</StatusBadge>
          <Button size="sm" variant="outline" onClick={() => staticNotice('Report exported')}>
            <Download data-icon="inline-start" />
            Export
          </Button>
        </div>
      </header>
      <div className="flex flex-col gap-6 p-5">
        <section className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold">1. Deliverable status</h3>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {p.documents.map((d) => (
              <li key={d.type} className="flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-sm">
                {d.type}
                <DocStatusBadge status={d.status} />
              </li>
            ))}
          </ul>
        </section>
        <section className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold">2. Test execution summary</h3>
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {[
              ['Total', s.total],
              ['Passed', s.pass],
              ['Failed', s.fail],
              ['Blocked', s.blocked],
              ['Not executed', s.pending],
            ].map(([k, v]) => (
              <div key={k} className="flex flex-col rounded-md border p-3">
                <dt className="text-xs text-muted-foreground">{k}</dt>
                <dd className="text-xl font-semibold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold">3. Requirement coverage</h3>
          <ScoreBar label="Requirements covered by at least one test" value={coverage(p)} />
        </section>
        <section className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold">4. Deviations</h3>
          <p className="text-sm text-muted-foreground">
            {p.deviations.length} raised, {devs.length} open.{' '}
            {devs.length > 0 ? 'Open deviations must be closed or justified before release.' : 'All deviations are closed.'}
          </p>
        </section>
        <section className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold">5. Conclusion</h3>
          <p className={cn('rounded-md border p-3 text-sm text-pretty', ready ? 'border-success/40 bg-success/5' : 'border-warning/40 bg-warning/5')}>
            {ready
              ? `${p.systemName} v${p.version} has been validated for its intended use and is released for GxP operation. Periodic review is due ${p.periodicReviewDue ? formatDate(p.periodicReviewDue) : 'per schedule'}.`
              : `Validation of ${p.systemName} v${p.version} is not complete. ${CSV_DELIVERABLES.length - p.documents.filter((d) => d.status === 'Approved').length} deliverables remain unapproved and ${s.fail + s.blocked + s.pending} test cases are not passed. The system is not released for GxP use.`}
          </p>
        </section>
        <section className="grid gap-3 sm:grid-cols-3">
          {[
            ['Prepared by', p.validationLead],
            ['Reviewed by', p.owner],
            ['Approved by (QA)', p.qaReviewer],
          ].map(([role, name]) => (
            <div key={role} className="flex flex-col gap-1 rounded-md border p-3">
              <span className="text-xs text-muted-foreground">{role}</span>
              <span className="text-sm font-medium">{name}</span>
              <span className="text-xs text-muted-foreground">{ready ? `Signed ${formatDate(p.targetDate)}` : 'Signature pending'}</span>
            </div>
          ))}
        </section>
      </div>
    </article>
  )
}
