'use client'

import Link from 'next/link'
import { useId, useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { FileUp, Paperclip } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { PageHeader } from '@/components/ilcp/page-header'
import { SimpleSelect } from '@/components/ilcp/simple-select'
import { ConfigurableTag, SectionCard, SopSubnav, staticNotice } from '@/components/ilcp/sop/sop-shared'
import { DEMO_TODAY, addDays } from '@/lib/format'
import { SOP_CATEGORIES, SOP_DEPARTMENTS, SOP_PEOPLE, SOP_SITES, sops, type Sop } from '@/lib/sop-data'

const REQUIRED = ['number', 'title', 'department', 'version', 'effectiveDate', 'reviewDate', 'author', 'category'] as const
type Key = (typeof REQUIRED)[number] | 'owner' | 'purpose' | 'scope' | 'reviewer' | 'approver' | 'revisionSummary'
type Values = Record<Key, string>

function initialValues(sop?: Sop): Values {
  return {
    number: sop?.number ?? 'SOP-QA-043',
    title: sop?.title ?? '',
    department: sop?.department ?? '',
    version: sop?.version ?? '1.0',
    effectiveDate: sop?.effectiveDate ?? addDays(DEMO_TODAY, 30),
    reviewDate: sop?.reviewDate ?? addDays(DEMO_TODAY, 30 + 730),
    author: sop?.author ?? '',
    category: sop?.category ?? '',
    owner: sop?.owner ?? '',
    purpose: sop?.purpose ?? '',
    scope: sop?.scope ?? '',
    reviewer: sop?.reviewer ?? '',
    approver: sop?.approver ?? '',
    revisionSummary: sop?.revisionSummary ?? 'Initial issue.',
  }
}

const labels: Record<Key, string> = {
  number: 'SOP number',
  title: 'Title',
  department: 'Department',
  version: 'Version',
  effectiveDate: 'Effective date',
  reviewDate: 'Review date',
  author: 'Author',
  category: 'Category',
  owner: 'Document owner',
  purpose: 'Purpose',
  scope: 'Scope',
  reviewer: 'Reviewer',
  approver: 'Approver',
  revisionSummary: 'Revision summary',
}

export function SopForm({ sop }: { sop?: Sop }) {
  const id = useId()
  const router = useRouter()
  const [values, setValues] = useState<Values>(() => initialValues(sop))
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({})
  const [sites, setSites] = useState<string[]>(sop?.sites ?? [SOP_SITES[0]])
  const [related, setRelated] = useState<string[]>(sop?.relatedDocuments.map((d) => d.number) ?? [])
  const [fileName, setFileName] = useState(sop?.attachment.name ?? '')
  const editing = Boolean(sop)
  const fid = (key: string) => `${id}-${key}`

  const set = (key: Key) => (value: string) => {
    setValues((v) => ({ ...v, [key]: value }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const validate = () => {
    const next: Partial<Record<Key, string>> = {}
    for (const key of REQUIRED) if (!values[key].trim()) next[key] = `${labels[key]} is required.`
    if (values.effectiveDate && values.reviewDate && values.reviewDate <= values.effectiveDate) next.reviewDate = 'Review date must be after the effective date.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const submit = (intent: 'draft' | 'review') => {
    if (!validate()) {
      toast.error('Complete the highlighted fields')
      return
    }
    toast.success(staticNotice(intent === 'draft' ? `${values.number} saved as draft` : `${values.number} submitted for review`))
    router.push(sop ? `/sop-issuance/${sop.id}` : '/sop-issuance/register')
  }

  const text = (key: Key, opts: { type?: string; hint?: string; multiline?: boolean } = {}) => (
    <Field data-invalid={Boolean(errors[key]) || undefined}>
      <FieldLabel htmlFor={fid(key)}>{labels[key]}</FieldLabel>
      {opts.multiline ? (
        <Textarea id={fid(key)} rows={3} value={values[key]} onChange={(e) => set(key)(e.target.value)} aria-invalid={Boolean(errors[key])} />
      ) : (
        <Input id={fid(key)} type={opts.type ?? 'text'} value={values[key]} onChange={(e) => set(key)(e.target.value)} aria-invalid={Boolean(errors[key])} />
      )}
      {opts.hint && <FieldDescription>{opts.hint}</FieldDescription>}
      {errors[key] && <FieldError>{errors[key]}</FieldError>}
    </Field>
  )

  const select = (key: Key, options: readonly string[], placeholder: string) => (
    <Field data-invalid={Boolean(errors[key]) || undefined}>
      <FieldLabel htmlFor={fid(key)}>{labels[key]}</FieldLabel>
      <SimpleSelect id={fid(key)} value={values[key]} onChange={set(key)} options={[...options]} placeholder={placeholder} invalid={Boolean(errors[key])} />
      {errors[key] && <FieldError>{errors[key]}</FieldError>}
    </Field>
  )

  const toggle = (list: string[], setList: (v: string[]) => void, value: string) =>
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value])

  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: 'SOP issuance', href: '/sop-issuance' },
          ...(sop ? [{ label: sop.number, href: `/sop-issuance/${sop.id}` }] : []),
          { label: editing ? 'Edit' : 'Create SOP' },
        ]}
        eyebrow="SOP issuance"
        title={editing ? `Edit ${sop?.number}` : 'Create SOP'}
        description="Fields from the reference documents are listed first. Fields tagged as configurable additions are proposed extensions an administrator can switch on or off."
      />
      {!editing && <SopSubnav />}

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          submit('review')
        }}
        className="flex flex-col gap-6"
      >
        <SectionCard title="SOP details" description="Fields required by the SOP issuance reference.">
          <FieldGroup className="grid gap-4 sm:grid-cols-2">
            {text('number', { hint: 'Auto-assigned on creation; format SOP-<dept>-<seq>.' })}
            {text('version', { hint: 'Major versions for content change, minor for editorial.' })}
            <div className="sm:col-span-2">{text('title')}</div>
            {select('department', SOP_DEPARTMENTS, 'Select department')}
            {select('category', SOP_CATEGORIES, 'Select category')}
            {select('author', SOP_PEOPLE, 'Select author')}
            <div className="hidden sm:block" aria-hidden />
            {text('effectiveDate', { type: 'date' })}
            {text('reviewDate', { type: 'date', hint: 'Periodic review, typically two years after the effective date.' })}
          </FieldGroup>

          <Field>
            <FieldLabel htmlFor={fid('attachment')}>Attachment</FieldLabel>
            <label
              htmlFor={fid('attachment')}
              className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed bg-muted/30 px-4 py-6 text-center text-sm hover:border-ring/50 hover:bg-accent/40"
            >
              {fileName ? (
                <span className="inline-flex items-center gap-2 font-medium text-foreground">
                  <Paperclip className="size-4" aria-hidden />
                  {fileName}
                </span>
              ) : (
                <>
                  <FileUp className="size-5 text-muted-foreground" aria-hidden />
                  <span className="font-medium text-foreground">Choose the SOP document</span>
                  <span className="text-xs text-muted-foreground">PDF or DOCX, up to 25 MB. The file stays in your browser.</span>
                </>
              )}
            </label>
            <input id={fid('attachment')} type="file" accept=".pdf,.docx" className="sr-only" onChange={(e) => setFileName(e.target.files?.[0]?.name ?? '')} />
          </Field>
        </SectionCard>

        <SectionCard title="Additional metadata" description="Proposed fields that are not in the reference documents." action={<ConfigurableTag />}>
          <FieldGroup className="grid gap-4 sm:grid-cols-2">
            {select('owner', SOP_PEOPLE, 'Select owner')}
            <div className="hidden sm:block" aria-hidden />
            {select('reviewer', SOP_PEOPLE, 'Select reviewer')}
            {select('approver', SOP_PEOPLE, 'Select approver')}
            <div className="sm:col-span-2">{text('purpose', { multiline: true })}</div>
            <div className="sm:col-span-2">{text('scope', { multiline: true })}</div>
            <div className="sm:col-span-2">{text('revisionSummary', { multiline: true, hint: 'Describe what changed and why. Shown in the revision history.' })}</div>
          </FieldGroup>

          <div className="grid gap-6 sm:grid-cols-2">
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1 text-sm font-medium text-foreground">Applicable sites</legend>
              {SOP_SITES.map((site) => (
                <Field key={site} orientation="horizontal">
                  <Checkbox id={fid(site)} checked={sites.includes(site)} onCheckedChange={() => toggle(sites, setSites, site)} />
                  <FieldLabel htmlFor={fid(site)} className="font-normal">
                    {site}
                  </FieldLabel>
                </Field>
              ))}
            </fieldset>
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1 text-sm font-medium text-foreground">Related documents</legend>
              {sops
                .filter((s) => s.id !== sop?.id)
                .slice(0, 6)
                .map((s) => (
                  <Field key={s.id} orientation="horizontal">
                    <Checkbox id={fid(s.id)} checked={related.includes(s.number)} onCheckedChange={() => toggle(related, setRelated, s.number)} />
                    <FieldLabel htmlFor={fid(s.id)} className="font-normal">
                      <span className="font-mono text-xs">{s.number}</span> {s.title}
                    </FieldLabel>
                  </Field>
                ))}
            </fieldset>
          </div>
        </SectionCard>

        <div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
          <Button variant="ghost" render={<Link href={sop ? `/sop-issuance/${sop.id}` : '/sop-issuance/register'} />} nativeButton={false}>
            Cancel
          </Button>
          <Button type="button" variant="outline" onClick={() => submit('draft')}>
            Save draft
          </Button>
          <Button type="submit">Submit for review</Button>
        </div>
      </form>
    </>
  )
}
