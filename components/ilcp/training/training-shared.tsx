// 'use client'

// import Link from 'next/link'
// import { usePathname } from 'next/navigation'
// import { AlertTriangle } from 'lucide-react'
// import { StatusBadge, type StatusTone } from '@/components/ilcp/status-badge'
// import { WorkflowTimeline, type TimelineStep } from '@/components/ilcp/workflow-timeline'
// import { cn } from '@/lib/utils'
// import { daysUntil, formatDate } from '@/lib/format'
// import {
//   TRAINING_STAGES,
//   isAssigneeOverdue,
//   stageOf,
//   type Assignee,
//   type AssigneeStatus,
//   type CompetencyStatus,
//   type CompletionStatus,
//   type Training,
// } from '@/lib/training-data'

// export { Detail, ProgressBar, ProposedTag, SectionCard, staticNotice } from '@/components/ilcp/samples/sample-shared'

// const assigneeTones: Record<AssigneeStatus, StatusTone> = {
//   Assigned: 'neutral',
//   'In training': 'info',
//   Acknowledged: 'info',
//   Failed: 'danger',
//   'Under review': 'warning',
//   Qualified: 'success',
// }

// export function AssigneeStatusBadge({ status }: { status: AssigneeStatus }) {
//   return <StatusBadge tone={assigneeTones[status]}>{status}</StatusBadge>
// }

// const completionTones: Record<CompletionStatus, StatusTone> = {
//   'Not started': 'neutral',
//   'In progress': 'info',
//   'Retake required': 'danger',
//   'Under review': 'warning',
//   Completed: 'success',
//   Overdue: 'danger',
// }

// export function CompletionBadge({ status }: { status: CompletionStatus }) {
//   return (
//     <StatusBadge tone={completionTones[status]} className={cn(status === 'Overdue' && 'border-destructive bg-destructive text-white')}>
//       {status === 'Overdue' && <AlertTriangle className="size-3" aria-hidden />}
//       {status}
//     </StatusBadge>
//   )
// }

// export const competencyStyles: Record<CompetencyStatus, { cell: string; short: string }> = {
//   Qualified: { cell: 'border-success/30 bg-success/15 text-success', short: 'Q' },
//   Pending: { cell: 'border-warning/30 bg-warning/15 text-warning', short: 'P' },
//   Expired: { cell: 'border-destructive/40 bg-destructive/15 text-destructive', short: 'E' },
//   'Not assigned': { cell: 'border-dashed border-border bg-transparent text-muted-foreground', short: '–' },
// }

// export function CompetencyBadge({ status }: { status: CompetencyStatus }) {
//   return <StatusBadge className={competencyStyles[status].cell}>{status}</StatusBadge>
// }

// export function TrainingDue({ training, assignee }: { training: Training; assignee?: Assignee }) {
//   const days = daysUntil(training.dueDate)
//   const overdue = assignee ? isAssigneeOverdue(training, assignee) : days < 0 && training.assignees.some((a) => isAssigneeOverdue(training, a))
//   return (
//     <span className={cn('flex flex-col', overdue && 'font-medium text-destructive')}>
//       {formatDate(training.dueDate)}
//       {overdue ? (
//         <span className="text-xs font-normal">
//           Overdue by {-days} {-days === 1 ? 'day' : 'days'}
//         </span>
//       ) : (
//         days >= 0 && days <= 7 && <span className="text-xs font-normal text-warning">Due in {days} {days === 1 ? 'day' : 'days'}</span>
//       )}
//     </span>
//   )
// }

// export function AssigneeWorkflow({ training, assignee }: { training: Training; assignee: Assignee }) {
//   const current = stageOf(assignee)
//   const dates = [training.assignedDate, assignee.startedAt, assignee.attempts.at(-1)?.at ?? assignee.acknowledgedAt, assignee.completedAt]
//   const steps: TimelineStep[] = TRAINING_STAGES.map((stage, index) => ({
//     label: stage,
//     state: index < current ? 'complete' : index === current ? (assignee.status === 'Failed' && index === 2 ? 'terminated' : 'current') : 'upcoming',
//     date: index < current ? dates[index] : undefined,
//   }))
//   return <WorkflowTimeline steps={steps} label={`Training workflow for ${assignee.employeeId}`} />
// }

// const subnav = [
//   { href: '/training', label: 'Dashboard' },
//   { href: '/training/register', label: 'Training register' },
//   { href: '/training/matrix', label: 'Competency matrix' },
//   { href: '/training/history', label: 'History' },
//   { href: '/training/new', label: 'Assign training' },
// ]

// export function TrainingSubnav() {
//   const pathname = usePathname()
//   return (
//     <nav aria-label="Training management" className="mb-6 flex gap-1 overflow-x-auto border-b">
//       {subnav.map((item) => {
//         const active = pathname === item.href
//         return (
//           <Link
//             key={item.href}
//             href={item.href}
//             aria-current={active ? 'page' : undefined}
//             className={cn('-mb-px shrink-0 border-b-2 px-3 py-2 text-sm font-medium transition-colors', active ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground')}
//           >
//             {item.label}
//           </Link>
//         )
//       })}
//     </nav>
//   )
// }

// export function SopRef({ id, version }: { id: string; version: string }) {
//   return (
//     <Link href={`/sop-issuance/${id}`} className="font-mono text-xs font-medium text-primary underline-offset-4 hover:underline">
//       {id} v{version}
//     </Link>
//   )
// }


'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AlertTriangle } from 'lucide-react'
import { StatusBadge, type StatusTone } from '@/components/ilcp/status-badge'
import { WorkflowTimeline, type TimelineStep } from '@/components/ilcp/workflow-timeline'
import { cn } from '@/lib/utils'
import { daysUntil, formatDate } from '@/lib/format'
import {
  COURSE_FLOW_STAGES,
  isAssigneeOverdue,
  stageOf,
  type Assignee,
  type AssigneeStatus,
  type CompetencyStatus,
  type CompletionStatus,
  type Training,
} from '@/lib/training-data'

export { Detail, ProgressBar, ProposedTag, SectionCard, staticNotice } from '@/components/ilcp/samples/sample-shared'

const assigneeTones: Record<AssigneeStatus, StatusTone> = {
  Invited: 'neutral',
  Skipped: 'warning',
  'Batch Ready': 'info',
  'In training': 'info',
  Acknowledged: 'info',
  Failed: 'danger',
  Disqualified: 'danger',
  'Under review': 'warning',
  Qualified: 'success',
}

export function AssigneeStatusBadge({ status }: { status: AssigneeStatus }) {
  return <StatusBadge tone={assigneeTones[status]}>{status}</StatusBadge>
}

const completionTones: Record<CompletionStatus, StatusTone> = {
  'Not started': 'neutral',
  'In progress': 'info',
  Skipped: 'warning',
  'Retake required': 'danger',
  Disqualified: 'danger',
  'Under review': 'warning',
  Completed: 'success',
  Overdue: 'danger',
}

export function CompletionBadge({ status }: { status: CompletionStatus }) {
  return (
    <StatusBadge tone={completionTones[status]} className={cn(status === 'Overdue' && 'border-destructive bg-destructive text-white')}>
      {status === 'Overdue' && <AlertTriangle className="size-3" aria-hidden />}
      {status}
    </StatusBadge>
  )
}

export const competencyStyles: Record<CompetencyStatus, { cell: string; short: string }> = {
  Qualified: { cell: 'border-success/30 bg-success/15 text-success', short: 'Q' },
  Pending: { cell: 'border-warning/30 bg-warning/15 text-warning', short: 'P' },
  Expired: { cell: 'border-destructive/40 bg-destructive/15 text-destructive', short: 'E' },
  'Not assigned': { cell: 'border-dashed border-border bg-transparent text-muted-foreground', short: '–' },
}

export function CompetencyBadge({ status }: { status: CompetencyStatus }) {
  return <StatusBadge className={competencyStyles[status].cell}>{status}</StatusBadge>
}

export function TrainingDue({ training, assignee }: { training: Training; assignee?: Assignee }) {
  const days = daysUntil(training.dueDate)
  const overdue = assignee ? isAssigneeOverdue(training, assignee) : days < 0 && training.assignees.some((a) => isAssigneeOverdue(training, a))
  return (
    <span className={cn('flex flex-col', overdue && 'font-medium text-destructive')}>
      {formatDate(training.dueDate)}
      {overdue ? (
        <span className="text-xs font-normal">
          Overdue by {-days} {-days === 1 ? 'day' : 'days'}
        </span>
      ) : (
        days >= 0 && days <= 7 && <span className="text-xs font-normal text-warning">Due in {days} {days === 1 ? 'day' : 'days'}</span>
      )}
    </span>
  )
}

export function AssigneeWorkflow({ training, assignee }: { training: Training; assignee: Assignee }) {
  const current = stageOf(assignee)
  const isTerminated =
    (assignee.status === 'Skipped' && current === 1) ||
    ((assignee.status === 'Failed' || assignee.status === 'Disqualified') && current === 3)

  const dates = [
    training.assignedDate,
    assignee.invitationRespondedAt,
    assignee.startedAt,
    assignee.attempts.at(-1)?.at ?? assignee.acknowledgedAt,
    assignee.completedAt,
  ]

  const steps: TimelineStep[] = COURSE_FLOW_STAGES.map((stage, index) => ({
    label: stage,
    state:
      index < current
        ? 'complete'
        : index === current
          ? isTerminated
            ? 'terminated'
            : 'current'
          : 'upcoming',
    date: index < current ? dates[index] : undefined,
  }))
  return <WorkflowTimeline steps={steps} label={`Course Manager workflow for ${assignee.employeeId}`} />
}

const subnav = [
  { href: '/training', label: 'Dashboard' },
  { href: '/training/register', label: 'Course sessions' },
  { href: '/training/matrix', label: 'Competency matrix' },
  { href: '/training/history', label: 'Certificates & history' },
  { href: '/training/new', label: 'Group plan & masters' },
]

export function TrainingSubnav() {
  const pathname = usePathname()
  return (
    <nav aria-label="Training management" className="mb-6 flex gap-1 overflow-x-auto border-b">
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

export function SopRef({ id, version }: { id: string; version: string }) {
  return (
    <Link href={`/sop-issuance/${id}`} className="font-mono text-xs font-medium text-primary underline-offset-4 hover:underline">
      {id} v{version}
    </Link>
  )
}