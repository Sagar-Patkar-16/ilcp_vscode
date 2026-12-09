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
import { DEMO_TODAY } from '@/lib/format'
import { logFlow, newId, updateInvestigation } from '@/lib/qms-flow'
import { ESIGN, reviewersFor } from '@/lib/esign-catalog'
import { AttachmentList } from '../attachment-list'
import { EsignModal, useSigner, type EsignRequest } from '../qms/esign-modal'
import { DemoNotice } from '../demo-notice'
import { FormSection } from '../form-section'
import { PageHeader } from '../page-header'
import { SimpleSelect } from '../simple-select'
import { useWorkspace } from '../workspace-store'

type Errors = Partial<Record<'title' | 'description' | 'area' | 'owner' | 'occurredOn', string>>

export function DeviationForm() {
  const router = useRouter()
  const { createDeviation, transitionDeviation } = useWorkspace()
  const signer = useSigner()
  const [esign, setEsign] = useState<EsignRequest | null>(null)
  const [values, setValues] = useState({
    title: '',
    description: '',
    area: '',
    owner: CURRENT_USER.name,
    occurredOn: DEMO_TODAY.slice(0, 10),
    product: '',
    batch: '',
  })
  const [errors, setErrors] = useState<Errors>({})
  const set = (key: keyof typeof values) => (value: string) => setValues((v) => ({ ...v, [key]: value }))

  const validate = (): Errors => {
    const e: Errors = {}
    if (values.title.trim().length < 5) e.title = 'Enter a title of at least 5 characters.'
    if (values.description.trim().length < 20) e.description = 'Describe the event in at least 20 characters.'
    if (!values.area) e.area = 'Select the area where the event occurred.'
    if (!values.owner) e.owner = 'Assign a record owner.'
    if (!values.occurredOn) e.occurredOn = 'Enter the date the event occurred.'
    else if (values.occurredOn > DEMO_TODAY.slice(0, 10)) e.occurredOn = 'Occurrence date cannot be in the future.'
    return e
  }

  const check = () => {
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length > 0) {
      document.getElementById(`dev-${Object.keys(e)[0]}`)?.focus()
      return false
    }
    return true
  }

  const create = () =>
    createDeviation({
      title: values.title.trim(),
      description: values.description.trim(),
      area: values.area,
      owner: values.owner,
      occurredOn: `${values.occurredOn}T00:00:00.000Z`,
      product: values.product.trim() || undefined,
      batch: values.batch.trim() || undefined,
    })

  const saveDraft = (event: FormEvent) => {
    event.preventDefault()
    if (!check()) return
    const created = create()
    logFlow({ recordId: created.id, user: signer.name, role: signer.role, action: 'Draft saved', toStatus: 'Draft' })
    toast.success(`${created.id} saved as draft`, { description: 'The investigation has not been started.' })
    router.push(`/quality/deviations/${created.id}`)
  }

  const submit = () => {
    if (!check()) return
    setEsign({
      ...ESIGN.deviation.submit,
      recordId: 'NEW-DEVIATION',
      selectPerson: { label: 'Select reviewer', options: reviewersFor(signer.name) },
      confirmLabel: 'Sign and raise deviation',
      onSigned: (sig, comment, reviewer) => {
        const created = create()
        transitionDeviation(created.id, 'submit', comment)
        updateInvestigation(created.id, (i) => ({
          ...i,
          review: {
            initiator: signer.name,
            reviewer,
            status: 'Pending review',
            history: [{ id: newId('RV'), at: sig.at, by: signer.name, role: signer.role, action: 'Submitted for review', to: reviewer, reason: sig.reason, comment: comment || undefined, signatureId: sig.id }],
          },
        }))
        logFlow({ recordId: created.id, user: signer.name, role: signer.role, action: 'Deviation raised and sent for review', detail: `Reviewer: ${reviewer} · ${sig.reason}${comment ? ` · ${comment}` : ''}`, fromStatus: 'Draft', toStatus: 'Submitted', signatureId: sig.id })
        toast.success(`${created.id} raised`, { description: `Sent to ${reviewer} for review.` })
        router.push(`/quality/deviations/${created.id}`)
      },
    })
  }

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Quality management', href: '/quality' }, { label: 'Deviations', href: '/quality/deviations' }, { label: 'Report deviation' }]}
        eyebrow="New record"
        title="Report a deviation"
        description="Save a draft to finish later, or raise it with your electronic signature. You choose a reviewer when signing; after review it goes to the QA Manager."
      />
      <DemoNotice>The record is added to this session&apos;s demo data only and is not persisted.</DemoNotice>
      <form noValidate onSubmit={saveDraft} className="rounded-xl border bg-card p-6">
        <FormSection title="Event details" description="What happened, when, and where. Severity is not classified at this step.">
          <Field data-invalid={errors.title ? true : undefined}>
            <FieldLabel htmlFor="dev-title">Title</FieldLabel>
            <Input id="dev-title" value={values.title} onChange={(e) => set('title')(e.target.value)} aria-invalid={errors.title ? true : undefined} />
            {errors.title && <FieldError>{errors.title}</FieldError>}
          </Field>
          <Field data-invalid={errors.description ? true : undefined}>
            <FieldLabel htmlFor="dev-description">Description</FieldLabel>
            <Textarea id="dev-description" rows={4} value={values.description} onChange={(e) => set('description')(e.target.value)} aria-invalid={errors.description ? true : undefined} />
            <FieldDescription>Include the observed condition, the expected condition and any immediate containment.</FieldDescription>
            {errors.description && <FieldError>{errors.description}</FieldError>}
          </Field>
          <div className="grid gap-6 sm:grid-cols-2">
            <Field data-invalid={errors.occurredOn ? true : undefined}>
              <FieldLabel htmlFor="dev-occurredOn">Date occurred</FieldLabel>
              <Input id="dev-occurredOn" type="date" max={DEMO_TODAY.slice(0, 10)} value={values.occurredOn} onChange={(e) => set('occurredOn')(e.target.value)} aria-invalid={errors.occurredOn ? true : undefined} />
              {errors.occurredOn && <FieldError>{errors.occurredOn}</FieldError>}
            </Field>
          </div>
        </FormSection>

        <FormSection title="Location and ownership" description="Where it occurred and who is accountable.">
          <div className="grid gap-6 sm:grid-cols-2">
            <Field data-invalid={errors.area ? true : undefined}>
              <FieldLabel htmlFor="dev-area">Area</FieldLabel>
              <SimpleSelect id="dev-area" value={values.area} onChange={set('area')} options={AREAS} placeholder="Select area" invalid={Boolean(errors.area)} />
              {errors.area && <FieldError>{errors.area}</FieldError>}
            </Field>
            <Field data-invalid={errors.owner ? true : undefined}>
              <FieldLabel htmlFor="dev-owner">Record owner</FieldLabel>
              <SimpleSelect id="dev-owner" value={values.owner} onChange={set('owner')} options={PEOPLE} placeholder="Select owner" invalid={Boolean(errors.owner)} />
              {errors.owner && <FieldError>{errors.owner}</FieldError>}
            </Field>
          </div>
        </FormSection>

        <FormSection title="Affected material" description="Optional. Leave blank if no product or batch is affected.">
          <div className="grid gap-6 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="dev-product">Product</FieldLabel>
              <Input id="dev-product" value={values.product} onChange={(e) => set('product')(e.target.value)} />
            </Field>
            <Field>
              <FieldLabel htmlFor="dev-batch">Batch number</FieldLabel>
              <Input id="dev-batch" value={values.batch} onChange={(e) => set('batch')(e.target.value)} placeholder="e.g. B26-0930" />
            </Field>
          </div>
        </FormSection>

        <FormSection title="Attachments" description="Supporting evidence such as photos, printouts or logbook pages.">
          <AttachmentList attachments={[]} />
        </FormSection>

        <div className="flex flex-col-reverse gap-2 border-t pt-6 sm:flex-row sm:justify-end">
          <Button variant="outline" render={<Link href="/quality/deviations" />} nativeButton={false}>
            Cancel
          </Button>
          <Button type="submit" variant="outline">
            Save as draft
          </Button>
          <Button type="button" onClick={submit} disabled={!signer.canSign}>
            Submit for review
          </Button>
        </div>
        {!signer.canSign && <p className="mt-3 text-right text-xs text-muted-foreground">Your role cannot sign submissions.</p>}
      </form>
      <EsignModal request={esign} onClose={() => setEsign(null)} />
    </>
  )
}
