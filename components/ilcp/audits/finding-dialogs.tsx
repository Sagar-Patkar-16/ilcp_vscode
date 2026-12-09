'use client'

import { useId, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { SimpleSelect } from '@/components/ilcp/simple-select'
import { SeverityBadge, staticNotice } from '@/components/ilcp/audits/audit-shared'
import { DEMO_TODAY, addDays } from '@/lib/format'
import { AUDIT_DEPARTMENTS, SEVERITIES, audits, type Audit, type ChecklistItem, type Finding, type FindingSeverity } from '@/lib/audit-data'

const REQUIRED = ['auditId', 'title', 'observation', 'severity', 'reference', 'department', 'owner', 'targetDate'] as const

export function FindingDialog({ open, onOpenChange, audit, item }: { open: boolean; onOpenChange: (open: boolean) => void; audit?: Audit; item?: ChecklistItem }) {
  const uid = useId()
  const fid = (k: string) => `${uid}-${k}`
  const initial = () => ({
    auditId: audit?.id ?? '',
    title: '',
    observation: item?.notes ?? '',
    severity: item?.compliance === 'Non-compliant' ? 'Major' : item?.compliance === 'Partially compliant' ? 'Minor' : '',
    evidence: item?.evidence.map((e) => e.name).join('; ') ?? '',
    reference: item?.reference ?? '',
    department: audit?.department ?? '',
    owner: '',
    targetDate: addDays(DEMO_TODAY, 30).slice(0, 10),
    link: 'Raise new CAPA',
  })
  const [v, setV] = useState(initial)
  const [errors, setErrors] = useState<string[]>([])
  const set = (k: keyof ReturnType<typeof initial>) => (value: string) => setV((p) => ({ ...p, [k]: value }))
  const err = (k: string) => errors.includes(k)

  const submit = () => {
    const missing = REQUIRED.filter((k) => !v[k].trim())
    setErrors(missing)
    if (missing.length) return
    toast.success(staticNotice(`Finding recorded (${v.severity})${v.link !== 'Link later' ? ` · ${v.link.toLowerCase()}` : ''}`))
    onOpenChange(false)
    setV(initial())
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            submit()
          }}
        >
          <DialogHeader>
            <DialogTitle>Record finding</DialogTitle>
            <DialogDescription>{item ? `From checklist item ${item.id} · ${item.reference}` : 'Capture an audit finding and link it to a non-conformance or CAPA.'}</DialogDescription>
          </DialogHeader>
          <FieldGroup className="grid gap-4 sm:grid-cols-2">
            <Field data-invalid={err('auditId') || undefined}>
              <FieldLabel htmlFor={fid('audit')}>Audit *</FieldLabel>
              <SimpleSelect id={fid('audit')} value={v.auditId} onChange={set('auditId')} options={audits.filter((a) => a.status !== 'Closed').map((a) => a.id)} placeholder="Select audit" invalid={err('auditId')} disabled={Boolean(audit)} />
              {err('auditId') && <FieldError>Select the audit.</FieldError>}
            </Field>
            <Field data-invalid={err('severity') || undefined}>
              <FieldLabel htmlFor={fid('sev')}>Severity *</FieldLabel>
              <SimpleSelect id={fid('sev')} value={v.severity} onChange={set('severity')} options={SEVERITIES} placeholder="Select severity" invalid={err('severity')} />
              {err('severity') && <FieldError>Select a severity.</FieldError>}
            </Field>
            <Field className="sm:col-span-2" data-invalid={err('title') || undefined}>
              <FieldLabel htmlFor={fid('title')}>Finding title *</FieldLabel>
              <Input id={fid('title')} value={v.title} onChange={(e) => set('title')(e.target.value)} aria-invalid={err('title') || undefined} />
              {err('title') && <FieldError>Enter a short title.</FieldError>}
            </Field>
            <Field className="sm:col-span-2" data-invalid={err('observation') || undefined}>
              <FieldLabel htmlFor={fid('obs')}>Observation *</FieldLabel>
              <Textarea id={fid('obs')} rows={3} value={v.observation} onChange={(e) => set('observation')(e.target.value)} aria-invalid={err('observation') || undefined} />
              {err('observation') && <FieldError>Describe what was observed.</FieldError>}
            </Field>
            <Field className="sm:col-span-2">
              <FieldLabel htmlFor={fid('ev')}>Evidence</FieldLabel>
              <Input id={fid('ev')} value={v.evidence} onChange={(e) => set('evidence')(e.target.value)} placeholder="Records, photos, documents reviewed" />
            </Field>
            <Field data-invalid={err('reference') || undefined}>
              <FieldLabel htmlFor={fid('ref')}>Requirement / reference *</FieldLabel>
              <Input id={fid('ref')} className="font-mono" value={v.reference} onChange={(e) => set('reference')(e.target.value)} placeholder="e.g. 21 CFR 211.68" aria-invalid={err('reference') || undefined} />
              {err('reference') && <FieldError>Enter the requirement.</FieldError>}
            </Field>
            <Field data-invalid={err('department') || undefined}>
              <FieldLabel htmlFor={fid('dept')}>Responsible department *</FieldLabel>
              <SimpleSelect id={fid('dept')} value={v.department} onChange={set('department')} options={AUDIT_DEPARTMENTS} placeholder="Select department" invalid={err('department')} />
              {err('department') && <FieldError>Select a department.</FieldError>}
            </Field>
            <Field data-invalid={err('owner') || undefined}>
              <FieldLabel htmlFor={fid('owner')}>Owner *</FieldLabel>
              <Input id={fid('owner')} value={v.owner} onChange={(e) => set('owner')(e.target.value)} aria-invalid={err('owner') || undefined} />
              {err('owner') && <FieldError>Enter the owner.</FieldError>}
            </Field>
            <Field data-invalid={err('targetDate') || undefined}>
              <FieldLabel htmlFor={fid('target')}>Target date *</FieldLabel>
              <Input id={fid('target')} type="date" value={v.targetDate} onChange={(e) => set('targetDate')(e.target.value)} aria-invalid={err('targetDate') || undefined} />
            </Field>
            <Field className="sm:col-span-2">
              <FieldLabel htmlFor={fid('link')}>Link non-conformance / CAPA</FieldLabel>
              <SimpleSelect id={fid('link')} value={v.link} onChange={set('link')} options={['Raise new CAPA', 'Raise new non-conformance', 'Link existing record', 'Link later']} placeholder="Select" />
              <FieldDescription>Critical and major findings normally require a CAPA.</FieldDescription>
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Record finding</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

const EXISTING = ['CAPA-2026-0056', 'CAPA-2026-0057', 'NC-2026-0046', 'NC-2026-0047']

export function LinkRecordDialog({ finding, onOpenChange }: { finding: Finding | null; onOpenChange: (open: boolean) => void }) {
  const uid = useId()
  const [mode, setMode] = useState('Raise new CAPA')
  const [existing, setExisting] = useState('')
  return (
    <Dialog open={Boolean(finding)} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {finding && (
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault()
              toast.success(staticNotice(mode === 'Link existing record' ? `${finding.id} linked to ${existing || 'record'}` : `${mode} for ${finding.id}`))
              onOpenChange(false)
            }}
          >
            <DialogHeader>
              <DialogTitle>Link NC / CAPA</DialogTitle>
              <DialogDescription>
                {finding.id} · {finding.title}
              </DialogDescription>
            </DialogHeader>
            <div className="flex items-center gap-2 rounded-lg border bg-muted/40 p-3 text-sm">
              <SeverityBadge severity={finding.severity as FindingSeverity} />
              <span className="text-muted-foreground">{finding.reference}</span>
            </div>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor={`${uid}-mode`}>Action</FieldLabel>
                <SimpleSelect id={`${uid}-mode`} value={mode} onChange={setMode} options={['Raise new CAPA', 'Raise new non-conformance', 'Link existing record']} placeholder="Select" />
              </Field>
              {mode === 'Link existing record' && (
                <Field>
                  <FieldLabel htmlFor={`${uid}-rec`}>Existing record</FieldLabel>
                  <SimpleSelect id={`${uid}-rec`} value={existing} onChange={setExisting} options={EXISTING} placeholder="Select record" />
                </Field>
              )}
            </FieldGroup>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit">{mode === 'Link existing record' ? 'Link record' : mode}</Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
