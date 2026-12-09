'use client'

import { useId, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { PageHeader, type Crumb } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { SimpleSelect } from '@/components/ilcp/simple-select'
import { ProposedTag, SectionCard, staticNotice } from '@/components/ilcp/ops/ops-shared'
import { cn } from '@/lib/utils'

export type FormFieldDef = {
  key: string
  label: string
  type?: 'text' | 'date' | 'number' | 'select' | 'textarea' | 'email'
  options?: readonly string[]
  required?: boolean
  proposed?: boolean
  placeholder?: string
  description?: string
  wide?: boolean
}

export type FormSectionDef = { title: string; description?: string; proposed?: boolean; fields: FormFieldDef[] }

export function OpsForm({
  breadcrumbs,
  eyebrow,
  title,
  description,
  subnav,
  sections,
  initial = {},
  cancelHref,
  submitLabel,
  successHref,
  aside,
}: {
  breadcrumbs: Crumb[]
  eyebrow: string
  title: string
  description: string
  subnav: React.ReactNode
  sections: FormSectionDef[]
  initial?: Record<string, string>
  cancelHref: string
  submitLabel: string
  successHref: string
  aside?: (values: Record<string, string>) => React.ReactNode
}) {
  const router = useRouter()
  const uid = useId()
  const [values, setValues] = useState<Record<string, string>>(initial)
  const [submitted, setSubmitted] = useState(false)
  const all = sections.flatMap((s) => s.fields)
  const missing = (f: FormFieldDef) => submitted && f.required && !values[f.key]?.trim()

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    if (all.some((f) => f.required && !values[f.key]?.trim())) {
      toast.error('Complete the required fields marked *')
      return
    }
    toast.success(staticNotice(submitLabel))
    router.push(successHref)
  }

  const renderField = (f: FormFieldDef) => {
    const id = `${uid}-${f.key}`
    const invalid = missing(f) || undefined
    const value = values[f.key] ?? ''
    const set = (v: string) => setValues((s) => ({ ...s, [f.key]: v }))
    return (
      <Field key={f.key} data-invalid={invalid} className={cn(f.wide && 'sm:col-span-2')}>
        <FieldLabel htmlFor={id}>
          {f.label}
          {f.required && ' *'}
          {f.proposed && <ProposedTag />}
        </FieldLabel>
        {f.type === 'select' ? (
          <SimpleSelect id={id} value={value} options={f.options ?? []} placeholder={f.placeholder ?? `Select ${f.label.toLowerCase()}`} onChange={set} invalid={invalid} />
        ) : f.type === 'textarea' ? (
          <Textarea id={id} value={value} placeholder={f.placeholder} onChange={(e) => set(e.target.value)} aria-invalid={invalid} rows={3} />
        ) : (
          <Input id={id} type={f.type ?? 'text'} value={value} placeholder={f.placeholder} onChange={(e) => set(e.target.value)} aria-invalid={invalid} />
        )}
        {f.description && <FieldDescription>{f.description}</FieldDescription>}
        {invalid && <FieldError>This field is required.</FieldError>}
      </Field>
    )
  }

  return (
    <>
      <PageHeader breadcrumbs={breadcrumbs} eyebrow={eyebrow} title={title} description={description} />
      {subnav}
      <form onSubmit={submit} noValidate className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="flex flex-col gap-6">
          <DemoNotice>Static design preview. Saving only shows a confirmation; no record is created. Fields marked Proposed are suggested additions beyond the source requirements.</DemoNotice>
          {sections.map((s) => (
            <SectionCard
              key={s.title}
              title={
                <>
                  {s.title}
                  {s.proposed && <ProposedTag />}
                </>
              }
              description={s.description}
            >
              <FieldGroup className="grid gap-4 sm:grid-cols-2">{s.fields.map(renderField)}</FieldGroup>
            </SectionCard>
          ))}
          <div className="flex justify-end gap-2">
            <Button variant="outline" render={<Link href={cancelHref} />} nativeButton={false}>
              Cancel
            </Button>
            <Button type="submit">{submitLabel}</Button>
          </div>
        </div>
        {aside && <aside className="flex flex-col gap-4 lg:sticky lg:top-4 lg:self-start">{aside(values)}</aside>}
      </form>
    </>
  )
}
