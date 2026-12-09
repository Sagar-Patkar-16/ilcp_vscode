'use client'

import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import { initialRpn, rpnLevel } from '@/lib/risk-workflow'
import type { FailureMode } from '@/lib/types'
import { RiskLevelBadge } from '../status-badge'
import type { MitigationInput } from '../workspace-store'
import { ScoreSelect } from './score-select'

type Errors = Partial<Record<'mitigation' | 'residualOccurrence' | 'residualDetection', string>>

export function MitigationDialog({ failureMode, onOpenChange, onSubmit }: { failureMode: FailureMode; onOpenChange: (open: boolean) => void; onSubmit: (input: MitigationInput) => void }) {
  const [mitigation, setMitigation] = useState(failureMode.mitigation ?? '')
  const [residualOccurrence, setResidualOccurrence] = useState(failureMode.residualOccurrence)
  const [residualDetection, setResidualDetection] = useState(failureMode.residualDetection)
  const [errors, setErrors] = useState<Errors>({})

  const inherent = initialRpn(failureMode)
  const residual = residualOccurrence && residualDetection ? failureMode.severity * residualOccurrence * residualDetection : undefined

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const e: Errors = {}
    if (mitigation.trim().length < 10) e.mitigation = 'Describe the mitigation in at least 10 characters.'
    if (!residualOccurrence) e.residualOccurrence = 'Select a residual occurrence score.'
    if (!residualDetection) e.residualDetection = 'Select a residual detection score.'
    if (!e.residualOccurrence && !e.residualDetection && residual! >= inherent) e.residualDetection = `Residual RPN (${residual}) must be lower than the inherent RPN (${inherent}).`
    setErrors(e)
    const first = (['mitigation', 'residualOccurrence', 'residualDetection'] as const).find((k) => e[k])
    if (first) {
      document.getElementById(`mit-${first}`)?.focus()
      return
    }
    onSubmit({ mitigation: mitigation.trim(), residualOccurrence: residualOccurrence!, residualDetection: residualDetection! })
    onOpenChange(false)
  }

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
          <DialogHeader>
            <DialogTitle>{failureMode.mitigation ? 'Update mitigation' : 'Record mitigation'}</DialogTitle>
            <DialogDescription>
              {failureMode.step}: {failureMode.failureMode}
            </DialogDescription>
          </DialogHeader>
          <dl className="grid grid-cols-4 gap-2 rounded-lg border bg-muted/40 p-3 text-center text-xs">
            {[
              ['Severity', failureMode.severity],
              ['Occurrence', failureMode.occurrence],
              ['Detection', failureMode.detection],
              ['Inherent RPN', inherent],
            ].map(([label, value]) => (
              <div key={label} className="flex flex-col gap-0.5">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="text-base font-semibold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <FieldGroup>
            <Field data-invalid={errors.mitigation ? true : undefined}>
              <FieldLabel htmlFor="mit-mitigation">Mitigation</FieldLabel>
              <Textarea id="mit-mitigation" rows={3} value={mitigation} onChange={(e) => setMitigation(e.target.value)} aria-invalid={errors.mitigation ? true : undefined} />
              <FieldDescription>Additional control that reduces occurrence or improves detection.</FieldDescription>
              {errors.mitigation && <FieldError>{errors.mitigation}</FieldError>}
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={errors.residualOccurrence ? true : undefined}>
                <FieldLabel htmlFor="mit-residualOccurrence">Residual occurrence</FieldLabel>
                <ScoreSelect id="mit-residualOccurrence" dimension="occurrence" value={residualOccurrence} onChange={setResidualOccurrence} invalid={Boolean(errors.residualOccurrence)} />
                {errors.residualOccurrence && <FieldError>{errors.residualOccurrence}</FieldError>}
              </Field>
              <Field data-invalid={errors.residualDetection ? true : undefined}>
                <FieldLabel htmlFor="mit-residualDetection">Residual detection</FieldLabel>
                <ScoreSelect id="mit-residualDetection" dimension="detection" value={residualDetection} onChange={setResidualDetection} invalid={Boolean(errors.residualDetection)} />
                {errors.residualDetection && <FieldError>{errors.residualDetection}</FieldError>}
              </Field>
            </div>
          </FieldGroup>
          <div className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm" aria-live="polite">
            <span className="text-muted-foreground">Residual RPN</span>
            {residual ? <RiskLevelBadge level={rpnLevel(residual)} rpn={residual} /> : <span className="text-muted-foreground">Select residual scores</span>}
          </div>
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
            <Button type="submit">Save mitigation</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
