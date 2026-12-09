'use client'

import Link from 'next/link'
import { cn } from '@/lib/utils'
import { ModuleSubnav, StageTimeline, ToneBadge, type StatusTone } from '@/components/ilcp/ops/ops-shared'
import { CSV_DELIVERABLES, currentDeliverable, type DeviationStatus, type DocStatus, type ProjectStatus, type TestResult, type ValidationProject } from '@/lib/csv-data'

const projectTones: Record<ProjectStatus, StatusTone> = { Planning: 'neutral', Specification: 'info', Qualification: 'info', Reporting: 'warning', Validated: 'success', 'On hold': 'danger' }
const docTones: Record<DocStatus, StatusTone> = { 'Not started': 'neutral', Draft: 'neutral', 'In review': 'warning', Approved: 'success', Rejected: 'danger' }
const testTones: Record<TestResult, StatusTone> = { Pass: 'success', Fail: 'danger', Blocked: 'warning', 'Not executed': 'neutral' }
const devTones: Record<DeviationStatus, StatusTone> = { Open: 'danger', 'Under investigation': 'warning', Closed: 'success' }
const severityTones: Record<'Critical' | 'Major' | 'Minor', StatusTone> = { Critical: 'danger', Major: 'warning', Minor: 'neutral' }
const impactTones: Record<'High' | 'Medium' | 'Low', StatusTone> = { High: 'danger', Medium: 'warning', Low: 'neutral' }

export const ProjectStatusBadge = ({ status }: { status: ProjectStatus }) => <ToneBadge value={status} tones={projectTones} />
export const DocStatusBadge = ({ status }: { status: DocStatus }) => <ToneBadge value={status} tones={docTones} />
export const TestResultBadge = ({ result }: { result: TestResult }) => <ToneBadge value={result} tones={testTones} />
export const DeviationStatusBadge = ({ status }: { status: DeviationStatus }) => <ToneBadge value={status} tones={devTones} />
export const SeverityBadge = ({ value }: { value: 'Critical' | 'Major' | 'Minor' }) => <ToneBadge value={value} tones={severityTones} />
export const ImpactBadge = ({ value }: { value: 'High' | 'Medium' | 'Low' }) => <ToneBadge value={value} tones={impactTones} />

export function CsvSubnav() {
  return (
    <ModuleSubnav
      label="Computer system validation"
      items={[
        { href: '/csv', label: 'Dashboard' },
        { href: '/csv/register', label: 'Project register' },
        { href: '/csv/requirements', label: 'Requirements register' },
        { href: '/csv/deviations', label: 'Validation deviations' },
        { href: '/csv/new', label: 'Create project' },
      ]}
    />
  )
}

export function CsvLifecycle({ project: p }: { project: ValidationProject }) {
  const dates = p.documents.map((d) => d.approvedOn ?? d.updated)
  return <StageTimeline stages={CSV_DELIVERABLES} current={currentDeliverable(p)} dates={dates} terminated={p.status === 'On hold'} label={`Validation lifecycle for ${p.id}`} />
}

const chipTones: Record<TestResult, string> = {
  Pass: 'border-success/40 bg-success/10 text-success',
  Fail: 'border-destructive/40 bg-destructive/10 text-destructive',
  Blocked: 'border-warning/40 bg-warning/10 text-warning',
  'Not executed': 'border-border text-muted-foreground',
}

export function TestChip({ id, result }: { id: string; result?: TestResult }) {
  return (
    <span className={cn('rounded border px-1.5 py-px font-mono text-[11px]', chipTones[result ?? 'Not executed'])}>
      {id}
      <span className="sr-only">: {result ?? 'Not executed'}</span>
    </span>
  )
}

export function ProjectIdLink({ id, tab }: { id: string; tab?: string }) {
  return (
    <Link href={`/csv/${id}${tab ? `?tab=${tab}` : ''}`} className="font-mono text-xs font-medium text-primary underline-offset-4 hover:underline">
      {id}
    </Link>
  )
}
