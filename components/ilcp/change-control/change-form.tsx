'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'
import { Link2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import {
  baselineFor,
  CC_IMPACT_CATEGORIES,
  emptyEffectiveness,
  emptyExisting,
  emptyImpacts,
  emptyJustification,
  emptyProposed,
  saveFlow,
  useChangeFlowState,
  type ChangeFlow,
  type CcStatus,
  type DeptReview,
} from '@/lib/change-flow'
import { CHANGE_CATEGORIES } from '@/lib/demo-change-data'
import { AREAS, PEOPLE } from '@/lib/demo-data'
import { ESIGN } from '@/lib/esign-catalog'
import { DEMO_TODAY, formatDate } from '@/lib/format'
import { useMasterStore } from '@/lib/master-sample-store'
import { logFlow } from '@/lib/qms-flow'
import { getSample } from '@/lib/sample-data'
import type { ChangeCategory, Severity } from '@/lib/types'
import { DemoNotice } from '../demo-notice'
import { PageHeader } from '../page-header'
import { EsignModal, useSigner, type EsignRequest } from '../qms/esign-modal'
import { ReadValue, Section } from '../qms/qms-ui'
import { SimpleSelect } from '../simple-select'
import { useWorkspace } from '../workspace-store'
import { DepartmentsEditor, ExistingSystemEditor, ImpactEditor, JustificationEditor, ProposedChangeEditor } from './change-sections'

type Errors = Record<string, string>

export function ChangeForm({ sampleId }: { sampleId?: string }) {
  const router = useRouter()
  const { createChange } = useWorkspace()
  const signer = useSigner()
  const flowState = useChangeFlowState()
  const registered = useMasterStore((s) => s.registered.find((x) => x.id === sampleId))
  const sample = sampleId ? (getSample(sampleId) ?? registered) : undefined
  const baseline = sample ? baselineFor(flowState, sample.id) : undefined
  const today = DEMO_TODAY.slice(0, 10)

  const [existing, setExisting] = useState(() =>
    sample
      ? {
          ...emptyExisting(),
          storage: sample.storageCondition,
          department: sample.department,
          description: sample.description,
          ...baseline?.current,
          attachments: [...(baseline?.current.attachments ?? [])],
        }
      : emptyExisting(),
  )
  const [proposed, setProposed] = useState(() => ({ ...emptyProposed(), currentState: baseline?.current.description ?? sample?.description ?? '' }))
  const [justification, setJustification] = useState(emptyJustification)
  const [impacts, setImpacts] = useState(() => {
    const base = emptyImpacts()
    if (sample) base['Sample management'] = { ...base['Sample management'], impact: 'Yes' }
    return base
  })
  const [conclusion, setConclusion] = useState('')
  const [departments, setDepartments] = useState<DeptReview[]>([])
  const [meta, setMeta] = useState({ category: '' as ChangeCategory | '', classification: '' as Severity | '', area: sample?.department ?? '', owner: signer.name })
  const [errors, setErrors] = useState<Errors>({})
  const [esign, setEsign] = useState<EsignRequest | null>(null)

  const validate = (full: boolean): Errors => {
    const e: Errors = {}
    if (proposed.title.trim().length < 5) e.title = 'Enter a proposed change title of at least 5 characters.'
    if (!full) return e
    if (existing.description.trim().length < 10) e.existing = 'Describe the existing system / current state.'
    if (proposed.detail.trim().length < 20) e.detail = 'Describe the proposed change in at least 20 characters.'
    if (!proposed.proposedState.trim()) e.proposedState = 'Describe the proposed state.'
    if (!proposed.implementationDate) e.implementationDate = 'Set a proposed implementation date.'
    else if (proposed.implementationDate < today) e.implementationDate = 'The date cannot be in the past.'
    if (justification.reason.trim().length < 10) e.reason = 'Give the reason for change (at least 10 characters).'
    const unassessed = CC_IMPACT_CATEGORIES.filter((c) => !impacts[c].impact)
    if (unassessed.length) e.impacts = `Assess every category. Not assessed: ${unassessed.join(', ')}.`
    else if (CC_IMPACT_CATEGORIES.some((c) => impacts[c].impact === 'Yes' && !impacts[c].description.trim())) e.impacts = 'Describe the impact for every category marked Yes.'
    if (!conclusion.trim()) e.conclusion = 'Enter the overall impact conclusion.'
    if (departments.length === 0) e.departments = 'Select at least one impacted department.'
    else if (departments.some((d) => !d.reviewer || !d.dueDate)) e.departments = 'Assign a reviewer and due date for every department.'
    if (!meta.category) e.category = 'Select a category.'
    if (!meta.classification) e.classification = 'Select a classification.'
    if (!meta.area) e.area = 'Select the affected area.'
    return e
  }

  const create = (status: CcStatus, signatureId?: string, comment?: string) => {
    const created = createChange({
      title: proposed.title.trim(),
      description: proposed.detail.trim() || proposed.title.trim(),
      justification: justification.reason.trim(),
      category: (meta.category || 'Process') as ChangeCategory,
      classification: (meta.classification || 'Minor') as Severity,
      area: meta.area || existing.department || 'Quality Control',
      owner: meta.owner,
      targetDate: `${proposed.implementationDate || today}T17:00:00.000Z`,
      regulatoryImpact: impacts['Regulatory / compliance'].impact === 'Yes',
      impactedFunctions: ['Quality assurance'],
    })
    const flow: ChangeFlow = {
      id: created.id,
      status,
      initiator: signer.name,
      owner: meta.owner,
      initiatedOn: new Date().toISOString(),
      linkedSample: sample ? { id: sample.id, type: sample.sampleType, description: sample.description, product: sample.product } : undefined,
      existing: { ...existing, recordedBy: existing.recordedBy || signer.name, recordedOn: existing.recordedOn || today },
      proposed,
      justification,
      impacts,
      impactConclusion: conclusion,
      departments,
      qaReviewer: '',
      qaApprover: '',
      actions: [],
      planVersions: [],
      deviationsFromPlan: '',
      effectiveness: emptyEffectiveness(),
      decisions: [],
      assignments: {},
    }
    saveFlow(flow)
    logFlow({ recordId: created.id, user: signer.name, role: signer.role, action: 'Change request created', toStatus: 'Draft', detail: sample ? `Raised from sample ${sample.id}` : undefined })
    if (sample) logFlow({ recordId: sample.id, user: signer.name, role: signer.role, action: `Change request ${created.id} raised`, detail: proposed.title })
    if (status === 'Submitted')
      logFlow({ recordId: created.id, user: signer.name, role: signer.role, action: 'Change request submitted', fromStatus: 'Draft', toStatus: 'Submitted', detail: comment || undefined, signatureId })
    return created
  }

  const focusFirst = (e: Errors) => {
    const key = Object.keys(e)[0]
    if (key) document.getElementById(`cc-${key === 'title' || key === 'detail' || key === 'proposedState' || key === 'implementationDate' ? 'proposed' : key}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const saveDraft = () => {
    const e = validate(false)
    setErrors(e)
    if (Object.keys(e).length) return focusFirst(e)
    const created = create('Draft')
    toast.success(`${created.id} saved as Draft`)
    router.push(`/quality/change-control/${created.id}`)
  }

  const submit = () => {
    const e = validate(true)
    setErrors(e)
    if (Object.keys(e).length) {
      toast.error('Complete the highlighted sections before submitting.')
      return focusFirst(e)
    }
    setEsign({
      ...ESIGN.change.submit,
      recordId: sample ? `New change request (sample ${sample.id})` : 'New change request',
      confirmLabel: 'Sign and submit',
      onSigned: (sig, comment) => {
        const created = create('Submitted', sig.id, comment)
        toast.success(`${created.id} submitted`, { description: 'Next: send for department review.' })
        router.push(`/quality/change-control/${created.id}`)
      },
    })
  }

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Quality management', href: '/quality' }, { label: 'Change control', href: '/quality/change-control' }, { label: 'New change request' }]}
        eyebrow={sample ? `Raised from sample ${sample.id}` : 'New record'}
        title="Raise change request"
        description="Steps 1–5 of the change control workflow. A change request ID is generated when you save or submit."
      />
      <DemoNotice>The record is added to this session&apos;s demo data only. Electronic signatures are a mock interaction until connected to backend authentication.</DemoNotice>

      <div className="flex flex-col gap-6">
        {sample && (
          <section aria-label="Linked sample record" className="flex flex-col gap-3 rounded-xl border border-primary/25 bg-primary/5 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Link2 className="size-4 text-primary" aria-hidden />
              Linked Sample Management record
            </div>
            <dl className="grid gap-4 sm:grid-cols-4">
              <ReadValue label="Sample ID" value={<Link className="font-mono underline-offset-2 hover:underline" href={`/samples/${sample.id}`}>{sample.id}</Link>} />
              <ReadValue label="Sample type" value={sample.sampleType} />
              <ReadValue label="Product" value={sample.product} />
              <ReadValue label="Department" value={sample.department} />
              <div className="sm:col-span-2">
                <ReadValue label="Sample description" value={sample.description} />
              </div>
              <ReadValue label="Initiated by" value={signer.name} />
              <ReadValue label="Date of initiation" value={formatDate(today)} />
            </dl>
            {!baseline && <p className="text-xs text-muted-foreground">No existing-system baseline was saved for this sample, so only sample details were prepopulated.</p>}
          </section>
        )}

        <div id="cc-existing">
          <Section step={1} title="Existing system / current state" description={baseline ? 'Prepopulated from the Sample Management baseline. Review and add anything missing.' : 'Describe how the system or process works today.'}>
            <ExistingSystemEditor value={existing} onChange={setExisting} sampleType={sample?.sampleType} />
            {errors.existing && <p className="text-sm text-destructive">{errors.existing}</p>}
          </Section>
        </div>

        <div id="cc-proposed">
          <Section step={2} title="Proposed change" description="What will change. The current state is shown beside the proposed state for comparison.">
            <ProposedChangeEditor value={proposed} onChange={setProposed} existing={existing} errors={{ title: errors.title, detail: errors.detail, proposedState: errors.proposedState, implementationDate: errors.implementationDate }} />
          </Section>
        </div>

        <div id="cc-reason">
          <Section step={3} title="Change justification" description="Why the change is needed. Kept separate from the proposed change.">
            <JustificationEditor value={justification} onChange={setJustification} errors={{ reason: errors.reason }} />
          </Section>
        </div>

        <div id="cc-impacts">
          <Section step={4} title="Impact assessment" description="Assess every category. Describe the impact, risk and mitigation where the answer is Yes.">
            <ImpactEditor value={impacts} onChange={setImpacts} conclusion={conclusion} onConclusion={setConclusion} error={errors.impacts ?? errors.conclusion} />
          </Section>
        </div>

        <div id="cc-departments">
          <Section step={5} title="Other impacted departments" description="Each department reviews the request in step 6.">
            <DepartmentsEditor value={departments} onChange={setDepartments} exclude={signer.name} error={errors.departments} />
          </Section>
        </div>

        <div id="cc-category">
          <Section title="Classification and ownership">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field data-invalid={errors.category ? true : undefined}>
                <FieldLabel htmlFor="cc-meta-category">Category</FieldLabel>
                <SimpleSelect id="cc-meta-category" value={meta.category} onChange={(v) => setMeta((m) => ({ ...m, category: v as ChangeCategory }))} options={CHANGE_CATEGORIES} placeholder="Select category" invalid={Boolean(errors.category)} />
                {errors.category && <FieldError>{errors.category}</FieldError>}
              </Field>
              <Field data-invalid={errors.classification ? true : undefined}>
                <FieldLabel htmlFor="cc-meta-classification">Classification</FieldLabel>
                <SimpleSelect id="cc-meta-classification" value={meta.classification} onChange={(v) => setMeta((m) => ({ ...m, classification: v as Severity }))} options={['Minor', 'Major', 'Critical']} placeholder="Select classification" invalid={Boolean(errors.classification)} />
                {errors.classification && <FieldError>{errors.classification}</FieldError>}
              </Field>
              <Field data-invalid={errors.area ? true : undefined}>
                <FieldLabel htmlFor="cc-meta-area">Affected area</FieldLabel>
                <SimpleSelect id="cc-meta-area" value={meta.area} onChange={(v) => setMeta((m) => ({ ...m, area: v }))} options={Array.from(new Set([...(meta.area ? [meta.area] : []), ...AREAS]))} placeholder="Select area" invalid={Boolean(errors.area)} />
                {errors.area && <FieldError>{errors.area}</FieldError>}
              </Field>
              <Field>
                <FieldLabel htmlFor="cc-meta-owner">Change owner</FieldLabel>
                <SimpleSelect id="cc-meta-owner" value={meta.owner} onChange={(v) => setMeta((m) => ({ ...m, owner: v }))} options={Array.from(new Set([signer.name, 'Rachel Chen', 'Sarah Miller', ...PEOPLE]))} placeholder="Select owner" />
              </Field>
            </div>
          </Section>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t pt-6 sm:flex-row sm:justify-end">
          <Button variant="outline" render={<Link href={sample ? `/samples/${sample.id}?tab=existing` : '/quality/change-control'} />} nativeButton={false}>
            Cancel
          </Button>
          <Button variant="outline" onClick={saveDraft} disabled={!signer.canSign}>
            Save draft
          </Button>
          <Button onClick={submit} disabled={!signer.canSign}>
            Submit change request
          </Button>
        </div>
      </div>
      <EsignModal request={esign} onClose={() => setEsign(null)} />
    </>
  )
}
