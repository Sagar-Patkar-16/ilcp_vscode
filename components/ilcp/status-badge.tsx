import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { ModuleStatus } from '@/lib/navigation'
import type { CapaStatus, ChangeStatus, DeviationStatus, DocumentStatus, EventStatus, ImpactLevel, RiskLevel, RiskStatus, Severity, TaskPriority } from '@/lib/types'

export type StatusTone = 'neutral' | 'info' | 'warning' | 'success' | 'danger'

const toneClasses: Record<StatusTone, string> = {
  neutral: 'border-border bg-muted text-muted-foreground',
  info: 'border-info/25 bg-info/10 text-info',
  warning: 'border-warning/30 bg-warning/10 text-warning',
  success: 'border-success/25 bg-success/10 text-success',
  danger: 'border-destructive/25 bg-destructive/10 text-destructive',
}

export function StatusBadge({ tone = 'neutral', children, className }: { tone?: StatusTone; children: React.ReactNode; className?: string }) {
  return (
    <Badge variant="outline" className={cn(toneClasses[tone], className)}>
      {children}
    </Badge>
  )
}

const deviationTones: Record<DeviationStatus, StatusTone> = {
  Draft: 'neutral',
  Submitted: 'info',
  'Under investigation': 'info',
  'QA review': 'warning',
  Closed: 'success',
  Cancelled: 'neutral',
}

export function DeviationStatusBadge({ status }: { status: DeviationStatus }) {
  return <StatusBadge tone={deviationTones[status]}>{status}</StatusBadge>
}

const capaTones: Record<CapaStatus, StatusTone> = {
  Draft: 'neutral',
  'Plan approval': 'warning',
  Implementation: 'info',
  'Effectiveness check': 'warning',
  Closed: 'success',
  Cancelled: 'neutral',
}

export function CapaStatusBadge({ status }: { status: CapaStatus }) {
  return <StatusBadge tone={capaTones[status]}>{status}</StatusBadge>
}

const changeTones: Record<ChangeStatus, StatusTone> = {
  Draft: 'neutral',
  'Impact assessment': 'info',
  Approval: 'warning',
  Implementation: 'info',
  'Closure review': 'warning',
  Closed: 'success',
  Rejected: 'danger',
  Cancelled: 'neutral',
}

export function ChangeStatusBadge({ status }: { status: ChangeStatus }) {
  return <StatusBadge tone={changeTones[status]}>{status}</StatusBadge>
}

const riskTones: Record<RiskStatus, StatusTone> = {
  Draft: 'neutral',
  'Risk analysis': 'info',
  'QA review': 'warning',
  Effective: 'success',
  Retired: 'neutral',
  Cancelled: 'neutral',
}

export function RiskStatusBadge({ status }: { status: RiskStatus }) {
  return <StatusBadge tone={riskTones[status]}>{status}</StatusBadge>
}

const eventTones: Record<EventStatus, StatusTone> = {
  Reported: 'neutral',
  Triage: 'info',
  Investigation: 'info',
  'QA review': 'warning',
  Closed: 'success',
  Escalated: 'warning',
  Cancelled: 'neutral',
}

export function EventStatusBadge({ status }: { status: EventStatus }) {
  return <StatusBadge tone={eventTones[status]}>{status}</StatusBadge>
}

const documentTones: Record<DocumentStatus, StatusTone> = {
  Draft: 'neutral',
  'In review': 'info',
  Approval: 'warning',
  Approved: 'info',
  Effective: 'success',
  Obsolete: 'neutral',
  Cancelled: 'neutral',
}

export function DocumentStatusBadge({ status }: { status: DocumentStatus }) {
  return <StatusBadge tone={documentTones[status]}>{status}</StatusBadge>
}

const riskLevelTones: Record<RiskLevel, StatusTone> = { High: 'danger', Medium: 'warning', Low: 'success' }

export function RiskLevelBadge({ level, rpn }: { level?: RiskLevel; rpn?: number }) {
  if (!level) return <StatusBadge>Not scored</StatusBadge>
  return (
    <StatusBadge tone={riskLevelTones[level]}>
      {rpn !== undefined && <span className="tabular-nums">{rpn}</span>}
      {rpn !== undefined ? ' · ' : ''}
      {level}
    </StatusBadge>
  )
}

const impactTones: Record<ImpactLevel, StatusTone> = { High: 'danger', Medium: 'warning', Low: 'info', None: 'neutral' }

export function ImpactBadge({ level }: { level?: ImpactLevel }) {
  return level ? <StatusBadge tone={impactTones[level]}>{level} impact</StatusBadge> : <StatusBadge>Pending</StatusBadge>
}

const severityTones: Record<Severity, StatusTone> = { Critical: 'danger', Major: 'warning', Minor: 'neutral' }

export function SeverityBadge({ severity }: { severity?: Severity }) {
  if (!severity) return <StatusBadge tone="neutral">Not classified</StatusBadge>
  return <StatusBadge tone={severityTones[severity]}>{severity}</StatusBadge>
}

const priorityTones: Record<TaskPriority, StatusTone> = { High: 'danger', Medium: 'warning', Low: 'neutral' }

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return <StatusBadge tone={priorityTones[priority]}>{priority} priority</StatusBadge>
}

export function ModuleStatusBadge({ status, className }: { status: ModuleStatus; className?: string }) {
  return status === 'available' ? (
    <StatusBadge tone="success" className={className}>
      Demo data
    </StatusBadge>
  ) : (
    <StatusBadge tone="neutral" className={className}>
      Planned
    </StatusBadge>
  )
}
