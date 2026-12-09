import { Check } from 'lucide-react'
import { CC_STAGES, currentStageIndex, type ChangeFlow } from '@/lib/change-flow'
import { cn } from '@/lib/utils'
import { dueLabel } from './change-ops'

const maxDate = (dates: string[]) => dates.filter(Boolean).sort().at(-1) ?? ''

function stageMeta(flow: ChangeFlow, i: number): { who: string; due?: string } {
  const owners = Array.from(new Set(flow.actions.map((a) => a.responsible).filter(Boolean)))
  switch (i) {
    case 5:
      return { who: flow.departments.map((d) => d.reviewer).filter(Boolean).join(', ') || 'Department reviewers', due: maxDate(flow.departments.map((d) => d.dueDate)) }
    case 6:
      return { who: flow.qaReviewer || 'QA reviewer' }
    case 7:
    case 8:
      return { who: flow.owner }
    case 9:
    case 11:
    case 13:
      return { who: flow.qaApprover || 'QA' }
    case 10:
      return { who: owners.join(', ') || 'Action owners', due: maxDate(flow.actions.map((a) => a.targetDate)) }
    case 12:
      return { who: flow.effectiveness.evaluator || flow.owner, due: flow.effectiveness.date }
    default:
      return { who: flow.initiator, due: i === 1 ? flow.proposed.implementationDate : undefined }
  }
}

const STAGE_DECISION: Record<number, string> = { 5: 'Department review', 6: 'QA review', 9: 'Action plan approval', 11: 'Change request approval', 12: 'Effectiveness check', 13: 'Closure' }

export function ChangeStepper({ flow }: { flow: ChangeFlow }) {
  const resolved = currentStageIndex(flow.status)
  const cur = resolved < 0 ? currentStageIndex(flow.heldFrom ?? 'Draft') : resolved
  const halted = resolved < 0

  return (
    <ol aria-label="Change control workflow" className="grid gap-x-6 gap-y-1 md:grid-cols-2">
      {CC_STAGES.map((name, i) => {
        const state = i < cur || cur >= CC_STAGES.length ? 'done' : i === cur ? 'current' : 'pending'
        const meta = stageMeta(flow, i)
        const decision = STAGE_DECISION[i] ? flow.decisions.filter((d) => d.stage === STAGE_DECISION[i]).at(-1)?.decision : undefined
        return (
          <li key={name} aria-current={state === 'current' ? 'step' : undefined} className={cn('flex items-start gap-3 rounded-lg px-2 py-2', state === 'current' && 'bg-primary/5 ring-1 ring-primary/25')}>
            <span
              className={cn(
                'mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold tabular-nums',
                state === 'done' && 'border-primary bg-primary text-primary-foreground',
                state === 'current' && (halted ? 'border-destructive text-destructive' : 'border-primary text-primary'),
                state === 'pending' && 'text-muted-foreground',
              )}
            >
              {state === 'done' ? <Check className="size-3.5" aria-hidden /> : i + 1}
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className={cn('text-sm leading-tight', state === 'pending' ? 'text-muted-foreground' : 'font-medium')}>
                {name}
                <span className="sr-only"> – {state === 'done' ? 'completed' : state === 'current' ? (halted ? flow.status : 'current stage') : 'pending'}</span>
              </span>
              <span className="truncate text-xs text-muted-foreground">
                {meta.who}
                {meta.due ? ` · due ${dueLabel(meta.due)}` : ''}
                {decision ? ` · ${decision}` : ''}
                {state === 'current' && halted ? ` · ${flow.status}` : ''}
              </span>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
