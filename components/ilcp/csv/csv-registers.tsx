'use client'

import { OpsRegister, type RegisterFilter, type RegisterView } from '@/components/ilcp/ops/ops-register'
import { CsvSubnav, DeviationStatusBadge, ImpactBadge, ProjectIdLink, ProjectStatusBadge, SeverityBadge, TestChip } from '@/components/ilcp/csv/csv-ui'
import { StatusBadge } from '@/components/ilcp/status-badge'
import type { DataTableColumn } from '@/components/ilcp/data-table'
import { CSV_DELIVERABLES, GAMP_CATEGORIES, GXP_IMPACT, PROJECT_STATUSES, REQ_CATEGORIES, currentDeliverable, openDeviations, projects, testStats, type CsvDeviation, type Requirement, type ValidationProject } from '@/lib/csv-data'
import { formatDate } from '@/lib/format'

const projectColumns: DataTableColumn<ValidationProject>[] = [
  { id: 'id', header: 'Project ID', sortValue: (p) => p.id, cell: (p) => <ProjectIdLink id={p.id} /> },
  {
    id: 'system',
    header: 'System / version',
    sortValue: (p) => p.systemName,
    cell: (p) => (
      <span className="flex min-w-44 flex-col">
        <span className="text-sm font-medium">{p.systemName}</span>
        <span className="text-xs text-muted-foreground">
          v{p.version} · {p.supplier}
        </span>
      </span>
    ),
  },
  { id: 'gamp', header: 'GAMP category', sortValue: (p) => p.gampCategory, cell: (p) => <span className="whitespace-nowrap text-sm">{p.gampCategory}</span> },
  { id: 'impact', header: 'GxP impact', sortValue: (p) => p.gxpImpact, cell: (p) => <ImpactBadge value={p.gxpImpact} /> },
  {
    id: 'owner',
    header: 'Owner / lead',
    sortValue: (p) => p.owner,
    cell: (p) => (
      <span className="flex min-w-32 flex-col text-sm">
        <span>{p.owner}</span>
        <span className="text-xs text-muted-foreground">{p.validationLead}</span>
      </span>
    ),
  },
  { id: 'deliverable', header: 'Current deliverable', sortValue: (p) => currentDeliverable(p), cell: (p) => <span className="whitespace-nowrap text-sm">{CSV_DELIVERABLES[currentDeliverable(p)] ?? 'Complete'}</span> },
  {
    id: 'tests',
    header: 'Tests passed',
    sortValue: (p) => testStats(p).pass,
    cell: (p) => {
      const s = testStats(p)
      return <span className="text-sm tabular-nums">{s.total ? `${s.pass} / ${s.total}` : '—'}</span>
    },
  },
  { id: 'devs', header: 'Open deviations', sortValue: (p) => openDeviations(p).length, cell: (p) => <span className="text-sm tabular-nums">{openDeviations(p).length}</span> },
  { id: 'target', header: 'Target date', sortValue: (p) => p.targetDate, cell: (p) => <span className="whitespace-nowrap text-sm tabular-nums">{formatDate(p.targetDate)}</span> },
  { id: 'status', header: 'Validation status', sortValue: (p) => p.status, cell: (p) => <ProjectStatusBadge status={p.status} /> },
]

const projectViews: Record<string, RegisterView<ValidationProject>> = {
  active: { label: 'Active projects', match: (p) => p.status !== 'Validated' },
  validated: { label: 'Validated', match: (p) => p.status === 'Validated' },
  qualification: { label: 'In qualification', match: (p) => p.status === 'Qualification' },
  review: { label: 'Documents in review', match: (p) => p.documents.some((d) => d.status === 'In review') },
  hold: { label: 'On hold', match: (p) => p.status === 'On hold' },
}

export function CsvProjectRegister({ initialView }: { initialView?: string }) {
  return (
    <OpsRegister
      breadcrumbs={[{ label: 'Computer system validation', href: '/csv' }, { label: 'Project register' }]}
      eyebrow="Advanced modules"
      title="Validation project register"
      description="All computerised system validation projects with GAMP category, current deliverable, test progress and validation status."
      subnav={<CsvSubnav />}
      newHref="/csv/new"
      newLabel="Create project"
      rows={projects}
      columns={projectColumns}
      getRowId={(p) => p.id}
      searchText={(p) => [p.id, p.systemName, p.supplier, p.owner, p.validationLead]}
      searchPlaceholder="Search ID, system, supplier or owner"
      filters={[
        { id: 'status', label: 'Statuses', options: PROJECT_STATUSES, get: (p) => p.status },
        { id: 'gamp', label: 'GAMP categories', options: GAMP_CATEGORIES, get: (p) => p.gampCategory },
        { id: 'impact', label: 'GxP impact', options: GXP_IMPACT, get: (p) => p.gxpImpact },
      ]}
      views={projectViews}
      initialView={initialView}
      defaultSort={{ id: 'id', direction: 'desc' }}
      noun="projects"
    />
  )
}

type ReqRow = Requirement & { project: ValidationProject; key: string }
const reqRows: ReqRow[] = projects.flatMap((p) => p.requirements.map((r) => ({ ...r, project: p, key: `${p.id}-${r.id}` })))
const testResult = (p: ValidationProject, id: string) => p.tests.find((t) => t.id === id)?.result

const reqColumns: DataTableColumn<ReqRow>[] = [
  { id: 'project', header: 'Project', sortValue: (r) => r.project.id, cell: (r) => <ProjectIdLink id={r.project.id} tab="requirements" /> },
  { id: 'id', header: 'Req. ID', sortValue: (r) => r.id, cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
  { id: 'text', header: 'Requirement', cell: (r) => <span className="block min-w-72 max-w-md text-sm">{r.text}</span> },
  { id: 'category', header: 'Category', sortValue: (r) => r.category, cell: (r) => <span className="whitespace-nowrap text-sm">{r.category}</span> },
  { id: 'priority', header: 'Priority', sortValue: (r) => r.priority, cell: (r) => <SeverityBadge value={r.priority} /> },
  { id: 'spec', header: 'Spec. ref.', cell: (r) => <span className="whitespace-nowrap font-mono text-xs">{r.specRef}</span> },
  {
    id: 'tests',
    header: 'Linked tests',
    cell: (r) =>
      r.testIds.length ? (
        <span className="flex min-w-32 flex-wrap gap-1">
          {r.testIds.map((t) => (
            <TestChip key={t} id={t} result={testResult(r.project, t)} />
          ))}
        </span>
      ) : (
        <StatusBadge tone="danger">Not covered</StatusBadge>
      ),
  },
]

export function CsvRequirementsRegister() {
  return (
    <OpsRegister
      breadcrumbs={[{ label: 'Computer system validation', href: '/csv' }, { label: 'Requirements register' }]}
      eyebrow="Advanced modules"
      title="Requirements register"
      description="User requirements across all validation projects, with specification references and linked test cases."
      subnav={<CsvSubnav />}
      newHref="/csv/new"
      newLabel="Create project"
      rows={reqRows}
      columns={reqColumns}
      getRowId={(r) => r.key}
      searchText={(r) => [r.id, r.text, r.project.id, r.project.systemName, r.specRef]}
      searchPlaceholder="Search requirement text, ID or project"
      filters={[
        { id: 'project', label: 'Projects', options: projects.map((p) => p.id), get: (r) => r.project.id },
        { id: 'category', label: 'Categories', options: REQ_CATEGORIES, get: (r) => r.category },
        { id: 'priority', label: 'Priorities', options: ['Critical', 'Major', 'Minor'], get: (r) => r.priority },
      ]}
      views={{ uncovered: { label: 'Not covered by a test', match: (r) => r.testIds.length === 0 } }}
      defaultSort={{ id: 'project', direction: 'asc' }}
      noun="requirements"
    />
  )
}

type DevRow = CsvDeviation & { project: ValidationProject }
const devRows: DevRow[] = projects.flatMap((p) => p.deviations.map((d) => ({ ...d, project: p })))

const devColumns: DataTableColumn<DevRow>[] = [
  { id: 'id', header: 'Deviation ID', sortValue: (d) => d.id, cell: (d) => <span className="font-mono text-xs font-medium">{d.id}</span> },
  { id: 'project', header: 'Project', sortValue: (d) => d.project.id, cell: (d) => <ProjectIdLink id={d.project.id} tab="deviations" /> },
  { id: 'test', header: 'Test case', cell: (d) => <span className="font-mono text-xs">{d.testId}</span> },
  { id: 'desc', header: 'Description', cell: (d) => <span className="block min-w-72 max-w-md text-sm">{d.description}</span> },
  { id: 'severity', header: 'Severity', sortValue: (d) => d.severity, cell: (d) => <SeverityBadge value={d.severity} /> },
  { id: 'owner', header: 'Owner', sortValue: (d) => d.owner, cell: (d) => <span className="whitespace-nowrap text-sm">{d.owner}</span> },
  { id: 'raised', header: 'Raised', sortValue: (d) => d.raisedOn, cell: (d) => <span className="whitespace-nowrap text-sm tabular-nums">{formatDate(d.raisedOn)}</span> },
  { id: 'capa', header: 'CAPA', cell: (d) => (d.capaId ? <span className="font-mono text-xs">{d.capaId}</span> : <span className="text-sm text-muted-foreground">—</span>) },
  { id: 'status', header: 'Status', sortValue: (d) => d.status, cell: (d) => <DeviationStatusBadge status={d.status} /> },
]

const devFilters: RegisterFilter<DevRow>[] = [
  { id: 'status', label: 'Statuses', options: ['Open', 'Under investigation', 'Closed'], get: (d) => d.status },
  { id: 'severity', label: 'Severities', options: ['Critical', 'Major', 'Minor'], get: (d) => d.severity },
]

export function CsvDeviationList() {
  return (
    <OpsRegister
      breadcrumbs={[{ label: 'Computer system validation', href: '/csv' }, { label: 'Validation deviations' }]}
      eyebrow="Advanced modules"
      title="Validation deviations"
      description="Deviations raised during IQ, OQ and PQ execution, with severity, owner and linked CAPA."
      subnav={<CsvSubnav />}
      newHref="/csv/new"
      newLabel="Create project"
      rows={devRows}
      columns={devColumns}
      getRowId={(d) => d.id}
      searchText={(d) => [d.id, d.description, d.project.id, d.project.systemName, d.testId]}
      searchPlaceholder="Search deviation, project or test"
      filters={devFilters}
      views={{ open: { label: 'Open', match: (d) => d.status !== 'Closed' } }}
      defaultSort={{ id: 'raised', direction: 'desc' }}
      noun="deviations"
    />
  )
}
