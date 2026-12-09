'use client'

import Link from 'next/link'
import { useId, useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { PageHeader } from '@/components/ilcp/page-header'
import { SimpleSelect } from '@/components/ilcp/simple-select'
import { AuditSubnav, AuditTypeBadge, SectionCard, staticNotice } from '@/components/ilcp/audits/audit-shared'
import { DEMO_TODAY, addDays } from '@/lib/format'
import { AUDITORS, AUDIT_DEPARTMENTS, AUDIT_SITES, AUDIT_TYPES, CHECKLIST_TEMPLATES, STANDARDS, SUITE_AUDIT_TYPES, type AuditType } from '@/lib/audit-data'

const REQUIRED = ['title', 'type', 'scope', 'department', 'site', 'start', 'end', 'leadAuditor', 'auditee', 'standard', 'checklist'] as const
type Key = (typeof REQUIRED)[number] | 'objectives' | 'notes'

export function AuditForm() {
  const router = useRouter()
  const uid = useId()
  const fid = (k: string) => `${uid}-${k}`
  const [v, setV] = useState<Record<Key, string>>({
    title: '',
    type: '',
    scope: '',
    department: '',
    site: '',
    start: addDays(DEMO_TODAY, 21).slice(0, 10),
    end: addDays(DEMO_TODAY, 23).slice(0, 10),
    leadAuditor: '',
    auditee: '',
    standard: '',
    checklist: '',
    objectives: '',
    notes: '',
  })
  const [team, setTeam] = useState<string[]>([])
  const [errors, setErrors] = useState<Key[]>([])
  const set = (k: Key) => (value: string) => setV((p) => ({ ...p, [k]: value }))
  const err = (k: Key) => errors.includes(k)
  const dateError = v.start && v.end && v.end < v.start

  const submit = (mode: 'draft' | 'plan') => {
    const missing = mode === 'draft' ? (v.title ? [] : (['title'] as Key[])) : REQUIRED.filter((k) => !v[k].trim())
    setErrors(missing)
    if (missing.length || (mode === 'plan' && dateError)) {
      toast.error('Complete the required fields')
      return
    }
    toast.success(staticNotice(mode === 'draft' ? 'Audit saved as draft' : 'Audit AUD-26-017 planned'))
    router.push('/audits/register')
  }

  const text = (k: Key, label: string, props: React.ComponentProps<typeof Input> = {}) => (
    <Field data-invalid={err(k) || undefined}>
      <FieldLabel htmlFor={fid(k)}>{label}</FieldLabel>
      <Input id={fid(k)} value={v[k]} onChange={(e) => set(k)(e.target.value)} aria-invalid={err(k) || undefined} {...props} />
      {err(k) && <FieldError>This field is required.</FieldError>}
    </Field>
  )
  const select = (k: Key, label: string, options: readonly string[], description?: string) => (
    <Field data-invalid={err(k) || undefined}>
      <FieldLabel htmlFor={fid(k)}>{label}</FieldLabel>
      <SimpleSelect id={fid(k)} value={v[k]} onChange={set(k)} options={options} placeholder="Select" invalid={err(k)} />
      {description && <FieldDescription>{description}</FieldDescription>}
      {err(k) && <FieldError>This field is required.</FieldError>}
    </Field>
  )

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Audit management', href: '/audits' }, { label: 'Create audit' }]}
        eyebrow="Audit management"
        title="Create audit"
        description="Plan an audit and attach a checklist. Fields marked * are required."
      />
      <AuditSubnav />
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          submit('plan')
        }}
        className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]"
      >
        <div className="flex min-w-0 flex-col gap-6">
          <SectionCard title="Audit definition">
            <FieldGroup className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">{text('title', 'Audit title *', { placeholder: 'e.g. QC laboratory data integrity audit' })}</div>
              {select('type', 'Audit type *', AUDIT_TYPES, 'Supplier and Customer are product-suite categories.')}
              {select('standard', 'Applicable standard *', STANDARDS)}
              <Field className="sm:col-span-2" data-invalid={err('scope') || undefined}>
                <FieldLabel htmlFor={fid('scope')}>Scope *</FieldLabel>
                <Textarea id={fid('scope')} rows={3} value={v.scope} onChange={(e) => set('scope')(e.target.value)} placeholder="Areas, processes, systems and products covered" aria-invalid={err('scope') || undefined} />
                {err('scope') && <FieldError>This field is required.</FieldError>}
              </Field>
              {select('department', 'Department *', AUDIT_DEPARTMENTS)}
              {select('site', 'Site *', AUDIT_SITES)}
              {text('start', 'Planned start date *', { type: 'date' })}
              <Field data-invalid={err('end') || dateError || undefined}>
                <FieldLabel htmlFor={fid('end')}>Planned end date *</FieldLabel>
                <Input id={fid('end')} type="date" value={v.end} min={v.start} onChange={(e) => set('end')(e.target.value)} aria-invalid={err('end') || dateError || undefined} />
                {dateError && <FieldError>End date must be on or after the start date.</FieldError>}
              </Field>
            </FieldGroup>
          </SectionCard>

          <SectionCard title="People">
            <FieldGroup className="grid gap-4 sm:grid-cols-2">
              {select('leadAuditor', 'Lead auditor *', AUDITORS)}
              {text('auditee', 'Auditee *', { placeholder: 'Name and role' })}
              <fieldset className="flex flex-col gap-2 sm:col-span-2">
                <legend className="mb-2 text-sm font-medium">Audit team</legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {AUDITORS.map((a) => {
                    const checked = team.includes(a) || v.leadAuditor === a
                    return (
                      <label key={a} className="flex items-center gap-2 rounded-md border px-2.5 py-2 text-sm has-[[data-checked]]:border-primary/40 has-[[data-checked]]:bg-primary/5">
                        <Checkbox checked={checked} disabled={v.leadAuditor === a} onCheckedChange={(c) => setTeam((t) => (c ? [...t, a] : t.filter((x) => x !== a)))} />
                        {a}
                      </label>
                    )
                  })}
                </div>
              </fieldset>
            </FieldGroup>
          </SectionCard>

          <SectionCard title="Objectives, checklist and notes">
            <FieldGroup className="grid gap-4">
              <Field>
                <FieldLabel htmlFor={fid('objectives')}>Objectives</FieldLabel>
                <Textarea id={fid('objectives')} rows={3} value={v.objectives} onChange={(e) => set('objectives')(e.target.value)} placeholder="One objective per line" />
              </Field>
              {select('checklist', 'Checklist template *', CHECKLIST_TEMPLATES, 'The checklist can be edited after the audit is planned.')}
              <Field>
                <FieldLabel htmlFor={fid('notes')}>Notes</FieldLabel>
                <Textarea id={fid('notes')} rows={2} value={v.notes} onChange={(e) => set('notes')(e.target.value)} />
              </Field>
            </FieldGroup>
          </SectionCard>
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-4 lg:self-start">
          <SectionCard title="Summary">
            <dl className="flex flex-col gap-3 text-sm">
              <div className="flex flex-col gap-1">
                <dt className="text-xs text-muted-foreground">Audit ID</dt>
                <dd className="font-mono">AUD-26-017 (on save)</dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="text-xs text-muted-foreground">Type</dt>
                <dd>{v.type ? <AuditTypeBadge type={v.type as AuditType} /> : '—'}</dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="text-xs text-muted-foreground">Team</dt>
                <dd>{[v.leadAuditor, ...team.filter((t) => t !== v.leadAuditor)].filter(Boolean).join(', ') || '—'}</dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="text-xs text-muted-foreground">First workflow step</dt>
                <dd>Plan Audit → Create Checklist</dd>
              </div>
            </dl>
            {(SUITE_AUDIT_TYPES as readonly string[]).includes(v.type) && <p className="text-xs text-muted-foreground">{v.type} audits are a product-suite category, not part of the reference documents.</p>}
          </SectionCard>
          <div className="flex flex-col gap-2">
            <Button type="submit">Plan audit</Button>
            <Button type="button" variant="outline" onClick={() => submit('draft')}>
              Save as draft
            </Button>
            <Button variant="ghost" render={<Link href="/audits" />} nativeButton={false}>
              Cancel
            </Button>
          </div>
        </aside>
      </form>
    </>
  )
}
