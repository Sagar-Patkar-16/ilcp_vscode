'use client'

import { useState, type FormEvent } from 'react'
import { Check, ListChecks, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { CURRENT_USER, PEOPLE } from '@/lib/demo-data'
import { DEMO_TODAY, daysUntil, formatDate } from '@/lib/format'
import type { CapaAction } from '@/lib/types'
import { SimpleSelect } from './simple-select'
import { StatusBadge } from './status-badge'

export type ChecklistMode = 'edit' | 'complete' | 'readonly'

export interface ChecklistItemInput {
  description: string
  owner: string
  dueOn: string
}

type Errors = Partial<Record<keyof ChecklistItemInput, string>>

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

function AddItemForm({ noun, idPrefix, placeholder, onAdd }: { noun: string; idPrefix: string; placeholder: string; onAdd: (input: ChecklistItemInput) => void }) {
  const today = DEMO_TODAY.slice(0, 10)
  const empty = { description: '', owner: CURRENT_USER.name, dueOn: '' }
  const [values, setValues] = useState(empty)
  const [errors, setErrors] = useState<Errors>({})
  const fieldId = (key: keyof ChecklistItemInput) => `${idPrefix}-${key}`

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const e: Errors = {}
    if (values.description.trim().length < 5) e.description = `Describe the ${noun} in at least 5 characters.`
    if (!values.owner) e.owner = 'Assign an owner.'
    if (!values.dueOn) e.dueOn = 'Set a due date.'
    else if (values.dueOn < today) e.dueOn = 'Due date cannot be in the past.'
    setErrors(e)
    const first = (['description', 'owner', 'dueOn'] as const).find((k) => e[k])
    if (first) {
      document.getElementById(fieldId(first))?.focus()
      return
    }
    onAdd({ description: values.description.trim(), owner: values.owner, dueOn: `${values.dueOn}T17:00:00.000Z` })
    setValues(empty)
    toast.success(`${capitalize(noun)} added`)
  }

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4 rounded-lg border border-dashed p-4" aria-label={`Add ${noun}`}>
      <Field data-invalid={errors.description ? true : undefined}>
        <FieldLabel htmlFor={fieldId('description')}>New {noun}</FieldLabel>
        <Input
          id={fieldId('description')}
          value={values.description}
          onChange={(e) => setValues((v) => ({ ...v, description: e.target.value }))}
          placeholder={placeholder}
          aria-invalid={errors.description ? true : undefined}
        />
        {errors.description && <FieldError>{errors.description}</FieldError>}
      </Field>
      <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-start">
        <Field data-invalid={errors.owner ? true : undefined}>
          <FieldLabel htmlFor={fieldId('owner')}>Owner</FieldLabel>
          <SimpleSelect id={fieldId('owner')} value={values.owner} onChange={(v) => setValues((s) => ({ ...s, owner: v }))} options={PEOPLE} placeholder="Select owner" invalid={Boolean(errors.owner)} />
          {errors.owner && <FieldError>{errors.owner}</FieldError>}
        </Field>
        <Field data-invalid={errors.dueOn ? true : undefined}>
          <FieldLabel htmlFor={fieldId('dueOn')}>Due date</FieldLabel>
          <Input id={fieldId('dueOn')} type="date" min={today} value={values.dueOn} onChange={(e) => setValues((v) => ({ ...v, dueOn: e.target.value }))} aria-invalid={errors.dueOn ? true : undefined} />
          {errors.dueOn && <FieldError>{errors.dueOn}</FieldError>}
        </Field>
        <Button type="submit" variant="outline" className="sm:mt-6">
          <Plus data-icon="inline-start" />
          Add {noun}
        </Button>
      </div>
    </form>
  )
}

export function ActionChecklist({
  items,
  mode,
  noun,
  idPrefix,
  hint,
  emptyDescription,
  placeholder,
  onAdd,
  onRemove,
  onComplete,
}: {
  items: CapaAction[]
  mode: ChecklistMode
  noun: string
  idPrefix: string
  hint: string
  emptyDescription: string
  placeholder: string
  onAdd: (input: ChecklistItemInput) => void
  onRemove: (id: string) => void
  onComplete: (id: string) => void
}) {
  const done = items.filter((a) => a.completedOn).length

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        {hint}
        {items.length > 0 && (
          <span className="ml-1 font-medium text-foreground">
            {done} of {items.length} complete.
          </span>
        )}
      </p>

      {items.length === 0 ? (
        <Empty className="border border-dashed py-8">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ListChecks />
            </EmptyMedia>
            <EmptyTitle>No {noun}s yet</EmptyTitle>
            <EmptyDescription>{emptyDescription}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ol className="flex flex-col divide-y rounded-lg border">
          {items.map((item, index) => {
            const overdue = !item.completedOn && daysUntil(item.dueOn) < 0
            return (
              <li key={item.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                <span className="font-mono text-xs text-muted-foreground">{String(index + 1).padStart(2, '0')}</span>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <p className="text-sm font-medium">{item.description}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.owner} · {item.completedOn ? `Completed ${formatDate(item.completedOn)}` : <span className={overdue ? 'text-destructive' : undefined}>Due {formatDate(item.dueOn)}</span>}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {item.completedOn ? (
                    <StatusBadge tone="success">Complete</StatusBadge>
                  ) : (
                    <StatusBadge tone={overdue ? 'danger' : 'neutral'}>{overdue ? 'Overdue' : 'Open'}</StatusBadge>
                  )}
                  {mode === 'complete' && !item.completedOn && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        onComplete(item.id)
                        toast.success(`${capitalize(noun)} marked complete`)
                      }}
                    >
                      <Check data-icon="inline-start" />
                      Mark complete
                    </Button>
                  )}
                  {mode === 'edit' && (
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      aria-label={`Remove ${noun} ${index + 1}`}
                      onClick={() => {
                        onRemove(item.id)
                        toast.success(`${capitalize(noun)} removed`)
                      }}
                    >
                      <Trash2 />
                    </Button>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
      )}

      {mode === 'edit' && <AddItemForm noun={noun} idPrefix={idPrefix} placeholder={placeholder} onAdd={onAdd} />}
    </div>
  )
}
