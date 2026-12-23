'use client'

import { useId } from 'react'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { canWrite } from '@/lib/roles'
import { CP_MODULES, riskScore, type CpModule, type FieldDef } from '@/lib/controlled-process'
import { cn } from '@/lib/utils'
import { ReadValue } from '../qms/qms-ui'
import { useSigner } from '../qms/esign-modal'
import { SimpleSelect } from '../simple-select'
import { RiskLevelBadge } from '../status-badge'

export const REVIEWER_OPTIONS = ['Sarah Miller', 'A. Patel', 'J. Morris', 'Rachel Chen', 'D. Okafor', 'Priya Nair']
export const APPROVER_OPTIONS = ['Sarah Miller', 'Priya Nair']

/** Context passed from a module detail page so revision, print and status requests can prefill. */
export interface CpRecordContext {
  id: string
  title: string
  version: number
  status: string
  snapshot: Record<string, string>
}

// export function useCpAccess(module: CpModule) {
//   const signer = useSigner()
//   const canAct = signer.canSign && canWrite(signer.role, CP_MODULES[module].href)
//   const isApprover = canAct && (signer.role === 'QA Manager' || signer.role === 'Super Admin')
//   return { signer, canAct, isApprover }
// }


export function useCpAccess(module: CpModule) {
  const signer = useSigner()
  const canAct = signer.canSign && canWrite(signer.role, CP_MODULES[module].href)
  const isQa = canAct && signer.role === 'QA Manager'
  const isApprover = canAct && (signer.role === 'QA Manager' || signer.role === 'Super Admin')
  return { signer, canAct, isApprover, isQa }
}


export function missingRequired(defs: FieldDef[], values: Record<string, string>) {
  const errors: Record<string, string> = {}
  for (const f of defs) if (f.required && !f.prefill && !values[f.key]?.trim()) errors[f.key] = `${f.label} is required.`
  if (values.capaRequired === 'Yes' && defs.some((d) => d.key === 'capaId') && !values.capaId?.trim()) errors.capaId = 'Enter the linked CAPA ID when a CAPA is required.'
  return errors
}

export function FieldInput({ def, value, onChange, error, disabled }: { def: FieldDef; value: string; onChange: (v: string) => void; error?: string; disabled?: boolean }) {
  const id = useId()
  const invalid = Boolean(error)
  return (
    <Field data-invalid={invalid || undefined} className={cn(def.wide && 'sm:col-span-2')}>
      <FieldLabel htmlFor={id}>
        {def.label}
        {!def.required && <span className="font-normal text-muted-foreground"> (optional)</span>}
      </FieldLabel>
      {def.kind === 'textarea' ? (
        <Textarea id={id} rows={3} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={invalid || undefined} disabled={disabled} />
      ) : def.kind === 'select' ? (
        <SimpleSelect id={id} value={value} onChange={onChange} options={def.options ?? []} placeholder="Select" invalid={invalid} disabled={disabled} />
      ) : (
        <Input
          id={id}
          type={def.kind === 'date' ? 'date' : def.kind === 'datetime' ? 'datetime-local' : def.kind === 'number' ? 'number' : 'text'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={invalid || undefined}
          disabled={disabled}
        />
      )}
      {error && <FieldError>{error}</FieldError>}
    </Field>
  )
}

export function FieldGrid({ defs, values, onChange, errors = {} }: { defs: FieldDef[]; values: Record<string, string>; onChange: (key: string, v: string) => void; errors?: Record<string, string> }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {defs.map((d) =>
        d.prefill ? (
          <div key={d.key} className={cn('rounded-md border bg-muted/40 p-3', d.wide && 'sm:col-span-2')}>
            <ReadValue label={`${d.label} (from record)`} value={values[d.key]} />
          </div>
        ) : (
          <FieldInput key={d.key} def={d} value={values[d.key] ?? ''} onChange={(v) => onChange(d.key, v)} error={errors[d.key]} />
        ),
      )}
    </div>
  )
}

export function FieldsView({ defs, values }: { defs: FieldDef[]; values: Record<string, string> }) {
  const shown = defs.filter((d) => values[d.key])
  if (!shown.length) return <p className="text-sm text-muted-foreground">No details entered.</p>
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {shown.map((d) => (
        <div key={d.key} className={cn(d.wide && 'sm:col-span-2')}>
          <ReadValue label={d.label} value={values[d.key]} />
        </div>
      ))}
    </div>
  )
}

/** Risk score per the existing FMEA methodology (RPN = S × O × D, thresholds from risk-workflow). */
export function RiskScorePreview({ values }: { values: Record<string, string> }) {
  const score = riskScore(values)
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-md border bg-muted/40 p-3 text-sm">
      <span className="text-muted-foreground">Calculated RPN (S × O × D)</span>
      {score ? (
        <>
          <span className="font-semibold tabular-nums">{score.rpn}</span>
          <RiskLevelBadge level={score.level as 'Low' | 'Medium' | 'High'} />
        </>
      ) : (
        <span className="text-muted-foreground">Select severity, occurrence and detectability</span>
      )}
    </div>
  )
}
