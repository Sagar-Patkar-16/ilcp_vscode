import { Check, Circle, CircleDot, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatDate } from '@/lib/format'

export type TimelineStepState = 'complete' | 'current' | 'upcoming' | 'terminated'

export interface TimelineStep {
  label: string
  state: TimelineStepState
  date?: string
  actor?: string
}

const icons = { complete: Check, current: CircleDot, upcoming: Circle, terminated: X }

export function WorkflowTimeline({ steps, label }: { steps: TimelineStep[]; label: string }) {
  return (
    <ol aria-label={label} className="flex flex-col gap-0 sm:flex-row">
      {steps.map((step, index) => {
        const Icon = icons[step.state]
        return (
          <li key={step.label} aria-current={step.state === 'current' ? 'step' : undefined} className="relative flex flex-1 gap-3 pb-5 sm:flex-col sm:gap-2 sm:pb-0 sm:pr-4">
            {index < steps.length - 1 && (
              <span
                aria-hidden
                className={cn(
                  'absolute left-3.5 top-8 h-[calc(100%-2rem)] w-px sm:left-8 sm:top-3.5 sm:h-px sm:w-[calc(100%-2.5rem)]',
                  step.state === 'complete' ? 'bg-primary' : 'bg-border',
                )}
              />
            )}
            <span
              className={cn(
                'relative grid size-7 shrink-0 place-items-center rounded-full border text-xs',
                step.state === 'complete' && 'border-primary bg-primary text-primary-foreground',
                step.state === 'current' && 'border-ring bg-accent text-accent-foreground ring-4 ring-accent',
                step.state === 'upcoming' && 'border-border bg-card text-muted-foreground',
                step.state === 'terminated' && 'border-destructive/40 bg-destructive/10 text-destructive',
              )}
            >
              <Icon className="size-3.5" aria-hidden />
            </span>
            <div className="flex flex-col gap-0.5">
              <span className={cn('text-sm font-medium', step.state === 'upcoming' ? 'text-muted-foreground' : 'text-foreground')}>{step.label}</span>
              <span className="text-xs text-muted-foreground">
                {step.date ? `${formatDate(step.date)}${step.actor ? ` · ${step.actor}` : ''}` : step.state === 'current' ? 'In progress' : step.state === 'complete' ? 'Completed' : step.state === 'terminated' ? 'Rejected' : 'Pending'}
              </span>
              <span className="sr-only">Status: {step.state}</span>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
