'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { AREAS, CURRENT_USER, PEOPLE } from '@/lib/demo-data'
import { REVIEW_INTERVALS } from '@/lib/demo-risk-data'
import { DemoNotice } from '../demo-notice'
import { FormSection } from '../form-section'
import { PageHeader } from '../page-header'
import { SimpleSelect } from '../simple-select'
import { useWorkspace } from '../workspace-store'

const NO_LINK = 'None'
const FIELDS = ['title', 'scope', 'area', 'owner'] as const
type FieldKey = (typeof FIELDS)[number]
type Errors = Partial<Record<FieldKey, string>>

export function RiskForm() {
  const router = useRouter()
  const params = useSearchParams()
  const { createRisk, deviations, changes, capas } = useWorkspace()
  const linkOptions = [NO_LINK, ...changes.map((c) => c.id), ...deviations.map((d) => d.id), ...capas.map((c) => c.id)]
  const initialLink = params.get('source') ?? ''
  const [values, setValues] = useState({
    title: '',
    scope: '',
    area: '',
    owner: CURRENT_USER.name,
    reviewInterval: '24 months',
    linkedRecord: linkOptions.includes(initialLink) ? initialLink : NO_LINK,
  })
  const [errors, setErrors] = useState<Errors>({})
  const set = (key: keyof typeof values) => (value: string) => setValues((v) => ({ ...v, [key]: value }))
  const invalid = (key: FieldKey) => (errors[key] ? true : undefined)

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const e: Errors = {}
    if (values.title.trim().length < 5) e.title = 'Enter a title of at least 5 characters.'
    if (values.scope.trim().length < 20) e.scope = 'Describe the scope in at least 20 characters.'
    if (!values.area) e.area = 'Select the area in scope.'
    if (!values.owner) e.owner = 'Assign an assessment owner.'
    setErrors(e)
    const first = FIELDS.find((f) => e[f])
    if (first) {
      document.getElementById(`risk-${first}`)?.focus()
      return
    }
    const created = createRisk({
      title: values.title.trim(),
      scope: values.scope.trim(),
      area: values.area,
      owner: values.owner,
      reviewIntervalMonths: Number.parseInt(values.reviewInterval, 10),
      linkedRecords: values.linkedRecord && values.linkedRecord !== NO_LINK ? [values.linkedRecord] : [],
    })
    toast.success(`${created.id} created as Draft`, { description: 'Add failure modes, then start the risk analysis.' })
    router.push(`/quality/risk-management/${created.id}`)
  }

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Quality management', href: '/quality' }, { label: 'Risk management', href: '/quality/risk-management' }, { label: 'New risk assessment' }]}
        eyebrow="New record"
        title="Start a risk assessment"
        description="Assessments start as Draft. Failure modes are scored on the record page using FMEA."
      />
      <DemoNotice>The record is added to this session&apos;s demo data only and is not persisted.</DemoNotice>
      <form noValidate onSubmit={onSubmit} className="rounded-xl border bg-card p-6">
        <FormSection title="Scope" description="What process, system or equipment is being assessed.">
          <Field data-invalid={invalid('title')}>
            <FieldLabel htmlFor="risk-title">Title</FieldLabel>
            <Input id="risk-title" value={values.title} onChange={(e) => set('title')(e.target.value)} aria-invalid={invalid('title')} />
            {errors.title && <FieldError>{errors.title}</FieldError>}
          </Field>
          <Field data-invalid={invalid('scope')}>
            <FieldLabel htmlFor="risk-scope">Scope and boundaries</FieldLabel>
            <Textarea id="risk-scope" rows={3} value={values.scope} onChange={(e) => set('scope')(e.target.value)} aria-invalid={invalid('scope')} />
            <FieldDescription>Define the process steps in and out of scope.</FieldDescription>
            {errors.scope && <FieldError>{errors.scope}</FieldError>}
          </Field>
        </FormSection>

        <FormSection title="Ownership and review">
          <div className="grid gap-6 sm:grid-cols-2">
            <Field data-invalid={invalid('area')}>
              <FieldLabel htmlFor="risk-area">Area</FieldLabel>
              <SimpleSelect id="risk-area" value={values.area} onChange={set('area')} options={AREAS} placeholder="Select area" invalid={Boolean(errors.area)} />
              {errors.area && <FieldError>{errors.area}</FieldError>}
            </Field>
            <Field data-invalid={invalid('owner')}>
              <FieldLabel htmlFor="risk-owner">Assessment owner</FieldLabel>
              <SimpleSelect id="risk-owner" value={values.owner} onChange={set('owner')} options={PEOPLE} placeholder="Select owner" invalid={Boolean(errors.owner)} />
              {errors.owner && <FieldError>{errors.owner}</FieldError>}
            </Field>
            <Field>
              <FieldLabel htmlFor="risk-interval">Periodic review interval</FieldLabel>
              <SimpleSelect id="risk-interval" value={values.reviewInterval} onChange={set('reviewInterval')} options={REVIEW_INTERVALS} placeholder="Select interval" />
              <FieldDescription>The next review is scheduled when QA accepts the residual risk.</FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="risk-link">Linked record (optional)</FieldLabel>
              <SimpleSelect id="risk-link" value={values.linkedRecord} onChange={set('linkedRecord')} options={linkOptions} placeholder="Select record" />
              <FieldDescription>A change request, deviation or CAPA that triggered this assessment.</FieldDescription>
            </Field>
          </div>
        </FormSection>

        <div className="flex flex-col-reverse gap-2 border-t pt-6 sm:flex-row sm:justify-end">
          <Button variant="outline" render={<Link href="/quality/risk-management" />} nativeButton={false}>
            Cancel
          </Button>
          <Button type="submit">Create draft</Button>
        </div>
      </form>
    </>
  )
}
