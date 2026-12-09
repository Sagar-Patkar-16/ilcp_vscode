'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { DEPARTMENTS } from '@/lib/admin-data'
import { PEOPLE } from '@/lib/demo-data'
import { emptyAction, emptyPlan, getInvestigation, logFlow, setPlan, useQmsFlow, type ActionDetail, type CapaPlan } from '@/lib/qms-flow'
import type { CapaSourceType, CapaType, TaskPriority } from '@/lib/types'
import { DemoNotice } from '../demo-notice'
import { PageHeader } from '../page-header'
import { SimpleSelect } from '../simple-select'
import { useWorkspace } from '../workspace-store'
import { EsignModal, useSigner, type EsignRequest } from '../qms/esign-modal'
import { AttachmentPicker, Section } from '../qms/qms-ui'

export const PERSON_OPTIONS = Array.from(new Set(['Sarah Miller', 'Rachel Chen', 'Priya Nair', ...PEOPLE]))
const SOURCE_TYPES: CapaSourceType[] = ['Deviation', 'Audit finding', 'Complaint', 'Trend review']
const today = () => new Date().toISOString().slice(0, 10)

export function ActionFields({ prefix, value, onChange, disabled, errors = {} }: { prefix: string; value: ActionDetail; onChange: (v: ActionDetail) => void; disabled?: boolean; errors?: Record<string, string> }) {
  const set = (k: keyof ActionDetail) => (v: string) => onChange({ ...value, [k]: v })
  const area = (k: 'description' | 'measures' | 'steps' | 'outcome', label: string, hint?: string) => (
    <Field data-invalid={errors[`${prefix}.${k}`] ? true : undefined}>
      <FieldLabel htmlFor={`${prefix}-${k}`}>{label}</FieldLabel>
      <Textarea id={`${prefix}-${k}`} rows={2} value={value[k]} disabled={disabled} onChange={(e) => set(k)(e.target.value)} aria-invalid={errors[`${prefix}.${k}`] ? true : undefined} />
      {hint && <FieldDescription>{hint}</FieldDescription>}
      {errors[`${prefix}.${k}`] && <FieldError>{errors[`${prefix}.${k}`]}</FieldError>}
    </Field>
  )
  return (
    <div className="flex flex-col gap-4">
      {area('description', 'Action description')}
      <div className="grid gap-4 sm:grid-cols-2">
        {area('measures', 'Measures to be taken')}
        {area('steps', 'Implementation steps', 'One step per line.')}
      </div>
      {area('outcome', 'Expected outcome')}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field data-invalid={errors[`${prefix}.owner`] ? true : undefined}>
          <FieldLabel htmlFor={`${prefix}-owner`}>Responsible person</FieldLabel>
          <SimpleSelect id={`${prefix}-owner`} value={value.owner} onChange={set('owner')} options={PERSON_OPTIONS} placeholder="Select person" disabled={disabled} invalid={Boolean(errors[`${prefix}.owner`])} />
          {errors[`${prefix}.owner`] && <FieldError>{errors[`${prefix}.owner`]}</FieldError>}
        </Field>
        <Field data-invalid={errors[`${prefix}.targetDate`] ? true : undefined}>
          <FieldLabel htmlFor={`${prefix}-targetDate`}>Target date</FieldLabel>
          <Input id={`${prefix}-targetDate`} type="date" value={value.targetDate} disabled={disabled} onChange={(e) => set('targetDate')(e.target.value)} aria-invalid={errors[`${prefix}.targetDate`] ? true : undefined} />
          {errors[`${prefix}.targetDate`] && <FieldError>{errors[`${prefix}.targetDate`]}</FieldError>}
        </Field>
      </div>
      <AttachmentPicker value={value.attachments} disabled={disabled} onChange={(attachments) => onChange({ ...value, attachments })} />
    </div>
  )
}

function validateAction(prefix: string, a: ActionDetail, e: Record<string, string>) {
  if (a.description.trim().length < 10) e[`${prefix}.description`] = 'Describe the action in at least 10 characters.'
  if (!a.measures.trim()) e[`${prefix}.measures`] = 'List the measures to be taken.'
  if (!a.outcome.trim()) e[`${prefix}.outcome`] = 'State the expected outcome.'
  if (!a.owner) e[`${prefix}.owner`] = 'Select who is responsible.'
  if (!a.targetDate) e[`${prefix}.targetDate`] = 'Set a target date.'
}

export function CapaForm({ sourceDeviationId }: { sourceDeviationId?: string }) {
  const router = useRouter()
  const flow = useQmsFlow()
  const signer = useSigner()
  const { deviations, createCapa, addCapaAction, transitionCapa } = useWorkspace()
  const linkable = deviations.filter((d) => d.status !== 'Draft' && d.status !== 'Cancelled')
  const source = linkable.find((d) => d.id === sourceDeviationId)
  const inv = source ? getInvestigation(flow, source.id) : undefined

  const [general, setGeneral] = useState({
    title: source?.title ?? '',
    description: inv?.description.summary || source?.description || '',
    rootCause: inv?.rca.rootCause ?? '',
    priority: (source?.severity === 'Critical' ? 'High' : source?.severity === 'Major' ? 'Medium' : source?.severity ? 'Low' : '') as TaskPriority | '',
    sourceType: 'Deviation' as CapaSourceType,
    sourceRef: source?.id ?? '',
  })
  const [plan, setPlanState] = useState<CapaPlan>(() => ({
    ...emptyPlan(),
    department: source?.area ? (DEPARTMENTS as readonly string[]).find((d) => d === source.area) ?? '' : '',
    initiatedOn: today(),
    linkedDeviation: source?.id,
    ownership: { capaOwner: signer.name, department: '', actionOwner: '', reviewers: [''], qaApprover: 'Sarah Miller', targetDate: '' },
  }))
  const [includePreventive, setIncludePreventive] = useState(true)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [esign, setEsign] = useState<EsignRequest | null>(null)
  const o = plan.ownership
  const setO = (patch: Partial<CapaPlan['ownership']>) => setPlanState((p) => ({ ...p, ownership: { ...p.ownership, ...patch } }))

  const validate = (full: boolean) => {
    const e: Record<string, string> = {}
    if (general.title.trim().length < 5) e.title = 'Enter a title of at least 5 characters.'
    if (!full) return e
    if (general.description.trim().length < 20) e.description = 'Describe the problem in at least 20 characters.'
    if (general.rootCause.trim().length < 10) e.rootCause = 'Summarize the root cause in at least 10 characters.'
    if (!general.priority) e.priority = 'Select a priority.'
    if (!general.sourceRef.trim()) e.sourceRef = 'Enter or select the source record.'
    if (!plan.department) e.department = 'Select the department.'
    validateAction('corrective', plan.corrective, e)
    if (includePreventive) validateAction('preventive', plan.preventive, e)
    if (!o.capaOwner) e.capaOwner = 'Select the CAPA owner.'
    if (!o.actionOwner) e.actionOwner = 'Select the action owner.'
    if (!o.reviewers.some(Boolean)) e.reviewers = 'Add at least one reviewer.'
    if (!o.qaApprover) e.qaApprover = 'Select the QA approver.'
    if (!o.targetDate) e.targetDate = 'Set the CAPA target completion date.'
    if (plan.effectiveness.criteria.trim().length < 10) e.criteria = 'Define measurable effectiveness criteria.'
    return e
  }

  const create = (submit: boolean, signatureId?: string) => {
    const type: CapaType = includePreventive ? 'Corrective and preventive' : 'Corrective'
    const created = createCapa({
      title: general.title.trim(),
      problemStatement: general.description.trim(),
      rootCause: general.rootCause.trim(),
      type,
      priority: (general.priority || 'Medium') as TaskPriority,
      sourceType: general.sourceType,
      sourceRef: general.sourceRef.trim(),
      owner: o.capaOwner || signer.name,
      effectivenessCriteria: plan.effectiveness.criteria.trim(),
    })
    const finalPlan: CapaPlan = { ...plan, preventive: includePreventive ? plan.preventive : emptyAction(), ownership: { ...o, reviewers: o.reviewers.filter(Boolean) }, description: general.description }
    setPlan(created.id, finalPlan)
    const actions = [finalPlan.corrective, ...(includePreventive ? [finalPlan.preventive] : [])].filter((a) => a.description.trim())
    actions.forEach((a, n) => addCapaAction(created.id, { description: `${n === 0 ? 'Corrective' : 'Preventive'}: ${a.description.trim()}`, owner: a.owner || o.actionOwner || signer.name, dueOn: a.targetDate ? new Date(a.targetDate).toISOString() : new Date().toISOString() }))
    logFlow({ recordId: created.id, user: signer.name, role: signer.role, action: 'CAPA created', detail: source ? `Linked to ${source.id}` : undefined, toStatus: 'Draft' })
    if (submit) {
      transitionCapa(created.id, 'submit-plan', '')
      logFlow({ recordId: created.id, user: signer.name, role: signer.role, action: 'CAPA submitted for review', detail: `Reviewer 1: ${finalPlan.ownership.reviewers[0]}`, fromStatus: 'Draft', toStatus: 'Plan approval', signatureId })
      toast.success(`${created.id} submitted for review`)
    } else {
      toast.success(`${created.id} saved as draft`)
    }
    router.push(`/quality/capa/${created.id}`)
  }

  const run = (submit: boolean) => {
    const e = validate(submit)
    setErrors(e)
    const first = Object.keys(e)[0]
    if (first) {
      document.getElementById(`capa-${first}`)?.focus() ?? document.getElementById(first.replace('.', '-'))?.focus()
      toast.error(`${Object.keys(e).length} field(s) need attention`)
      return
    }
    if (!submit) return create(false)
    setEsign({ recordId: 'New CAPA', activity: 'Submit CAPA for review', reasons: ['Submitted for review'], confirmLabel: 'Sign and submit', onSigned: (sig) => create(true, sig.id) })
  }

  const err = (k: string) => (errors[k] ? true : undefined)
  const cancelHref = source ? `/quality/deviations/${source.id}` : '/quality/capa'

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Quality management', href: '/quality' }, { label: 'CAPA', href: '/quality/capa' }, { label: 'New CAPA' }]}
        eyebrow="New record"
        title="Raise a CAPA"
        description={source ? `Pre-filled from the approved investigation of ${source.id}. Review and complete each section.` : 'Complete each section, then save a draft or submit it for review with your e-signature.'}
      />
      <DemoNotice>The record is added to this session&apos;s demo data only and is not persisted.</DemoNotice>

      <form noValidate onSubmit={(e) => e.preventDefault()} className="flex flex-col gap-6">
        <Section step={1} title="General information" description="Where this CAPA comes from and what it addresses.">
          <div className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <Field>
                <FieldLabel htmlFor="capa-sourceType">Source type</FieldLabel>
                <SimpleSelect id="capa-sourceType" value={general.sourceType} onChange={(v) => setGeneral((g) => ({ ...g, sourceType: v as CapaSourceType, sourceRef: '' }))} options={SOURCE_TYPES} placeholder="Select source type" />
              </Field>
              <Field data-invalid={err('sourceRef')}>
                <FieldLabel htmlFor="capa-sourceRef">{general.sourceType === 'Deviation' ? 'Linked deviation' : 'Source reference'}</FieldLabel>
                {general.sourceType === 'Deviation' ? (
                  <SimpleSelect id="capa-sourceRef" value={general.sourceRef} onChange={(v) => { setGeneral((g) => ({ ...g, sourceRef: v })); setPlanState((p) => ({ ...p, linkedDeviation: v })) }} options={linkable.map((d) => d.id)} placeholder="Select deviation" invalid={Boolean(errors.sourceRef)} />
                ) : (
                  <Input id="capa-sourceRef" value={general.sourceRef} onChange={(e) => setGeneral((g) => ({ ...g, sourceRef: e.target.value }))} placeholder="e.g. IA-2026-09 observation 2" aria-invalid={err('sourceRef')} />
                )}
                {errors.sourceRef && <FieldError>{errors.sourceRef}</FieldError>}
              </Field>
              <Field>
                <FieldLabel htmlFor="capa-initiatedOn">Initiated on</FieldLabel>
                <Input id="capa-initiatedOn" type="date" value={plan.initiatedOn} onChange={(e) => setPlanState((p) => ({ ...p, initiatedOn: e.target.value }))} />
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field data-invalid={err('title')} className="sm:col-span-2">
                <FieldLabel htmlFor="capa-title">Title</FieldLabel>
                <Input id="capa-title" value={general.title} onChange={(e) => setGeneral((g) => ({ ...g, title: e.target.value }))} aria-invalid={err('title')} />
                {errors.title && <FieldError>{errors.title}</FieldError>}
              </Field>
              <Field data-invalid={err('department')}>
                <FieldLabel htmlFor="capa-department">Department</FieldLabel>
                <SimpleSelect id="capa-department" value={plan.department} onChange={(v) => setPlanState((p) => ({ ...p, department: v }))} options={[...DEPARTMENTS]} placeholder="Select department" invalid={Boolean(errors.department)} />
                {errors.department && <FieldError>{errors.department}</FieldError>}
              </Field>
            </div>
            <Field data-invalid={err('description')}>
              <FieldLabel htmlFor="capa-description">CAPA description</FieldLabel>
              <Textarea id="capa-description" rows={3} value={general.description} onChange={(e) => setGeneral((g) => ({ ...g, description: e.target.value }))} aria-invalid={err('description')} />
              {errors.description && <FieldError>{errors.description}</FieldError>}
            </Field>
            <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
              <Field data-invalid={err('rootCause')}>
                <FieldLabel htmlFor="capa-rootCause">Root cause</FieldLabel>
                <Textarea id="capa-rootCause" rows={2} value={general.rootCause} onChange={(e) => setGeneral((g) => ({ ...g, rootCause: e.target.value }))} aria-invalid={err('rootCause')} />
                {inv?.rca.rootCause && <FieldDescription>Carried over from the approved investigation.</FieldDescription>}
                {errors.rootCause && <FieldError>{errors.rootCause}</FieldError>}
              </Field>
              <Field data-invalid={err('priority')}>
                <FieldLabel htmlFor="capa-priority">Priority</FieldLabel>
                <SimpleSelect id="capa-priority" value={general.priority} onChange={(v) => setGeneral((g) => ({ ...g, priority: v as TaskPriority }))} options={['High', 'Medium', 'Low']} placeholder="Select priority" invalid={Boolean(errors.priority)} />
                {errors.priority && <FieldError>{errors.priority}</FieldError>}
              </Field>
            </div>
          </div>
        </Section>

        <Section step={2} title="Corrective action" description="Fixes the root cause of the problem that occurred.">
          <ActionFields prefix="corrective" value={plan.corrective} onChange={(corrective) => setPlanState((p) => ({ ...p, corrective }))} errors={errors} />
        </Section>

        <Section
          step={3}
          title="Preventive action"
          description="Stops the same or a similar problem from happening elsewhere."
          action={
            <Button type="button" size="sm" variant="outline" onClick={() => setIncludePreventive((v) => !v)}>
              {includePreventive ? 'Not needed' : 'Add preventive action'}
            </Button>
          }
        >
          {includePreventive ? <ActionFields prefix="preventive" value={plan.preventive} onChange={(preventive) => setPlanState((p) => ({ ...p, preventive }))} errors={errors} /> : <p className="text-sm text-muted-foreground">No preventive action for this CAPA. The CAPA type is set to Corrective.</p>}
        </Section>

        <Section step={4} title="Ownership and review" description="Reviewers approve in order, then the QA approver gives final approval.">
          <div className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <Field data-invalid={err('capaOwner')}>
                <FieldLabel htmlFor="capa-capaOwner">CAPA owner</FieldLabel>
                <SimpleSelect id="capa-capaOwner" value={o.capaOwner} onChange={(v) => setO({ capaOwner: v })} options={PERSON_OPTIONS} placeholder="Select owner" invalid={Boolean(errors.capaOwner)} />
                {errors.capaOwner && <FieldError>{errors.capaOwner}</FieldError>}
              </Field>
              <Field>
                <FieldLabel htmlFor="capa-ownerDept">Owner department</FieldLabel>
                <SimpleSelect id="capa-ownerDept" value={o.department} onChange={(v) => setO({ department: v })} options={[...DEPARTMENTS]} placeholder="Select department" />
              </Field>
              <Field data-invalid={err('actionOwner')}>
                <FieldLabel htmlFor="capa-actionOwner">Action owner</FieldLabel>
                <SimpleSelect id="capa-actionOwner" value={o.actionOwner} onChange={(v) => setO({ actionOwner: v })} options={PERSON_OPTIONS} placeholder="Select person" invalid={Boolean(errors.actionOwner)} />
                <FieldDescription>Records implementation evidence.</FieldDescription>
                {errors.actionOwner && <FieldError>{errors.actionOwner}</FieldError>}
              </Field>
            </div>

            <fieldset className="flex flex-col gap-2" aria-describedby={errors.reviewers ? 'capa-reviewers-error' : undefined}>
              <legend className="mb-2 text-sm font-medium">Reviewers (in order)</legend>
              <ol className="flex flex-col gap-2">
                {o.reviewers.map((r, n) => (
                  <li key={n} className="flex items-center gap-2">
                    <span className="w-20 shrink-0 text-sm text-muted-foreground">Reviewer {n + 1}</span>
                    <div className="flex-1">
                      <SimpleSelect id={n === 0 ? 'capa-reviewers' : `capa-reviewer-${n}`} value={r} onChange={(v) => setO({ reviewers: o.reviewers.map((x, k) => (k === n ? v : x)) })} options={PERSON_OPTIONS} placeholder="Select reviewer" invalid={n === 0 && Boolean(errors.reviewers)} />
                    </div>
                    {o.reviewers.length > 1 && (
                      <Button type="button" size="icon-sm" variant="ghost" aria-label={`Remove reviewer ${n + 1}`} onClick={() => setO({ reviewers: o.reviewers.filter((_, k) => k !== n) })}>
                        <Trash2 aria-hidden />
                      </Button>
                    )}
                  </li>
                ))}
              </ol>
              <div>
                <Button type="button" size="sm" variant="outline" onClick={() => setO({ reviewers: [...o.reviewers, ''] })}>
                  <Plus aria-hidden />
                  Add reviewer
                </Button>
              </div>
              {errors.reviewers && <p id="capa-reviewers-error" className="text-sm text-destructive">{errors.reviewers}</p>}
            </fieldset>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={err('qaApprover')}>
                <FieldLabel htmlFor="capa-qaApprover">QA approver</FieldLabel>
                <SimpleSelect id="capa-qaApprover" value={o.qaApprover} onChange={(v) => setO({ qaApprover: v })} options={PERSON_OPTIONS} placeholder="Select approver" invalid={Boolean(errors.qaApprover)} />
                {errors.qaApprover && <FieldError>{errors.qaApprover}</FieldError>}
              </Field>
              <Field data-invalid={err('targetDate')}>
                <FieldLabel htmlFor="capa-targetDate">CAPA target completion</FieldLabel>
                <Input id="capa-targetDate" type="date" value={o.targetDate} onChange={(e) => setO({ targetDate: e.target.value })} aria-invalid={err('targetDate')} />
                {errors.targetDate && <FieldError>{errors.targetDate}</FieldError>}
              </Field>
            </div>
          </div>
        </Section>

        <Section step={5} title="Effectiveness criteria" description="How you will show the actions worked. Checked after implementation.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field data-invalid={err('criteria')}>
              <FieldLabel htmlFor="capa-criteria">Success criteria</FieldLabel>
              <Textarea id="capa-criteria" rows={2} value={plan.effectiveness.criteria} placeholder="e.g. No recurrence across the next 20 batches" onChange={(e) => setPlanState((p) => ({ ...p, effectiveness: { ...p.effectiveness, criteria: e.target.value } }))} aria-invalid={err('criteria')} />
              {errors.criteria && <FieldError>{errors.criteria}</FieldError>}
            </Field>
            <Field>
              <FieldLabel htmlFor="capa-method">Verification method</FieldLabel>
              <Textarea id="capa-method" rows={2} value={plan.effectiveness.method} placeholder="e.g. Trend review of OOS results after 90 days" onChange={(e) => setPlanState((p) => ({ ...p, effectiveness: { ...p.effectiveness, method: e.target.value } }))} />
            </Field>
          </div>
        </Section>

        <div className="flex flex-col-reverse gap-2 rounded-xl border bg-card p-4 sm:flex-row sm:justify-end">
          <Button variant="ghost" render={<Link href={cancelHref} />} nativeButton={false}>
            Cancel
          </Button>
          <Button type="button" variant="outline" onClick={() => run(false)}>
            Save draft
          </Button>
          <Button type="button" onClick={() => run(true)} disabled={!signer.canSign}>
            Submit for review
          </Button>
        </div>
      </form>
      <EsignModal request={esign} onClose={() => setEsign(null)} />
    </>
  )
}
