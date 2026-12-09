'use client'

import { useState, type FormEvent } from 'react'
import { ClipboardPen } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import { pendingAssessments } from '@/lib/change-workflow'
import { formatDate } from '@/lib/format'
import type { ChangeRequest, ImpactAssessment, ImpactLevel } from '@/lib/types'
import { SimpleSelect } from '../simple-select'
import { ImpactBadge } from '../status-badge'
import { useWorkspace } from '../workspace-store'

const LEVELS: ImpactLevel[] = ['None', 'Low', 'Medium', 'High']

function AssessmentDialog({ changeId, impact, onClose }: { changeId: string; impact: ImpactAssessment; onClose: () => void }) {
  const { recordImpactAssessment } = useWorkspace()
  const [level, setLevel] = useState<ImpactLevel | ''>(impact.level ?? '')
  const [rationale, setRationale] = useState(impact.rationale ?? '')
  const [errors, setErrors] = useState<{ level?: string; rationale?: string }>({})

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const e: typeof errors = {}
    if (!level) e.level = 'Select an impact level.'
    if (rationale.trim().length < 10) e.rationale = 'Explain the assessment in at least 10 characters.'
    setErrors(e)
    if (e.level || e.rationale) {
      document.getElementById(e.level ? 'impact-level' : 'impact-rationale')?.focus()
      return
    }
    recordImpactAssessment(changeId, impact.function, level as ImpactLevel, rationale.trim())
    toast.success(`${impact.function} assessment recorded`)
    onClose()
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
          <DialogHeader>
            <DialogTitle>Assess impact: {impact.function}</DialogTitle>
            <DialogDescription>Record how this change affects {impact.function.toLowerCase()} and what must happen as a result.</DialogDescription>
          </DialogHeader>
          <Field data-invalid={errors.level ? true : undefined}>
            <FieldLabel htmlFor="impact-level">Impact level</FieldLabel>
            <SimpleSelect id="impact-level" value={level} onChange={(v) => setLevel(v as ImpactLevel)} options={LEVELS} placeholder="Select level" invalid={Boolean(errors.level)} />
            {errors.level && <FieldError>{errors.level}</FieldError>}
          </Field>
          <Field data-invalid={errors.rationale ? true : undefined}>
            <FieldLabel htmlFor="impact-rationale">Rationale</FieldLabel>
            <Textarea id="impact-rationale" rows={3} value={rationale} onChange={(e) => setRationale(e.target.value)} aria-invalid={errors.rationale ? true : undefined} />
            <FieldDescription>Include any required revalidation, training, document updates or filings.</FieldDescription>
            {errors.rationale && <FieldError>{errors.rationale}</FieldError>}
          </Field>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Record assessment</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function ChangeImpactAssessment({ change }: { change: ChangeRequest }) {
  const [active, setActive] = useState<ImpactAssessment | null>(null)
  const editable = change.status === 'Impact assessment'
  const pending = pendingAssessments(change).length

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        {editable
          ? 'Each impacted function records its assessment before the change goes to the change control board.'
          : change.status === 'Draft'
            ? 'Assessments open once the change is submitted.'
            : 'Assessments are read-only at this stage.'}
        <span className="ml-1 font-medium text-foreground">
          {change.impacts.length - pending} of {change.impacts.length} assessed.
        </span>
      </p>
      <ul className="flex flex-col divide-y rounded-lg border">
        {change.impacts.map((impact) => (
          <li key={impact.function} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-medium">{impact.function}</p>
                <ImpactBadge level={impact.level} />
              </div>
              <p className="text-xs text-muted-foreground">
                {impact.assessor}
                {impact.assessedOn ? ` · Assessed ${formatDate(impact.assessedOn)}` : ' · Awaiting assessment'}
              </p>
              {impact.rationale && <p className="mt-1 text-sm leading-relaxed">{impact.rationale}</p>}
            </div>
            {editable && (
              <Button size="sm" variant={impact.level ? 'ghost' : 'outline'} onClick={() => setActive(impact)}>
                <ClipboardPen data-icon="inline-start" />
                {impact.level ? 'Revise' : 'Assess'}
              </Button>
            )}
          </li>
        ))}
      </ul>
      {active && <AssessmentDialog key={active.function} changeId={change.id} impact={active} onClose={() => setActive(null)} />}
    </div>
  )
}
