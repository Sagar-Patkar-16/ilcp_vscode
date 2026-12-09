'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { AREAS, CURRENT_USER, PEOPLE } from '@/lib/demo-data'
import { COMPLAINT_CHANNELS, EVENT_KINDS, eventHref } from '@/lib/event-workflow'
import { DEMO_TODAY } from '@/lib/format'
import type { EventKind, Severity } from '@/lib/types'
import { DemoNotice } from '../demo-notice'
import { FormSection } from '../form-section'
import { PageHeader } from '../page-header'
import { SimpleSelect } from '../simple-select'
import { useWorkspace } from '../workspace-store'

const SEVERITIES: Severity[] = ['Minor', 'Major', 'Critical']

type Values = {
  title: string
  description: string
  severity: string
  area: string
  owner: string
  occurredOn: string
  product: string
  batch: string
  immediateAction: string
  customer: string
  channel: string
  material: string
  quantity: string
  supplier: string
}
type FieldKey = keyof Values

const requiredFor = (kind: EventKind): FieldKey[] => {
  const base: FieldKey[] = ['title', 'description', 'severity', 'area', 'owner', 'occurredOn']
  if (kind === 'Incident') return [...base, 'immediateAction']
  if (kind === 'Complaint') return [...base, 'customer', 'channel', 'product']
  return [...base, 'material', 'batch', 'quantity']
}

export function EventForm({ kind }: { kind: EventKind }) {
  const config = EVENT_KINDS[kind]
  const router = useRouter()
  const { createEvent } = useWorkspace()
  const [values, setValues] = useState<Values>({
    title: '',
    description: '',
    severity: '',
    area: '',
    owner: CURRENT_USER.name,
    occurredOn: DEMO_TODAY.slice(0, 10),
    product: '',
    batch: '',
    immediateAction: '',
    customer: '',
    channel: '',
    material: '',
    quantity: '',
    supplier: '',
  })
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({})
  const set = (key: FieldKey) => (value: string) => setValues((v) => ({ ...v, [key]: value }))
  const invalid = (key: FieldKey) => (errors[key] ? true : undefined)
  const fieldId = (key: FieldKey) => `event-${key}`

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const required = requiredFor(kind)
    const e: Partial<Record<FieldKey, string>> = {}
    for (const key of required) if (!values[key].trim()) e[key] = 'This field is required.'
    if (values.title.trim() && values.title.trim().length < 5) e.title = 'Enter a title of at least 5 characters.'
    if (values.description.trim() && values.description.trim().length < 20) e.description = 'Describe what happened in at least 20 characters.'
    if (values.occurredOn && values.occurredOn > DEMO_TODAY.slice(0, 10)) e.occurredOn = 'The date cannot be in the future.'
    setErrors(e)
    const first = (Object.keys(values) as FieldKey[]).find((k) => e[k])
    if (first) {
      document.getElementById(fieldId(first))?.focus()
      return
    }
    const optional = (v: string) => v.trim() || undefined
    const created = createEvent({
      kind,
      title: values.title.trim(),
      description: values.description.trim(),
      severity: values.severity as Severity,
      area: values.area,
      owner: values.owner,
      occurredOn: new Date(`${values.occurredOn}T12:00:00.000Z`).toISOString(),
      product: optional(values.product),
      batch: optional(values.batch),
      immediateAction: optional(values.immediateAction),
      customer: optional(values.customer),
      channel: optional(values.channel),
      material: optional(values.material),
      quantity: optional(values.quantity),
      supplier: optional(values.supplier),
    })
    toast.success(`${created.id} reported`, { description: 'Accept it for triage to start the workflow.' })
    router.push(eventHref(created))
  }

  const text = (key: FieldKey, label: string, description?: string) => (
    <Field data-invalid={invalid(key)}>
      <FieldLabel htmlFor={fieldId(key)}>
        {label}
        {!requiredFor(kind).includes(key) && <span className="font-normal text-muted-foreground"> (optional)</span>}
      </FieldLabel>
      <Input id={fieldId(key)} value={values[key]} onChange={(ev) => set(key)(ev.target.value)} aria-invalid={invalid(key)} />
      {description && <FieldDescription>{description}</FieldDescription>}
      {errors[key] && <FieldError>{errors[key]}</FieldError>}
    </Field>
  )

  const select = (key: FieldKey, label: string, options: readonly string[], placeholder: string) => (
    <Field data-invalid={invalid(key)}>
      <FieldLabel htmlFor={fieldId(key)}>{label}</FieldLabel>
      <SimpleSelect id={fieldId(key)} value={values[key]} onChange={set(key)} options={[...options]} placeholder={placeholder} invalid={Boolean(errors[key])} />
      {errors[key] && <FieldError>{errors[key]}</FieldError>}
    </Field>
  )

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Quality management', href: '/quality' }, { label: config.label, href: config.href }, { label: config.newLabel }]}
        eyebrow="New record"
        title={config.newLabel}
        description={`New records start as Reported. Due dates are set from severity (Critical: ${config.dueDays.Critical} days).`}
      />
      <DemoNotice>The record is added to this session&apos;s demo data only and is not persisted.</DemoNotice>
      <form noValidate onSubmit={onSubmit} className="rounded-xl border bg-card p-6">
        <FormSection title="What happened" description="Describe the event factually. Avoid conclusions about root cause at this stage.">
          {text('title', 'Title')}
          <Field data-invalid={invalid('description')}>
            <FieldLabel htmlFor={fieldId('description')}>Description</FieldLabel>
            <Textarea id={fieldId('description')} rows={4} value={values.description} onChange={(ev) => set('description')(ev.target.value)} aria-invalid={invalid('description')} />
            {errors.description && <FieldError>{errors.description}</FieldError>}
          </Field>
          {kind === 'Incident' && (
            <Field data-invalid={invalid('immediateAction')}>
              <FieldLabel htmlFor={fieldId('immediateAction')}>Immediate action taken</FieldLabel>
              <Textarea id={fieldId('immediateAction')} rows={2} value={values.immediateAction} onChange={(ev) => set('immediateAction')(ev.target.value)} aria-invalid={invalid('immediateAction')} />
              <FieldDescription>Containment performed at the time, such as tagging equipment out of use.</FieldDescription>
              {errors.immediateAction && <FieldError>{errors.immediateAction}</FieldError>}
            </Field>
          )}
        </FormSection>

        {kind === 'Complaint' && (
          <FormSection title="Complainant and product">
            <div className="grid gap-6 sm:grid-cols-2">
              {text('customer', 'Customer or complainant')}
              {select('channel', 'Intake channel', COMPLAINT_CHANNELS, 'Select channel')}
              {text('product', 'Product')}
              {text('batch', 'Batch number', 'Leave blank if the complainant could not provide it.')}
            </div>
          </FormSection>
        )}

        {kind === 'Non-conformance' && (
          <FormSection title="Affected material" description="The material is treated as quarantined until a disposition is approved.">
            <div className="grid gap-6 sm:grid-cols-2">
              {text('material', 'Material or product')}
              {text('batch', 'Lot or batch number')}
              {text('quantity', 'Quantity affected', 'For example 480 kg or 3 reels.')}
              {text('supplier', 'Supplier')}
            </div>
          </FormSection>
        )}

        <FormSection title="Classification and ownership">
          <div className="grid gap-6 sm:grid-cols-2">
            {select('severity', 'Severity', SEVERITIES, 'Select severity')}
            {select('area', 'Area', AREAS, 'Select area')}
            {select('owner', 'Owner', PEOPLE, 'Select owner')}
            <Field data-invalid={invalid('occurredOn')}>
              <FieldLabel htmlFor={fieldId('occurredOn')}>{kind === 'Complaint' ? 'Date received' : 'Date occurred'}</FieldLabel>
              <Input id={fieldId('occurredOn')} type="date" max={DEMO_TODAY.slice(0, 10)} value={values.occurredOn} onChange={(ev) => set('occurredOn')(ev.target.value)} aria-invalid={invalid('occurredOn')} />
              {errors.occurredOn && <FieldError>{errors.occurredOn}</FieldError>}
            </Field>
            {kind === 'Incident' && text('product', 'Product')}
            {kind === 'Incident' && text('batch', 'Batch number')}
          </div>
        </FormSection>

        <div className="flex flex-col-reverse gap-2 border-t pt-6 sm:flex-row sm:justify-end">
          <Button variant="outline" render={<Link href={config.href} />} nativeButton={false}>
            Cancel
          </Button>
          <Button type="submit">Submit report</Button>
        </div>
      </form>
    </>
  )
}
