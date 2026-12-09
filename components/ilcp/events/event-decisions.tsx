'use client'

import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import { canRecordDisposition, canRecordReportability, canRecordResponse, DISPOSITIONS } from '@/lib/event-workflow'
import { formatDateTime } from '@/lib/format'
import type { Disposition, QualityEvent } from '@/lib/types'
import { SimpleSelect } from '../simple-select'
import { StatusBadge } from '../status-badge'
import { useWorkspace } from '../workspace-store'

function Recorded({ label, value, note }: { label: React.ReactNode; value?: string; note?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div>{label}</div>
      {value && <p className="text-sm leading-relaxed">{value}</p>}
      {note && <p className="text-xs text-muted-foreground">{note}</p>}
    </div>
  )
}

function DecisionForm({
  id,
  selectLabel,
  options,
  rationaleLabel,
  submitLabel,
  onSubmit,
}: {
  id: string
  selectLabel?: string
  options?: string[]
  rationaleLabel: string
  submitLabel: string
  onSubmit: (choice: string, rationale: string) => void
}) {
  const [choice, setChoice] = useState('')
  const [rationale, setRationale] = useState('')
  const [error, setError] = useState<{ choice?: string; rationale?: string }>({})
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next = {
      choice: options && !choice ? 'Select an option.' : undefined,
      rationale: rationale.trim().length < 10 ? 'Enter at least 10 characters.' : undefined,
    }
    setError(next)
    if (next.choice || next.rationale) return
    onSubmit(choice, rationale.trim())
    setChoice('')
    setRationale('')
  }
  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      {options && (
        <Field data-invalid={error.choice ? true : undefined}>
          <FieldLabel htmlFor={`${id}-choice`}>{selectLabel}</FieldLabel>
          <SimpleSelect id={`${id}-choice`} value={choice} onChange={setChoice} options={options} placeholder="Select" invalid={Boolean(error.choice)} />
          {error.choice && <FieldError>{error.choice}</FieldError>}
        </Field>
      )}
      <Field data-invalid={error.rationale ? true : undefined}>
        <FieldLabel htmlFor={`${id}-rationale`}>{rationaleLabel}</FieldLabel>
        <Textarea id={`${id}-rationale`} rows={2} value={rationale} onChange={(e) => setRationale(e.target.value)} aria-invalid={error.rationale ? true : undefined} />
        {error.rationale && <FieldError>{error.rationale}</FieldError>}
      </Field>
      <div>
        <Button type="submit" size="sm">
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}

function ReportabilityCard({ event }: { event: QualityEvent }) {
  const { recordReportability } = useWorkspace()
  const editable = canRecordReportability(event)
  return (
    <Card>
      <CardHeader>
        <CardTitle>Regulatory reportability</CardTitle>
        <CardDescription>Decide whether the complaint must be reported to a competent authority. Required before QA review.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {event.reportable !== undefined ? (
          <Recorded
            label={event.reportable ? <StatusBadge tone="danger">Reportable</StatusBadge> : <StatusBadge tone="success">Not reportable</StatusBadge>}
            value={event.reportabilityRationale}
          />
        ) : (
          !editable && <p className="text-sm text-muted-foreground">The decision is made once the complaint is in triage.</p>
        )}
        {editable && (
          <DecisionForm
            id="reportability"
            selectLabel={event.reportable === undefined ? 'Decision' : 'Revise decision'}
            options={['Reportable', 'Not reportable']}
            rationaleLabel="Rationale"
            submitLabel="Record decision"
            onSubmit={(choice, rationale) => {
              recordReportability(event.id, choice === 'Reportable', rationale)
              toast.success('Reportability decision recorded')
            }}
          />
        )}
      </CardContent>
    </Card>
  )
}

function ResponseCard({ event }: { event: QualityEvent }) {
  const { recordResponse } = useWorkspace()
  const editable = canRecordResponse(event) && !event.responseSentOn
  return (
    <Card>
      <CardHeader>
        <CardTitle>Customer response</CardTitle>
        <CardDescription>Record the response sent to the complainant. Required before closure.</CardDescription>
      </CardHeader>
      <CardContent>
        {event.responseSentOn ? (
          <Recorded label={<StatusBadge tone="success">Response sent</StatusBadge>} value={event.responseSummary} note={formatDateTime(event.responseSentOn)} />
        ) : editable ? (
          <DecisionForm
            id="response"
            rationaleLabel="Response summary"
            submitLabel="Record response sent"
            onSubmit={(_, summary) => {
              recordResponse(event.id, summary)
              toast.success('Customer response recorded')
            }}
          />
        ) : (
          <p className="text-sm text-muted-foreground">
            {event.reportable === undefined ? 'Record the reportability decision first.' : 'No response was recorded for this complaint.'}
          </p>
        )}
      </CardContent>
    </Card>
  )
}

function DispositionCard({ event }: { event: QualityEvent }) {
  const { recordDisposition } = useWorkspace()
  const editable = canRecordDisposition(event)
  return (
    <Card>
      <CardHeader>
        <CardTitle>Material disposition</CardTitle>
        <CardDescription>The affected material stays quarantined until QA approves the disposition.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {event.disposition ? (
          <Recorded label={<StatusBadge tone={event.status === 'Closed' ? 'success' : 'warning'}>{event.disposition}</StatusBadge>} value={event.dispositionRationale} />
        ) : (
          <div>
            <StatusBadge tone="warning">Quarantined · disposition pending</StatusBadge>
            {!editable && event.status !== 'Cancelled' && <p className="mt-2 text-sm text-muted-foreground">The disposition is recorded during the investigation.</p>}
          </div>
        )}
        {editable && (
          <DecisionForm
            id="disposition"
            selectLabel={event.disposition ? 'Revise disposition' : 'Disposition'}
            options={DISPOSITIONS}
            rationaleLabel="Justification"
            submitLabel="Record disposition"
            onSubmit={(choice, rationale) => {
              recordDisposition(event.id, choice as Disposition, rationale)
              toast.success('Disposition recorded')
            }}
          />
        )}
      </CardContent>
    </Card>
  )
}

export function EventDecisions({ event }: { event: QualityEvent }) {
  if (event.kind === 'Complaint') {
    return (
      <div className="grid gap-6 lg:grid-cols-2">
        <ReportabilityCard event={event} />
        <ResponseCard event={event} />
      </div>
    )
  }
  if (event.kind === 'Non-conformance') return <DispositionCard event={event} />
  return (
    <Card>
      <CardHeader>
        <CardTitle>Immediate action</CardTitle>
        <CardDescription>Containment recorded when the incident was reported.</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm leading-relaxed">{event.immediateAction ?? 'None recorded.'}</p>
      </CardContent>
    </Card>
  )
}
