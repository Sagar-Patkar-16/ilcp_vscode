'use client'

import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { rpnLevel } from '@/lib/risk-workflow'
import { RiskLevelBadge } from '../status-badge'
import type { NewFailureModeInput } from '../workspace-store'
import { ScoreSelect } from './score-select'

const TEXT_FIELDS = [
  { key: 'step', label: 'Process step', multiline: false, placeholder: 'e.g. Filling' },
  { key: 'failureMode', label: 'Failure mode', multiline: false, placeholder: 'What could go wrong?' },
  { key: 'effect', label: 'Effect', multiline: true, placeholder: 'Impact on product quality or patient safety' },
  { key: 'cause', label: 'Potential cause', multiline: true, placeholder: 'Why could it happen?' },
  { key: 'currentControls', label: 'Current controls', multiline: true, placeholder: 'Existing prevention or detection controls' },
] as const

type TextKey = (typeof TEXT_FIELDS)[number]['key']
type ScoreKey = 'severity' | 'occurrence' | 'detection'
type Errors = Partial<Record<TextKey | ScoreKey, string>>

const EMPTY = { step: '', failureMode: '', effect: '', cause: '', currentControls: '' }

export function FailureModeDialog({ open, onOpenChange, onSubmit }: { open: boolean; onOpenChange: (open: boolean) => void; onSubmit: (input: NewFailureModeInput) => void }) {
  const [text, setText] = useState<Record<TextKey, string>>(EMPTY)
  const [scores, setScores] = useState<Partial<Record<ScoreKey, number>>>({})
  const [errors, setErrors] = useState<Errors>({})

  const reset = () => {
    setText(EMPTY)
    setScores({})
    setErrors({})
  }

  const handleOpenChange = (next: boolean) => {
    if (!next) reset()
    onOpenChange(next)
  }

  const rpn = scores.severity && scores.occurrence && scores.detection ? scores.severity * scores.occurrence * scores.detection : undefined

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const e: Errors = {}
    for (const f of TEXT_FIELDS) if (text[f.key].trim().length < 3) e[f.key] = `Enter the ${f.label.toLowerCase()}.`
    for (const k of ['severity', 'occurrence', 'detection'] as const) if (!scores[k]) e[k] = `Select a ${k} score.`
    setErrors(e)
    const first = [...TEXT_FIELDS.map((f) => f.key), 'severity', 'occurrence', 'detection'].find((k) => e[k as keyof Errors])
    if (first) {
      document.getElementById(`fm-${first}`)?.focus()
      return
    }
    onSubmit({
      step: text.step.trim(),
      failureMode: text.failureMode.trim(),
      effect: text.effect.trim(),
      cause: text.cause.trim(),
      currentControls: text.currentControls.trim(),
      severity: scores.severity!,
      occurrence: scores.occurrence!,
      detection: scores.detection!,
    })
    handleOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
          <DialogHeader>
            <DialogTitle>Add failure mode</DialogTitle>
            <DialogDescription>Score each dimension from 1 to 5. Detection scores higher when a failure is harder to detect.</DialogDescription>
          </DialogHeader>
          <FieldGroup>
            {TEXT_FIELDS.map((f) => (
              <Field key={f.key} data-invalid={errors[f.key] ? true : undefined}>
                <FieldLabel htmlFor={`fm-${f.key}`}>{f.label}</FieldLabel>
                {f.multiline ? (
                  <Textarea
                    id={`fm-${f.key}`}
                    rows={2}
                    placeholder={f.placeholder}
                    value={text[f.key]}
                    onChange={(e) => setText((t) => ({ ...t, [f.key]: e.target.value }))}
                    aria-invalid={errors[f.key] ? true : undefined}
                  />
                ) : (
                  <Input
                    id={`fm-${f.key}`}
                    placeholder={f.placeholder}
                    value={text[f.key]}
                    onChange={(e) => setText((t) => ({ ...t, [f.key]: e.target.value }))}
                    aria-invalid={errors[f.key] ? true : undefined}
                  />
                )}
                {errors[f.key] && <FieldError>{errors[f.key]}</FieldError>}
              </Field>
            ))}
            <div className="grid gap-4 sm:grid-cols-3">
              {(['severity', 'occurrence', 'detection'] as const).map((k) => (
                <Field key={k} data-invalid={errors[k] ? true : undefined}>
                  <FieldLabel htmlFor={`fm-${k}`} className="capitalize">
                    {k}
                  </FieldLabel>
                  <ScoreSelect id={`fm-${k}`} dimension={k} value={scores[k]} onChange={(v) => setScores((s) => ({ ...s, [k]: v }))} invalid={Boolean(errors[k])} />
                  {errors[k] && <FieldError>{errors[k]}</FieldError>}
                </Field>
              ))}
            </div>
          </FieldGroup>
          <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-3 py-2 text-sm" aria-live="polite">
            <span className="text-muted-foreground">Risk priority number</span>
            {rpn ? <RiskLevelBadge level={rpnLevel(rpn)} rpn={rpn} /> : <span className="text-muted-foreground">Complete all scores</span>}
          </div>
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
            <Button type="submit">Add failure mode</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
