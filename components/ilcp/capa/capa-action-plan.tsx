'use client'

import type { Capa } from '@/lib/types'
import { ActionChecklist } from '../action-checklist'
import { useWorkspace } from '../workspace-store'

export function CapaActionPlan({ capa }: { capa: Capa }) {
  const { addCapaAction, removeCapaAction, completeCapaAction } = useWorkspace()
  const mode = capa.status === 'Draft' ? 'edit' : capa.status === 'Implementation' ? 'complete' : 'readonly'

  return (
    <ActionChecklist
      items={capa.actions}
      mode={mode}
      noun="action"
      idPrefix="action"
      hint={
        mode === 'edit'
          ? 'The plan can be edited while the CAPA is in Draft.'
          : mode === 'complete'
            ? 'Mark each action complete once it has been implemented.'
            : 'The plan is read-only at this stage.'
      }
      emptyDescription={mode === 'edit' ? 'Add at least one action before submitting the plan for approval.' : 'This CAPA has no actions.'}
      placeholder="e.g. Revise SOP QC-104 to include alarm escalation"
      onAdd={(input) => addCapaAction(capa.id, input)}
      onRemove={(actionId) => removeCapaAction(capa.id, actionId)}
      onComplete={(actionId) => completeCapaAction(capa.id, actionId)}
    />
  )
}
