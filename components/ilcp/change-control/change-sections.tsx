'use client'

import { useId } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  CC_DEPARTMENTS,
  CC_IMPACT_CATEGORIES,
  newDeptReview,
  type CcImpact,
  type CcImpactCategory,
  type DeptReview,
  type ExistingSystem,
  type Justification,
  type ProposedChange,
} from '@/lib/change-flow'
import { REVIEWER_POOL } from '@/lib/esign-catalog'
import { formatDate } from '@/lib/format'
import { AttachmentPicker, ReadValue } from '../qms/qms-ui'
import { SimpleSelect } from '../simple-select'
import { StatusBadge } from '../status-badge'

type TextFieldProps = {
  label: string
  value: string
  onChange: (v: string) => void
  readOnly?: boolean
  rows?: number
  type?: 'text' | 'date'
  error?: string
  hint?: string
  className?: string
}

export function TextField({ label, value, onChange, readOnly, rows, type = 'text', error, hint, className }: TextFieldProps) {
  const id = useId()
  if (readOnly) return <div className={className}><ReadValue label={label} value={type === 'date' && value ? formatDate(value) : value} /></div>
  return (
    <Field data-invalid={error ? true : undefined} className={className}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {rows ? (
        <Textarea id={id} rows={rows} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={error ? true : undefined} />
      ) : (
        <Input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={error ? true : undefined} />
      )}
      {error ? <FieldError>{error}</FieldError> : hint ? <FieldDescription>{hint}</FieldDescription> : null}
    </Field>
  )
}

function Attachments({ label = 'Supporting attachments', value, onChange, readOnly }: { label?: string; value: string[]; onChange: (v: string[]) => void; readOnly?: boolean }) {
  return (
    <div className="flex flex-col gap-2 sm:col-span-2">
      <span className="text-sm font-medium">{label}</span>
      <AttachmentPicker value={value} onChange={onChange} disabled={readOnly} />
    </div>
  )
}

/** Which existing-system fields apply to a sample type. Undefined type shows everything (direct change requests). */
export function existingFieldsFor(sampleType?: string) {
  return {
    storage: sampleType !== 'Environmental monitoring',
    testing: true,
    configuration: !sampleType || ['Stability', 'Environmental monitoring', 'Water'].includes(sampleType),
  }
}

export function ExistingSystemEditor({
  value,
  onChange,
  readOnly,
  sampleType,
  showRecordMeta,
  errors = {},
}: {
  value: ExistingSystem
  onChange: (v: ExistingSystem) => void
  readOnly?: boolean
  sampleType?: string
  showRecordMeta?: boolean
  errors?: Partial<Record<keyof ExistingSystem, string>>
}) {
  const f = existingFieldsFor(sampleType)
  const bind = (key: keyof ExistingSystem) => ({ value: value[key] as string, onChange: (v: string) => onChange({ ...value, [key]: v }), readOnly, error: errors[key] })
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <TextField label="Existing system / current state description" rows={3} className="sm:col-span-2" {...bind('description')} />
      <TextField label="Existing process / workflow (sample handling)" rows={3} {...bind('process')} />
      <TextField label="Current sample handling" rows={3} {...bind('handling')} />
      <TextField label="Current sample registration process" rows={2} {...bind('registration')} />
      {f.testing && <TextField label="Current testing / allocation process" rows={2} {...bind('testing')} />}
      {f.storage && <TextField label="Current storage condition" {...bind('storage')} />}
      <TextField label="Existing SOP / document reference" {...bind('sopRef')} />
      {f.configuration && <TextField label="Current configuration / specification" rows={2} className="sm:col-span-2" {...bind('configuration')} />}
      <TextField label="Current limitations / problems" rows={3} className="sm:col-span-2" {...bind('limitations')} />
      {showRecordMeta && (
        <>
          <TextField label="Department" {...bind('department')} />
          <div className="grid grid-cols-2 gap-4">
            <ReadValue label="Recorded by" value={value.recordedBy} />
            <ReadValue label="Date recorded" value={value.recordedOn ? formatDate(value.recordedOn) : ''} />
          </div>
        </>
      )}
      <Attachments value={value.attachments} onChange={(a) => onChange({ ...value, attachments: a })} readOnly={readOnly} />
    </div>
  )
}

export function ProposedChangeEditor({
  value,
  onChange,
  readOnly,
  existing,
  errors = {},
}: {
  value: ProposedChange
  onChange: (v: ProposedChange) => void
  readOnly?: boolean
  existing?: ExistingSystem
  errors?: Partial<Record<keyof ProposedChange, string>>
}) {
  const bind = (key: keyof ProposedChange) => ({ value: value[key] as string, onChange: (v: string) => onChange({ ...value, [key]: v }), readOnly, error: errors[key] })
  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Proposed change title" className="sm:col-span-2" {...bind('title')} />
        <TextField label="Detailed proposed change" rows={3} className="sm:col-span-2" {...bind('detail')} />
      </div>
      <div className="grid gap-4 rounded-lg border bg-muted/30 p-4 sm:grid-cols-2">
        <div className="flex flex-col gap-3">
          <h4 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Current state</h4>
          {existing?.description && !readOnly && (
            <p className="text-xs text-muted-foreground">
              From existing system: <span className="text-foreground">{existing.description}</span>
            </p>
          )}
          <TextField label="Current state" rows={3} {...bind('currentState')} />
        </div>
        <div className="flex flex-col gap-3">
          <h4 className="text-xs font-semibold tracking-wide text-primary uppercase">Proposed state</h4>
          <TextField label="Proposed state" rows={3} {...bind('proposedState')} />
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="What will be changed?" rows={2} {...bind('whatChanges')} />
        <TextField label="Why is the change required?" rows={2} {...bind('whyRequired')} />
        <TextField label="Expected outcome" rows={2} {...bind('expectedOutcome')} />
        <TextField label="Proposed implementation date" type="date" {...bind('implementationDate')} />
        <Attachments value={value.attachments} onChange={(a) => onChange({ ...value, attachments: a })} readOnly={readOnly} />
      </div>
    </div>
  )
}

export function JustificationEditor({ value, onChange, readOnly, errors = {} }: { value: Justification; onChange: (v: Justification) => void; readOnly?: boolean; errors?: Partial<Record<keyof Justification, string>> }) {
  const bind = (key: keyof Justification) => ({ value: value[key] as string, onChange: (v: string) => onChange({ ...value, [key]: v }), readOnly, error: errors[key] })
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <TextField label="Reason for change" rows={2} className="sm:col-span-2" {...bind('reason')} />
      <TextField label="Business justification" rows={2} {...bind('business')} />
      <TextField label="Technical justification" rows={2} {...bind('technical')} />
      <TextField label="Quality justification" rows={2} {...bind('quality')} />
      <TextField label="Expected benefits" rows={2} {...bind('benefits')} />
      <TextField label="Additional comments" rows={2} className="sm:col-span-2" {...bind('comments')} />
      <Attachments value={value.attachments} onChange={(a) => onChange({ ...value, attachments: a })} readOnly={readOnly} />
    </div>
  )
}

const impactTone = (i: CcImpact['impact']) => (i === 'Yes' ? 'warning' : i === 'No' ? 'success' : 'neutral')

export function ImpactEditor({
  value,
  onChange,
  conclusion,
  onConclusion,
  readOnly,
  error,
}: {
  value: Record<CcImpactCategory, CcImpact>
  onChange: (v: Record<CcImpactCategory, CcImpact>) => void
  conclusion: string
  onConclusion: (v: string) => void
  readOnly?: boolean
  error?: string
}) {
  const patch = (cat: CcImpactCategory, p: Partial<CcImpact>) => onChange({ ...value, [cat]: { ...value[cat], ...p } })
  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col divide-y rounded-lg border">
        {CC_IMPACT_CATEGORIES.map((cat) => {
          const item = value[cat]
          return (
            <li key={cat} className="flex flex-col gap-3 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-medium">{cat}</span>
                {readOnly ? (
                  <StatusBadge tone={impactTone(item.impact)}>{item.impact || 'Not assessed'}</StatusBadge>
                ) : (
                  <div role="radiogroup" aria-label={`${cat} impact`} className="flex gap-1">
                    {(['Yes', 'No', 'Not applicable'] as const).map((opt) => (
                      <Button key={opt} type="button" size="sm" role="radio" aria-checked={item.impact === opt} variant={item.impact === opt ? 'default' : 'outline'} onClick={() => patch(cat, { impact: opt })}>
                        {opt}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
              {item.impact === 'Yes' && (
                <div className="grid gap-4 sm:grid-cols-3">
                  <TextField label="Impact description" rows={2} value={item.description} onChange={(v) => patch(cat, { description: v })} readOnly={readOnly} />
                  <TextField label="Risk / concern" rows={2} value={item.risk} onChange={(v) => patch(cat, { risk: v })} readOnly={readOnly} />
                  <TextField label="Mitigation or control" rows={2} value={item.mitigation} onChange={(v) => patch(cat, { mitigation: v })} readOnly={readOnly} />
                  <div className="sm:col-span-3">
                    <AttachmentPicker value={item.attachments} onChange={(a) => patch(cat, { attachments: a })} disabled={readOnly} label={`Attach for ${cat.toLowerCase()}`} />
                  </div>
                </div>
              )}
              {item.impact !== 'Yes' && item.impact && item.description && <p className="text-xs text-muted-foreground">{item.description}</p>}
            </li>
          )
        })}
      </ul>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <TextField label="Overall impact assessment / conclusion" rows={3} value={conclusion} onChange={onConclusion} readOnly={readOnly} />
    </div>
  )
}

export function DepartmentsEditor({ value, onChange, readOnly, exclude, error }: { value: DeptReview[]; onChange: (v: DeptReview[]) => void; readOnly?: boolean; exclude?: string; error?: string }) {
  const selected = new Set(value.map((d) => d.department))
  const toggle = (dept: string) => onChange(selected.has(dept) ? value.filter((d) => d.department !== dept || d.status !== 'Not sent') : [...value, newDeptReview(dept)])
  const patch = (rid: string, p: Partial<DeptReview>) => onChange(value.map((d) => (d.id === rid ? { ...d, ...p } : d)))
  const people = REVIEWER_POOL.filter((p) => p !== exclude)
  return (
    <div className="flex flex-col gap-4">
      {!readOnly && (
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium">Impacted departments</span>
          <div role="group" aria-label="Impacted departments" className="flex flex-wrap gap-2">
            {CC_DEPARTMENTS.map((dept) => (
              <Button key={dept} type="button" size="sm" variant={selected.has(dept) ? 'default' : 'outline'} aria-pressed={selected.has(dept)} onClick={() => toggle(dept)}>
                {selected.has(dept) ? null : <Plus data-icon="inline-start" />}
                {dept}
              </Button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">Each selected department receives a review assignment when the request is sent for department review.</p>
        </div>
      )}
      {value.length > 0 && (
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Department</TableHead>
                <TableHead>Department reviewer</TableHead>
                <TableHead>Review due date</TableHead>
                <TableHead>Status</TableHead>
                {!readOnly && <TableHead className="sr-only">Remove</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {value.map((d) => (
                <TableRow key={d.id}>
                  <TableCell className="font-medium">{d.department}</TableCell>
                  <TableCell className="min-w-44">
                    {readOnly || d.status !== 'Not sent' ? d.reviewer || '—' : <SimpleSelect id={`dept-reviewer-${d.id}`} value={d.reviewer} onChange={(v) => patch(d.id, { reviewer: v })} options={people} placeholder="Select reviewer" />}
                  </TableCell>
                  <TableCell className="min-w-36">
                    {readOnly || d.status !== 'Not sent' ? (d.dueDate ? formatDate(d.dueDate) : '—') : <Input type="date" value={d.dueDate} onChange={(e) => patch(d.id, { dueDate: e.target.value })} aria-label={`${d.department} review due date`} />}
                  </TableCell>
                  <TableCell>
                    <StatusBadge tone={d.status === 'Not sent' ? 'neutral' : d.status === 'Pending' ? 'warning' : d.status.startsWith('Accepted') ? 'success' : 'danger'}>{d.status}</StatusBadge>
                  </TableCell>
                  {!readOnly && (
                    <TableCell>
                      {d.status === 'Not sent' && (
                        <Button type="button" size="icon" variant="ghost" aria-label={`Remove ${d.department}`} onClick={() => onChange(value.filter((x) => x.id !== d.id))}>
                          <Trash2 />
                        </Button>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  )
}
