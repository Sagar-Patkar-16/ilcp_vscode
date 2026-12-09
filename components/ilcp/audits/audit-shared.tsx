'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Sparkles } from 'lucide-react'
import { StatusBadge, type StatusTone } from '@/components/ilcp/status-badge'
import { WorkflowTimeline, type TimelineStep } from '@/components/ilcp/workflow-timeline'
import { cn } from '@/lib/utils'
import { daysUntil, formatDate } from '@/lib/format'
import {
  AUDIT_STAGES,
  SUITE_AUDIT_TYPES,
  auditFindings,
  checklistProgress,
  isFindingOverdue,
  stageIndex,
  type Audit,
  type AuditStatus,
  type AuditType,
  type Compliance,
  type Finding,
  type FindingSeverity,
  type FindingStatus,
  type LinkedRecord,
  linkedHref,
} from '@/lib/audit-data'

export { Detail, ProposedTag, SectionCard, staticNotice } from '@/components/ilcp/samples/sample-shared'

const statusClasses: Record<AuditStatus, string> = {
  Planned: 'border-border bg-muted text-foreground',
  'Checklist ready': 'border-primary/25 bg-primary/10 text-primary',
  'In progress': 'border-info/25 bg-info/10 text-info',
  'Findings recorded': 'border-warning/30 bg-warning/10 text-warning',
  'CAPA follow-up': 'border-warning/30 bg-warning/10 text-warning',
  Closed: 'border-success/25 bg-success/10 text-success',
}

export function AuditStatusBadge({ status }: { status: AuditStatus }) {
  return (
    <StatusBadge className={statusClasses[status]}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {status}
    </StatusBadge>
  )
}

export const typeClasses: Record<AuditType, string> = {
  Internal: 'border-primary/25 bg-primary/10 text-primary',
  External: 'border-info/25 bg-info/10 text-info',
  Regulatory: 'border-destructive/25 bg-destructive/10 text-destructive',
  Supplier: 'border-warning/30 bg-warning/10 text-warning',
  Customer: 'border-success/25 bg-success/10 text-success',
}

export function AuditTypeBadge({ type }: { type: AuditType }) {
  const suite = (SUITE_AUDIT_TYPES as readonly string[]).includes(type)
  return (
    <StatusBadge className={cn(typeClasses[type], suite && 'border-dashed')}>
      {type}
      {suite && <span className="sr-only"> (product-suite category)</span>}
    </StatusBadge>
  )
}

const severityClasses: Record<FindingSeverity, string> = {
  Critical: 'border-destructive bg-destructive text-white',
  Major: 'border-destructive/30 bg-destructive/10 text-destructive',
  Minor: 'border-warning/30 bg-warning/10 text-warning',
  Observation: 'border-info/25 bg-info/10 text-info',
}

export const severityBar: Record<FindingSeverity, string> = {
  Critical: 'bg-destructive',
  Major: 'bg-destructive/60',
  Minor: 'bg-warning',
  Observation: 'bg-info',
}

export function SeverityBadge({ severity }: { severity: FindingSeverity }) {
  return (
    <StatusBadge className={severityClasses[severity]}>
      <span aria-hidden className={cn('size-1.5 rotate-45', severity === 'Critical' ? 'bg-white' : 'bg-current')} />
      {severity}
    </StatusBadge>
  )
}

const complianceTones: Record<Compliance, StatusTone> = {
  Compliant: 'success',
  'Partially compliant': 'warning',
  'Non-compliant': 'danger',
  'Not applicable': 'neutral',
  'Not assessed': 'neutral',
}

export const complianceDot: Record<Compliance, string> = {
  Compliant: 'bg-success',
  'Partially compliant': 'bg-warning',
  'Non-compliant': 'bg-destructive',
  'Not applicable': 'bg-muted-foreground/40',
  'Not assessed': 'border border-dashed border-muted-foreground bg-transparent',
}

export function ComplianceBadge({ compliance }: { compliance: Compliance }) {
  return <StatusBadge tone={complianceTones[compliance]}>{compliance}</StatusBadge>
}

const findingTones: Record<FindingStatus, StatusTone> = { Open: 'danger', 'CAPA in progress': 'warning', Closed: 'success' }
export function FindingStatusBadge({ status }: { status: FindingStatus }) {
  return <StatusBadge tone={findingTones[status]}>{status}</StatusBadge>
}

export function LinkedRecordLink({ linked }: { linked?: LinkedRecord }) {
  if (!linked) return <span className="text-xs text-muted-foreground">Not linked</span>
  return (
    <span className="flex flex-col">
      <Link href={linkedHref(linked)} className="font-mono text-xs font-medium text-primary underline-offset-4 hover:underline">
        {linked.id}
      </Link>
      <span className="text-xs text-muted-foreground">
        {linked.type} · {linked.status}
      </span>
    </span>
  )
}

export function TargetDate({ finding }: { finding: Finding }) {
  const overdue = isFindingOverdue(finding)
  const days = daysUntil(finding.targetDate)
  return (
    <span className={cn('flex flex-col', overdue && 'font-medium text-destructive')}>
      {formatDate(finding.targetDate)}
      {overdue && <span className="text-xs font-normal">Overdue by {-days} {-days === 1 ? 'day' : 'days'}</span>}
    </span>
  )
}

export function AuditWorkflow({ audit }: { audit: Audit }) {
  const current = audit.status === 'Closed' ? AUDIT_STAGES.length : stageIndex(audit.status)
  const steps: TimelineStep[] = AUDIT_STAGES.map((stage, index) => ({
    label: stage,
    state: index < current ? 'complete' : index === current ? 'current' : 'upcoming',
    date: index <= current ? audit.timeline.find((t) => t.stage === stage)?.at : undefined,
  }))
  return <WorkflowTimeline steps={steps} label={`Workflow for ${audit.id}`} />
}

export function ReadinessScore({ value, size = 'md' }: { value: number; size?: 'sm' | 'md' }) {
  const tone = value >= 80 ? 'text-success' : value >= 65 ? 'text-warning' : 'text-destructive'
  const r = 15.9155
  return (
    <span className="inline-flex items-center gap-2">
      <svg viewBox="0 0 36 36" className={size === 'sm' ? 'size-8' : 'size-12'} role="img" aria-label={`Audit readiness ${value} out of 100 (illustrative)`}>
        <circle cx="18" cy="18" r={r} fill="none" className="stroke-muted" strokeWidth="3.5" />
        <circle cx="18" cy="18" r={r} fill="none" className={cn('stroke-current', tone)} strokeWidth="3.5" strokeDasharray={`${value} 100`} strokeLinecap="round" transform="rotate(-90 18 18)" />
        <text x="18" y="21.5" textAnchor="middle" className="fill-foreground text-[10px] font-semibold">
          {value}
        </text>
      </svg>
    </span>
  )
}

export function IllustrativeTag() {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-dashed border-primary/40 px-1.5 py-px text-[10px] font-medium uppercase tracking-wide text-primary">
      <Sparkles className="size-2.5" aria-hidden />
      AI · illustrative
    </span>
  )
}

const subnav = [
  { href: '/audits', label: 'Dashboard' },
  { href: '/audits/plan', label: 'Calendar & plan' },
  { href: '/audits/register', label: 'Audit register' },
  { href: '/audits/findings', label: 'Findings' },
  { href: '/audits/history', label: 'History' },
  { href: '/audits/new', label: 'Create audit' },
]

export function AuditSubnav() {
  const pathname = usePathname()
  return (
    <nav aria-label="Audit management" className="mb-6 flex gap-1 overflow-x-auto border-b">
      {subnav.map((item) => {
        const active = pathname === item.href
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={cn('-mb-px shrink-0 border-b-2 px-3 py-2 text-sm font-medium transition-colors', active ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground')}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}

export function AuditSummaryPanel({ audit }: { audit: Audit }) {
  const list = auditFindings(audit.id)
  const open = list.filter((f) => f.status !== 'Closed').length
  const progress = checklistProgress(audit)
  const items: [string, React.ReactNode][] = [
    ['Department / site', `${audit.department} · ${audit.site}`],
    ['Planned dates', `${formatDate(audit.plannedStart)} – ${formatDate(audit.plannedEnd)}`],
    ['Lead auditor', audit.leadAuditor],
    ['Auditee', audit.auditee],
    ['Standard', audit.standard],
    ['Checklist', progress.total ? `${progress.assessed} of ${progress.total} assessed` : 'Not created'],
    ['Findings', `${list.length} total · ${open} open`],
    ['Closure date', audit.closureDate ? formatDate(audit.closureDate) : <span key="c" className="text-muted-foreground">Open</span>],
  ]
  return (
    <section aria-label="Audit summary" className="mb-6 flex flex-col gap-5 rounded-xl border bg-card p-5 md:flex-row">
      <div className="flex shrink-0 items-center gap-4 md:flex-col md:items-start md:border-r md:pr-6">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs text-muted-foreground">Audit ID</span>
          <span className="font-mono text-xl font-semibold tracking-tight text-foreground">{audit.id}</span>
          <div className="flex flex-wrap gap-1.5">
            <AuditTypeBadge type={audit.type} />
            <AuditStatusBadge status={audit.status} />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ReadinessScore value={audit.readiness} />
          <span className="flex flex-col gap-1 text-xs text-muted-foreground">
            Readiness
            <IllustrativeTag />
          </span>
        </div>
      </div>
      <dl className="grid flex-1 grid-cols-2 gap-x-6 gap-y-4 lg:grid-cols-4">
        {items.map(([label, value]) => (
          <div key={label} className="flex min-w-0 flex-col gap-1">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="text-sm text-foreground text-pretty">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
