'use client'

import Link from 'next/link'
import { useId, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { ArrowRight, CheckCircle2, CircleDashed, FilePenLine, Lock, Send, Trash2, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageHeader } from '@/components/ilcp/page-header'
import { DataTable } from '@/components/ilcp/data-table'
import { SimpleSelect } from '@/components/ilcp/simple-select'
import { AttachmentPanel, Chips, Mono, Pill, SearchSelect } from '@/components/ilcp/samples/lims-kit'
import { CoaPreview, PreviewPicker, WorksheetPreview } from '@/components/ilcp/samples/lims-worksheets'
import { Detail, SampleSubnav, SectionCard } from '@/components/ilcp/samples/sample-shared'
import { MasterStatus, ScenarioSwitcher } from '@/components/ilcp/samples/master-sample-shared'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import { SAMPLE_TYPES } from '@/lib/sample-data'
import {
  SPECIFICATION_IDS,
  TEST_CATEGORIES,
  TEST_PLAN_STATUSES,
  WOS_TESTS,
  businessAssociates,
  coaTemplates,
  contacts,
  costingTotals,
  costings,
  currencies,
  groups,
  materialLabel,
  money,
  productMaterials,
  purchaseOrders,
  quotations,
  serviceProviders,
  taxes,
  testMasters,
  testPlans,
  withTax,
  worksheetHeaders,
  worksheets,
  type Attachment,
} from '@/lib/lims-data'
import { COA_DESCRIPTIONS, WORKSHEET_DESCRIPTIONS, canSubmit, masterRefs, validateMaster, type MasterSample, type MasterTestPlan, type SectionCheck, type SectionKey } from '@/lib/master-sample-data'
import { masterStore, useMasterStore } from '@/lib/master-sample-store'

type Opt = { value: string; label: string; hint?: string }
type Update = (patch: Partial<MasterSample> | ((m: MasterSample) => Partial<MasterSample>)) => void
type SectionProps = { m: MasterSample; readOnly: boolean; update: Update }

const materialOptions: Opt[] = productMaterials.filter((p) => p.status === 'Active').map((p) => ({ value: p.code, label: `${p.name} (${p.code})`, hint: `${p.category} · ${p.specificationId}` }))
const specOptions: Opt[] = SPECIFICATION_IDS.map((s) => ({ value: s, label: s }))
const groupOptions: Opt[] = groups.filter((g) => g.status === 'Active').map((g) => ({ value: g.id, label: g.name, hint: g.id }))
const associateOptions: Opt[] = businessAssociates.filter((b) => b.status === 'Active').map((b) => ({ value: b.name, label: b.name, hint: `${b.id} · ${b.organization}` }))
const providerOptions: Opt[] = [{ value: 'None (in-house)', label: 'None (in-house)' }, ...serviceProviders.filter((s) => s.status === 'Active').map((s) => ({ value: s.name, label: s.name, hint: s.category }))]
const wosOptions: Opt[] = WOS_TESTS.map((w) => ({ value: w, label: w }))
const headerName = (id: string) => worksheetHeaders.find((h) => h.id === id)?.name ?? id
const link = 'text-primary underline-offset-2 hover:underline'

const TAB_LABELS: Record<SectionKey, string> = {
  basic: 'Basic details',
  tests: 'Test planning',
  worksheets: 'Worksheet management',
  coa: 'COA template',
  commercial: 'Commercial master',
}
const TAB_KEYS = Object.keys(TAB_LABELS) as SectionKey[]

/* ---------- Small form helpers ---------- */

function useFid() {
  const uid = useId()
  return (key: string) => `${uid}-${key}`
}

function Req({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <span aria-hidden className="text-destructive">
        *
      </span>
    </>
  )
}

function ReadOnlyNote() {
  return (
    <p className="flex items-center gap-2 text-xs text-muted-foreground">
      <Lock className="size-3.5" aria-hidden />
      Submitted master samples are view-only. Use Revise to create an editable revision.
    </p>
  )
}

function OptionalNote({ required, what }: { required: boolean; what: string }) {
  return (
    <p className="text-xs text-muted-foreground">
      {required ? `${what} is required for this master sample.` : `${what} is optional for this master sample and does not block submission.`} Change this under Basic details → Submission requirements.
    </p>
  )
}

/* ---------- Basic details ---------- */

function BasicSection({ m, readOnly, update }: SectionProps) {
  const fid = useFid()
  const refs = masterRefs(m)
  const pickMaterial = (code: string) => {
    const p = productMaterials.find((x) => x.code === code)
    update({ productMaterial: code, sampleType: p?.defaultSampleType ?? m.sampleType, specificationId: p?.specificationId ?? m.specificationId, groupId: p?.groupId ?? m.groupId })
  }
  const meta = (
    <>
      <Detail label="Master sample ID">
        <Mono>{m.id}</Mono>
      </Detail>
      <Detail label="Status">
        <MasterStatus status={m.status} revision={m.revision} />
      </Detail>
      <Detail label="Created by">{m.createdBy}</Detail>
      <Detail label="Created date">{formatDateTime(m.createdAt)}</Detail>
      {m.submittedAt && (
        <>
          <Detail label="Submitted by">{m.submittedBy}</Detail>
          <Detail label="Submitted date">{formatDateTime(m.submittedAt)}</Detail>
        </>
      )}
    </>
  )

  if (readOnly) {
    return (
      <SectionCard title="Basic master sample details" description="Parent configuration inherited by every sample registered from this master.">
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {meta}
          <Detail label="Master sample name">{m.name}</Detail>
          <Detail label="Product material">{m.productMaterial ? materialLabel(m.productMaterial) : '—'}</Detail>
          <Detail label="Sample type">{m.sampleType || '—'}</Detail>
          <Detail label="Specification ID">
            <Mono>{m.specificationId || '—'}</Mono>
          </Detail>
          <Detail label="Group name">{refs.groupName || '—'}</Detail>
          <Detail label="Business associate">{m.businessAssociate || '—'}</Detail>
          <Detail label="Service provider">{m.serviceProvider}</Detail>
          <Detail label="Submission requirements">
            {[m.requires.worksheets && 'Worksheets', m.requires.coa && 'COA template', m.requires.commercial && 'Commercial'].filter(Boolean).join(', ') || 'Test planning only'}
          </Detail>
          <Detail label="Description" className="sm:col-span-2 lg:col-span-3">
            {m.description || '—'}
          </Detail>
        </dl>
      </SectionCard>
    )
  }

  const search = (key: 'productMaterial' | 'specificationId' | 'groupId' | 'businessAssociate' | 'serviceProvider', label: React.ReactNode, options: Opt[], onChange?: (v: string) => void) => (
    <Field>
      <FieldLabel htmlFor={fid(key)}>{label}</FieldLabel>
      <SearchSelect id={fid(key)} value={m[key]} onChange={onChange ?? ((v) => update({ [key]: v }))} options={options} placeholder="Search and select" invalid={!m[key] && key !== 'serviceProvider'} />
    </Field>
  )

  return (
    <>
      <SectionCard title="Basic master sample details" description="Choosing a product material fills in sample type, specification and group.">
        <dl className="grid gap-4 border-b pb-4 sm:grid-cols-2 lg:grid-cols-4">{meta}</dl>
        <FieldGroup className="grid gap-4 sm:grid-cols-2">
          <Field className="sm:col-span-2">
            <FieldLabel htmlFor={fid('name')}>
              <Req>Master sample name</Req>
            </FieldLabel>
            <Input id={fid('name')} value={m.name} onChange={(e) => update({ name: e.target.value })} placeholder="e.g. Paracetamol Tablets 500 mg — batch release" aria-invalid={!m.name.trim() || undefined} />
          </Field>
          {search('productMaterial', <Req>Product material</Req>, materialOptions, pickMaterial)}
          <Field>
            <FieldLabel htmlFor={fid('sampleType')}>
              <Req>Sample type</Req>
            </FieldLabel>
            <SimpleSelect id={fid('sampleType')} value={m.sampleType} onChange={(v) => update({ sampleType: v })} options={SAMPLE_TYPES} placeholder="Select" invalid={!m.sampleType} />
          </Field>
          {search('specificationId', <Req>Specification ID</Req>, specOptions)}
          {search('groupId', <Req>Group name</Req>, groupOptions)}
          {search('businessAssociate', <Req>Business associate</Req>, associateOptions, (v) => update((x) => ({ businessAssociate: v, commercial: { ...x.commercial, contact: businessAssociates.find((b) => b.name === v)?.contactPerson ?? x.commercial.contact } })))}
          {search('serviceProvider', 'Service provider', providerOptions)}
          <Field className="sm:col-span-2">
            <FieldLabel htmlFor={fid('description')}>Description</FieldLabel>
            <Textarea id={fid('description')} rows={2} value={m.description} onChange={(e) => update({ description: e.target.value })} />
          </Field>
        </FieldGroup>
      </SectionCard>
      <SectionCard title="Submission requirements" description="Test planning and basic details are always mandatory. Mark which other sections must be complete before this master sample can be submitted.">
        <FieldGroup className="grid gap-3 sm:grid-cols-3">
          {(
            [
              ['worksheets', 'Worksheet association required'],
              ['coa', 'COA template required'],
              ['commercial', 'Commercial information required'],
            ] as const
          ).map(([key, label]) => (
            <Field key={key} orientation="horizontal">
              <Checkbox id={fid(`req-${key}`)} checked={m.requires[key]} onCheckedChange={(c) => update((x) => ({ requires: { ...x.requires, [key]: Boolean(c) } }))} />
              <FieldLabel htmlFor={fid(`req-${key}`)} className="font-normal">
                {label}
              </FieldLabel>
            </Field>
          ))}
        </FieldGroup>
      </SectionCard>
    </>
  )
}

/* ---------- Test planning ---------- */

function TestsSection({ m, readOnly, update }: SectionProps) {
  const fid = useFid()
  const plan = m.testPlan
  const setPlan = (patch: Partial<MasterTestPlan>) => update((x) => ({ testPlan: x.testPlan ? { ...x.testPlan, ...patch } : null }))
  const planOptions: Opt[] = testPlans.map((p) => ({ value: p.id, label: `${p.id} · ${p.name}`, hint: `${p.tests.length} tests · ${materialLabel(p.productMaterial)}` }))
  const startFrom = (planId: string) => {
    const p = testPlans.find((t) => t.id === planId)
    if (!p) return
    update({ testPlan: { id: `TP-26-${String(61 + Number(m.id.slice(-3))).padStart(4, '0')}`, name: p.name, category: p.category, wosTest: p.wosTest, specificationId: m.specificationId || p.specificationId, comments: p.comments, status: 'Draft', tests: [...p.tests] } })
  }

  if (!plan) {
    return (
      <SectionCard title="Test planning" description="Associate the tests every sample registered from this master will receive.">
        {readOnly ? (
          <p className="text-sm text-muted-foreground">No test plan configured.</p>
        ) : (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-muted-foreground">No test plan yet. Start from an existing test plan or create a blank one.</p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <Field className="sm:max-w-md sm:flex-1">
                <FieldLabel htmlFor={fid('from')}>Start from existing test plan</FieldLabel>
                <SearchSelect id={fid('from')} value="" onChange={startFrom} options={planOptions} placeholder="Search test plans" />
              </Field>
              <Button
                variant="outline"
                onClick={() => update({ testPlan: { id: `TP-26-${String(61 + Number(m.id.slice(-3))).padStart(4, '0')}`, name: m.name, category: '', wosTest: '', specificationId: m.specificationId, comments: '', status: 'Draft', tests: [] } })}
              >
                Create blank test plan
              </Button>
            </div>
          </div>
        )}
      </SectionCard>
    )
  }

  const selected = plan.tests.map((t) => testMasters.find((x) => x.name === t)).filter((t) => t !== undefined)
  const addable: Opt[] = testMasters
    .filter((t) => t.status === 'Active' && !plan.tests.includes(t.name))
    .map((t) => ({ value: t.name, label: t.name, hint: `${t.category} · ${t.wosTest}${m.sampleType && !t.sampleTypes.includes(m.sampleType) ? ` · not listed for ${m.sampleType}` : ''}` }))

  return (
    <>
      <SectionCard title="Test plan" description="Configured within this master sample. Product material and sample type come from Basic details.">
        {readOnly ? (
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Detail label="Test plan ID">
              <Mono>{plan.id}</Mono>
            </Detail>
            <Detail label="Test plan name">{plan.name}</Detail>
            <Detail label="Test plan status">
              <Pill value={plan.status} />
            </Detail>
            <Detail label="Test category">{plan.category || '—'}</Detail>
            <Detail label="WOS test">
              <Mono>{plan.wosTest || '—'}</Mono>
            </Detail>
            <Detail label="Specification ID">
              <Mono>{plan.specificationId || '—'}</Mono>
            </Detail>
            <Detail label="Associated product material">{m.productMaterial ? materialLabel(m.productMaterial) : '—'}</Detail>
            <Detail label="Associated sample type">{m.sampleType || '—'}</Detail>
            <Detail label="Test plan comments">{plan.comments || '—'}</Detail>
          </dl>
        ) : (
          <FieldGroup className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field>
              <FieldLabel htmlFor={fid('pid')}>
                <Req>Test plan ID</Req>
              </FieldLabel>
              <Input id={fid('pid')} className="font-mono" value={plan.id} onChange={(e) => setPlan({ id: e.target.value })} />
            </Field>
            <Field className="lg:col-span-2">
              <FieldLabel htmlFor={fid('pname')}>
                <Req>Test plan name</Req>
              </FieldLabel>
              <Input id={fid('pname')} value={plan.name} onChange={(e) => setPlan({ name: e.target.value })} aria-invalid={!plan.name.trim() || undefined} />
            </Field>
            <Field>
              <FieldLabel htmlFor={fid('cat')}>Test category</FieldLabel>
              <SimpleSelect id={fid('cat')} value={plan.category} onChange={(v) => setPlan({ category: v as MasterTestPlan['category'] })} options={TEST_CATEGORIES} placeholder="Select" />
            </Field>
            <Field>
              <FieldLabel htmlFor={fid('wos')}>WOS test</FieldLabel>
              <SearchSelect id={fid('wos')} value={plan.wosTest} onChange={(v) => setPlan({ wosTest: v })} options={wosOptions} placeholder="Search WOS tests" />
            </Field>
            <Field>
              <FieldLabel htmlFor={fid('pspec')}>Specification ID</FieldLabel>
              <SearchSelect id={fid('pspec')} value={plan.specificationId} onChange={(v) => setPlan({ specificationId: v })} options={specOptions} placeholder="Search specifications" />
            </Field>
            <Field>
              <FieldLabel htmlFor={fid('pstatus')}>Test plan status</FieldLabel>
              <SimpleSelect id={fid('pstatus')} value={plan.status} onChange={(v) => setPlan({ status: v as MasterTestPlan['status'] })} options={TEST_PLAN_STATUSES} placeholder="Select" />
            </Field>
            <Detail label="Associated product material">{m.productMaterial ? materialLabel(m.productMaterial) : '—'}</Detail>
            <Detail label="Associated sample type">{m.sampleType || '—'}</Detail>
            <Field className="sm:col-span-2 lg:col-span-3">
              <FieldLabel htmlFor={fid('comments')}>Test plan comments</FieldLabel>
              <Textarea id={fid('comments')} rows={2} value={plan.comments} onChange={(e) => setPlan({ comments: e.target.value })} />
            </Field>
          </FieldGroup>
        )}
      </SectionCard>

      <SectionCard
        title={`Configured tests (${selected.length})`}
        description="Selected tests from the test master. Every sample registered from this master receives these tests."
        action={
          !readOnly && (
            <div className="w-64">
              <SearchSelect id={fid('add')} value="" onChange={(v) => setPlan({ tests: [...plan.tests, v] })} options={addable} placeholder="Add a test" />
            </div>
          )
        }
      >
        <div className="overflow-x-auto">
          <DataTable
            caption="Configured tests"
            rows={selected}
            getRowId={(t) => t.code}
            empty={<p className="py-6 text-center text-sm text-muted-foreground">No tests configured. Add at least one test.</p>}
            columns={[
              { id: 'name', header: 'Test', cell: (t) => <span className="flex flex-col"><span className="font-medium text-foreground">{t.name}</span><Mono>{t.code}</Mono></span> },
              { id: 'cat', header: 'Category', cell: (t) => t.category },
              { id: 'spec', header: 'Specification', cell: (t) => <Mono>{t.specificationId}</Mono> },
              { id: 'wos', header: 'WOS test', cell: (t) => <Mono>{t.wosTest}</Mono> },
              { id: 'status', header: 'Status', cell: (t) => <Pill value={t.status} /> },
              ...(readOnly
                ? []
                : [
                    {
                      id: 'remove',
                      header: 'Remove',
                      className: 'w-px',
                      cell: (t: (typeof selected)[number]) => (
                        <Button variant="ghost" size="icon-sm" aria-label={`Remove ${t.name}`} onClick={() => setPlan({ tests: plan.tests.filter((x) => x !== t.name) })}>
                          <Trash2 />
                        </Button>
                      ),
                    },
                  ]),
            ]}
          />
        </div>
      </SectionCard>
    </>
  )
}

/* ---------- Worksheets ---------- */

function WorksheetsSection({ m, readOnly, update }: SectionProps) {
  const fid = useFid()
  const associated = masterRefs(m).worksheets
  const [preview, setPreview] = useState(associated[0]?.id ?? '')
  const current = associated.find((w) => w.id === preview) ?? associated[0]
  const addable: Opt[] = worksheets.filter((w) => !m.worksheetIds.includes(w.id)).map((w) => ({ value: w.id, label: `${w.id} · ${w.name}`, hint: `${w.test} · ${w.status}` }))
  return (
    <>
      <SectionCard
        title={`Associated worksheets (${associated.length})`}
        description="Worksheets used to record results for this master sample's tests."
        action={
          !readOnly && (
            <div className="w-64">
              <SearchSelect
                id={fid('add')}
                value=""
                onChange={(v) => {
                  update((x) => ({ worksheetIds: [...x.worksheetIds, v] }))
                  setPreview(v)
                }}
                options={addable}
                placeholder="Associate a worksheet"
              />
            </div>
          )
        }
      >
        <OptionalNote required={m.requires.worksheets} what="Worksheet association" />
        <div className="overflow-x-auto">
          <DataTable
            caption="Associated worksheets"
            rows={associated}
            getRowId={(w) => w.id}
            empty={<p className="py-6 text-center text-sm text-muted-foreground">No worksheets associated.</p>}
            columns={[
              { id: 'id', header: 'Worksheet ID', cell: (w) => <Mono>{w.id}</Mono> },
              { id: 'name', header: 'Worksheet name', cell: (w) => <span className="font-medium text-foreground">{w.name}</span>, className: 'min-w-44' },
              { id: 'header', header: 'Worksheet header', cell: (w) => headerName(w.headerId) },
              { id: 'cat', header: 'Test category', cell: (w) => w.category },
              { id: 'test', header: 'Test', cell: (w) => w.test },
              { id: 'spec', header: 'Specification ID', cell: (w) => <Mono>{w.specificationId}</Mono> },
              { id: 'desc', header: 'Description', cell: (w) => <span className="text-muted-foreground">{WORKSHEET_DESCRIPTIONS[w.id] ?? '—'}</span>, className: 'min-w-56' },
              { id: 'status', header: 'Status', cell: (w) => <Pill value={w.status} /> },
              ...(readOnly
                ? []
                : [
                    {
                      id: 'remove',
                      header: 'Remove',
                      className: 'w-px',
                      cell: (w: (typeof associated)[number]) => (
                        <Button variant="ghost" size="icon-sm" aria-label={`Remove ${w.name}`} onClick={() => update((x) => ({ worksheetIds: x.worksheetIds.filter((id) => id !== w.id) }))}>
                          <Trash2 />
                        </Button>
                      ),
                    },
                  ]),
            ]}
          />
        </div>
      </SectionCard>
      {current && (
        <SectionCard title="Worksheet preview" description="Static preview with sample entries.">
          <PreviewPicker items={associated} selected={current.id} onSelect={setPreview} id={(w) => w.id} label={(w) => w.id} />
          <WorksheetPreview ws={current} />
        </SectionCard>
      )}
    </>
  )
}

/* ---------- COA ---------- */

function CoaSection({ m, readOnly, update }: SectionProps) {
  const fid = useFid()
  const t = masterRefs(m).coa
  const options: Opt[] = coaTemplates.map((c) => ({ value: c.id, label: `${c.id} · ${c.name}`, hint: `${c.category} · ${c.status}` }))
  return (
    <>
      <SectionCard title="COA template" description="Certificate of analysis template applied to samples registered from this master.">
        <OptionalNote required={m.requires.coa} what="A COA template" />
        {!readOnly && (
          <Field className="max-w-md">
            <FieldLabel htmlFor={fid('coa')}>{m.requires.coa ? <Req>COA template</Req> : 'COA template'}</FieldLabel>
            <SearchSelect id={fid('coa')} value={m.coaTemplateId} onChange={(v) => update({ coaTemplateId: v })} options={options} placeholder="Search COA templates" invalid={m.requires.coa && !t} />
          </Field>
        )}
        {t ? (
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Detail label="COA template ID">
              <Mono>{t.id}</Mono>
            </Detail>
            <Detail label="COA template name">{t.name}</Detail>
            <Detail label="Template status">
              <Pill value={t.status} />
            </Detail>
            <Detail label="COA header" className="sm:col-span-2">
              {t.header}
            </Detail>
            <Detail label="Test category">{t.category}</Detail>
            <Detail label="Specification ID">
              <Mono>{m.specificationId || '—'}</Mono>
            </Detail>
            <Detail label="Associated tests" className="sm:col-span-2">
              <Chips items={t.tests} />
            </Detail>
            <Detail label="Template description" className="sm:col-span-2 lg:col-span-3">
              {COA_DESCRIPTIONS[t.id] ?? t.footer}
            </Detail>
          </dl>
        ) : (
          <p className="text-sm text-muted-foreground">No COA template selected.</p>
        )}
      </SectionCard>
      {t && (
        <SectionCard title="COA preview" description="Static preview with sample values.">
          <CoaPreview t={t} />
        </SectionCard>
      )}
    </>
  )
}

/* ---------- Commercial ---------- */

function AttachmentBlock({ label, items }: { label: string; items: Attachment[] }) {
  return (
    <div className="flex flex-col gap-3 border-t pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-sm font-medium text-foreground">{label} attachment</h4>
        <Pill value={items.length ? 'Attached' : 'Not attached'} />
      </div>
      <AttachmentPanel items={items} label={label.toLowerCase()} />
    </div>
  )
}

function CommercialSection({ m, readOnly, update }: SectionProps) {
  const fid = useFid()
  const c = m.commercial
  const refs = masterRefs(m)
  const set = (patch: Partial<MasterSample['commercial']>) => update((x) => ({ commercial: { ...x.commercial, ...patch } }))
  const costingOptions: Opt[] = costings.map((x) => ({ value: x.id, label: x.id, hint: `${x.planId} · ${x.category} · ${money(costingTotals(x).total, x.currency)}` }))
  const quoteOptions: Opt[] = quotations.map((q) => ({ value: q.number, label: q.number, hint: `${q.associate} · ${q.status}` }))
  const poOptions: Opt[] = purchaseOrders.map((p) => ({ value: p.number, label: p.number, hint: `${p.associate} · ${p.status}` }))
  const contactOptions: Opt[] = contacts.filter((x) => !m.businessAssociate || x.associate === m.businessAssociate).map((x) => ({ value: x.name, label: x.name, hint: `${x.associate} · ${x.email}` }))
  const ba = businessAssociates.find((b) => b.name === m.businessAssociate)
  const cur = (code?: string) => c.currency || code || 'INR'

  return (
    <>
      <SectionCard title="Commercial selection" description="Reuses existing costing, quotation, purchase order, contact, currency and tax records.">
        <OptionalNote required={m.requires.commercial} what="Commercial information" />
        {readOnly ? null : (
          <FieldGroup className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field>
              <FieldLabel htmlFor={fid('cst')}>Test costing</FieldLabel>
              <SearchSelect id={fid('cst')} value={c.costingId} onChange={(v) => set({ costingId: v, currency: costings.find((x) => x.id === v)?.currency ?? c.currency, taxName: costings.find((x) => x.id === v)?.taxName ?? c.taxName })} options={costingOptions} placeholder="Search costings" />
            </Field>
            <Field>
              <FieldLabel htmlFor={fid('qtn')}>Test quotation</FieldLabel>
              <SearchSelect id={fid('qtn')} value={c.quotationNumber} onChange={(v) => set({ quotationNumber: v })} options={quoteOptions} placeholder="Search quotations" />
            </Field>
            <Field>
              <FieldLabel htmlFor={fid('po')}>Test purchase order</FieldLabel>
              <SearchSelect id={fid('po')} value={c.poNumber} onChange={(v) => set({ poNumber: v })} options={poOptions} placeholder="Search purchase orders" />
              <FieldDescription>Optional. Often received after submission.</FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor={fid('contact')}>Contact person</FieldLabel>
              <SearchSelect id={fid('contact')} value={c.contact} onChange={(v) => set({ contact: v })} options={contactOptions} placeholder="Search contacts" />
            </Field>
            <Field>
              <FieldLabel htmlFor={fid('cur')}>Currency</FieldLabel>
              <SimpleSelect id={fid('cur')} value={c.currency} onChange={(v) => set({ currency: v })} options={currencies.filter((x) => x.status === 'Active').map((x) => x.code)} placeholder="Select" />
            </Field>
            <Field>
              <FieldLabel htmlFor={fid('tax')}>Tax registration</FieldLabel>
              <SimpleSelect id={fid('tax')} value={c.taxName} onChange={(v) => set({ taxName: v })} options={taxes.filter((x) => x.status === 'Active').map((x) => x.name)} placeholder="Select" />
            </Field>
          </FieldGroup>
        )}
      </SectionCard>

      <div className="grid gap-6 xl:grid-cols-2">
        <SectionCard title="A · Test costing">
          {refs.costing ? (
            (() => {
              const x = refs.costing
              const totals = costingTotals(x)
              return (
                <>
                  <dl className="grid gap-4 sm:grid-cols-3">
                    <Detail label="Costing ID">
                      <Mono>{x.id}</Mono>
                    </Detail>
                    <Detail label="Test plan reference">
                      <Mono>{m.testPlan?.id ?? x.planId}</Mono>
                    </Detail>
                    <Detail label="Test category">{x.category}</Detail>
                    <Detail label="Currency">{x.currency}</Detail>
                    <Detail label="Tax">{x.taxName}</Detail>
                  </dl>
                  <table className="w-full text-sm">
                    <caption className="sr-only">Individual test cost</caption>
                    <thead className="border-b text-left text-xs text-muted-foreground">
                      <tr>
                        <th scope="col" className="py-1.5 font-medium">Selected test</th>
                        <th scope="col" className="py-1.5 text-right font-medium">Individual cost</th>
                      </tr>
                    </thead>
                    <tbody>
                      {x.lines.map((l) => (
                        <tr key={l.test} className="border-b">
                          <td className="py-1.5">{l.test}</td>
                          <td className="py-1.5 text-right tabular-nums">{money(l.cost, x.currency)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="text-sm">
                      <tr>
                        <th scope="row" className="pt-2 text-left font-normal text-muted-foreground">Total cost</th>
                        <td className="pt-2 text-right tabular-nums">{money(totals.subtotal, x.currency)}</td>
                      </tr>
                      <tr>
                        <th scope="row" className="text-left font-normal text-muted-foreground">Tax ({x.taxRate}%)</th>
                        <td className="text-right tabular-nums">{money(totals.tax, x.currency)}</td>
                      </tr>
                      <tr>
                        <th scope="row" className="text-left font-semibold text-foreground">Final amount</th>
                        <td className="text-right font-semibold tabular-nums">{money(totals.total, x.currency)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </>
              )
            })()
          ) : (
            <p className="text-sm text-muted-foreground">No costing selected.</p>
          )}
        </SectionCard>

        <SectionCard title="B · Test quotation">
          {refs.quotation ? (
            (() => {
              const q = refs.quotation
              const t = withTax(q.amount, q.taxRate)
              return (
                <dl className="grid gap-4 sm:grid-cols-3">
                  <Detail label="Quotation number">
                    <Mono>{q.number}</Mono>
                  </Detail>
                  <Detail label="Quotation date">{formatDateTime(q.date)}</Detail>
                  <Detail label="Status">
                    <Pill value={q.status} />
                  </Detail>
                  <Detail label="Business associate">{q.associate}</Detail>
                  <Detail label="Contact person">{q.contact}</Detail>
                  <Detail label="Email">{contacts.find((x) => x.name === q.contact)?.email ?? '—'}</Detail>
                  <Detail label="Currency">{q.currency}</Detail>
                  <Detail label="Quotation amount">{money(q.amount, q.currency)}</Detail>
                  <Detail label={`Tax (${q.taxRate}%)`}>{money(t.tax, q.currency)}</Detail>
                  <Detail label="Final amount">
                    <span className="font-semibold">{money(t.total, q.currency)}</span>
                  </Detail>
                  <Detail label="Quotation validity">{formatDateTime(q.validUntil)}</Detail>
                </dl>
              )
            })()
          ) : (
            <p className="text-sm text-muted-foreground">No quotation selected.</p>
          )}
          <AttachmentBlock label="Quotation" items={refs.quotation?.attachments ?? []} />
        </SectionCard>

        <SectionCard title="C · Test purchase order">
          {refs.po ? (
            (() => {
              const p = refs.po
              const t = withTax(p.amount, p.taxRate)
              return (
                <dl className="grid gap-4 sm:grid-cols-3">
                  <Detail label="Purchase order number">
                    <Mono>{p.number}</Mono>
                  </Detail>
                  <Detail label="Purchase order date">{formatDateTime(p.date)}</Detail>
                  <Detail label="Status">
                    <Pill value={p.status} />
                  </Detail>
                  <Detail label="Business associate">{p.associate}</Detail>
                  <Detail label="Contact person">{p.contact}</Detail>
                  <Detail label="Quotation reference">
                    <Mono>{p.quotation}</Mono>
                  </Detail>
                  <Detail label="Currency">{p.currency}</Detail>
                  <Detail label="Purchase order amount">{money(p.amount, p.currency)}</Detail>
                  <Detail label={`Tax (${p.taxRate}%)`}>{money(t.tax, p.currency)}</Detail>
                  <Detail label="Final amount">
                    <span className="font-semibold">{money(t.total, p.currency)}</span>
                  </Detail>
                </dl>
              )
            })()
          ) : (
            <p className="text-sm text-muted-foreground">No purchase order linked yet.</p>
          )}
          <AttachmentBlock label="Purchase order" items={refs.po?.attachments ?? []} />
        </SectionCard>

        <SectionCard title="D · Commercial references">
          <dl className="grid gap-4 sm:grid-cols-2">
            <Detail label="Currency">{c.currency ? `${c.currency} · ${currencies.find((x) => x.code === c.currency)?.name ?? ''}` : cur(ba?.currency) + ' (associate default)'}</Detail>
            <Detail label="Tax registration">{refs.tax ? <span className="flex flex-col"><span>{refs.tax.name}</span><Mono>{refs.tax.registrationNumber}</Mono></span> : '—'}</Detail>
            <Detail label="Business associate">{m.businessAssociate || '—'}</Detail>
            <Detail label="Contact person">{refs.contact ? <span className="flex flex-col"><span>{refs.contact.name}</span><a href={`mailto:${refs.contact.email}`} className={cn('text-xs', link)}>{refs.contact.email}</a></span> : c.contact || '—'}</Detail>
            <Detail label="Service provider">{m.serviceProvider}</Detail>
            <Detail label="Group name">{refs.groupName || '—'}</Detail>
          </dl>
        </SectionCard>
      </div>
    </>
  )
}

/* ---------- Validation, workflow, actions ---------- */

function CheckIcon({ check }: { check: SectionCheck }) {
  if (!check.ok) return <XCircle className="size-4 shrink-0 text-destructive" aria-hidden />
  if (!check.required) return <CircleDashed className="size-4 shrink-0 text-muted-foreground" aria-hidden />
  return <CheckCircle2 className="size-4 shrink-0 text-success" aria-hidden />
}

function ValidationList({ checks, onOpen }: { checks: SectionCheck[]; onOpen?: (key: SectionKey) => void }) {
  return (
    <ul className="flex flex-col divide-y rounded-lg border">
      {checks.map((c) => (
        <li key={c.key} className="flex items-start gap-3 px-3 py-2.5 text-sm">
          <CheckIcon check={c} />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="flex flex-wrap items-center gap-2">
              <span className="font-medium text-foreground">{c.label}</span>
              <span className="text-xs text-muted-foreground">{c.required ? 'Required' : 'Optional'}</span>
              <span className="sr-only">{c.ok ? 'complete' : 'incomplete'}</span>
            </span>
            {c.messages.length ? (
              <ul className="flex flex-col text-xs text-destructive">
                {c.messages.map((msg) => (
                  <li key={msg}>{msg}</li>
                ))}
              </ul>
            ) : (
              <span className="text-xs text-muted-foreground">{c.required ? 'Complete' : 'Not required for submission'}</span>
            )}
          </div>
          {onOpen && !c.ok && (
            <Button variant="ghost" size="sm" onClick={() => onOpen(c.key)}>
              Open
              <ArrowRight data-icon="inline-end" />
            </Button>
          )}
        </li>
      ))}
    </ul>
  )
}

function WorkflowSteps({ m, ready }: { m: MasterSample; ready: boolean }) {
  const submitted = m.status === 'Submitted'
  const steps = [
    { label: 'Create', done: true },
    { label: 'Configure sections', done: ready || submitted },
    { label: 'Validate', done: ready || submitted },
    { label: 'Submit', done: submitted },
    { label: 'Available for registration', done: submitted },
  ]
  const current = steps.findIndex((s) => !s.done)
  return (
    <ol aria-label="Master sample workflow" className="mb-6 flex flex-wrap items-center gap-x-2 gap-y-2 text-xs">
      {steps.map((s, i) => (
        <li key={s.label} className="flex items-center gap-2" aria-current={i === current ? 'step' : undefined}>
          <span
            className={cn(
              'flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium',
              s.done ? 'border-success/40 bg-success/10 text-foreground' : i === current ? 'border-primary bg-primary/10 text-foreground' : 'text-muted-foreground',
            )}
          >
            {s.done ? <CheckCircle2 className="size-3.5 text-success" aria-hidden /> : <span className="tabular-nums">{i + 1}</span>}
            {s.label}
          </span>
          {i < steps.length - 1 && <span aria-hidden className="h-px w-4 bg-border" />}
        </li>
      ))}
    </ol>
  )
}

export function MasterSampleRecord({ id, initialTab }: { id: string; initialTab?: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const m = useMasterStore((s) => s.masters.find((x) => x.id === id))
  const [tab, setTab] = useState<SectionKey>(TAB_KEYS.includes(initialTab as SectionKey) ? (initialTab as SectionKey) : 'basic')
  const [dialog, setDialog] = useState<'submit' | 'revise' | null>(null)

  if (!m) {
    return (
      <>
        <PageHeader breadcrumbs={[{ label: 'Sample management', href: '/samples' }, { label: 'Masters', href: '/samples/masters' }, { label: id }]} eyebrow="Master sample" title="Master sample not found" />
        <SampleSubnav />
        <p className="text-sm text-muted-foreground">
          {id} does not exist in this preview. New master samples are kept in local state and are lost on reload.{' '}
          <Link href="/samples/masters?tab=master-samples" className={link}>
            Back to master samples
          </Link>
        </p>
      </>
    )
  }

  const readOnly = m.status === 'Submitted'
  const checks = validateMaster(m)
  const ready = canSubmit(m)
  const byKey = Object.fromEntries(checks.map((c) => [c.key, c])) as Record<SectionKey, SectionCheck>
  const update: Update = (patch) => masterStore.updateMaster(m.id, patch)
  const props = { m, readOnly, update }
  const open = (key: SectionKey) => {
    setTab(key)
    router.replace(`${pathname}?tab=${key}`, { scroll: false })
  }

  const submit = () => {
    masterStore.submitMaster(m.id)
    setDialog(null)
    toast.success(`${m.id} submitted`, { description: 'The master sample is now available for sample registration.' })
  }
  const revise = () => {
    masterStore.reviseMaster(m.id)
    setDialog(null)
    toast.info(`${m.id} rev ${m.revision + 1} created as Draft`, { description: 'It is unavailable for registration until it is submitted again.' })
  }

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Sample management', href: '/samples' }, { label: 'Master samples', href: '/samples/masters?tab=master-samples' }, { label: m.id }]}
        eyebrow="Master sample · parent configuration"
        title={m.name || 'Untitled master sample'}
        meta={
          <>
            <span className="font-mono text-xs text-muted-foreground">{m.id}</span>
            <MasterStatus status={m.status} revision={m.revision} />
          </>
        }
        actions={
          readOnly ? (
            <>
              <Button variant="outline" onClick={() => setDialog('revise')}>
                <FilePenLine data-icon="inline-start" />
                Revise
              </Button>
              <Button render={<Link href={`/samples/new?master=${m.id}`} />} nativeButton={false}>
                Register sample
                <ArrowRight data-icon="inline-end" />
              </Button>
            </>
          ) : (
            <Button onClick={() => setDialog('submit')}>
              <Send data-icon="inline-start" />
              Submit master sample
            </Button>
          )
        }
      />
      <SampleSubnav />
      <ScenarioSwitcher />
      <WorkflowSteps m={m} ready={ready} />

      {readOnly ? (
        <Alert className="mb-6 border-success/40 bg-success/10">
          <CheckCircle2 aria-hidden />
          <AlertTitle>Submitted and available for sample registration</AlertTitle>
          <AlertDescription>
            Submitted by {m.submittedBy} on {formatDateTime(m.submittedAt!)}. This record is view-only; use Revise to change it.
          </AlertDescription>
        </Alert>
      ) : (
        <SectionCard
          className="mb-6"
          title="Validation summary"
          description={ready ? 'All mandatory sections are complete. You can submit this master sample.' : `${checks.filter((c) => !c.ok).length} section(s) need attention before submission.`}
        >
          <ValidationList checks={checks} onOpen={open} />
        </SectionCard>
      )}

      <Tabs
        value={tab}
        onValueChange={(v) => open(v as SectionKey)}
        className="min-w-0"
      >
        <TabsList className="max-w-full overflow-x-auto">
          {TAB_KEYS.map((key) => (
            <TabsTrigger key={key} value={key}>
              {TAB_LABELS[key]}
              <span aria-hidden className={cn('ml-1.5 size-1.5 rounded-full', !byKey[key].ok ? 'bg-destructive' : byKey[key].required ? 'bg-success' : 'bg-muted-foreground/40')} />
              <span className="sr-only">{byKey[key].ok ? '(complete)' : '(incomplete)'}</span>
            </TabsTrigger>
          ))}
        </TabsList>
        {readOnly && (
          <div className="mt-4">
            <ReadOnlyNote />
          </div>
        )}
        <TabsContent value="basic" className="mt-4 flex flex-col gap-6">
          <BasicSection {...props} />
        </TabsContent>
        <TabsContent value="tests" className="mt-4 flex flex-col gap-6">
          <TestsSection {...props} />
        </TabsContent>
        <TabsContent value="worksheets" className="mt-4 flex flex-col gap-6">
          <WorksheetsSection {...props} />
        </TabsContent>
        <TabsContent value="coa" className="mt-4 flex flex-col gap-6">
          <CoaSection {...props} />
        </TabsContent>
        <TabsContent value="commercial" className="mt-4 flex flex-col gap-6">
          <CommercialSection {...props} />
        </TabsContent>
      </Tabs>

      <Dialog open={dialog === 'submit'} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Submit {m.id}?</DialogTitle>
            <DialogDescription>
              {ready ? 'Once submitted, the master sample becomes view-only and can be selected in Sample Registration.' : 'Submission is blocked until the mandatory sections below are complete.'}
            </DialogDescription>
          </DialogHeader>
          <ValidationList
            checks={checks}
            onOpen={(key) => {
              setDialog(null)
              open(key)
            }}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(null)}>
              Cancel
            </Button>
            <Button onClick={submit} disabled={!ready}>
              <Send data-icon="inline-start" />
              Submit master sample
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={dialog === 'revise'} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Revise {m.id}?</DialogTitle>
            <DialogDescription>
              This creates revision {m.revision + 1} in Draft. Until it is submitted again, {m.id} cannot be selected in Sample Registration. Samples already registered keep their link to revision {m.revision}.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(null)}>
              Cancel
            </Button>
            <Button onClick={revise}>
              <FilePenLine data-icon="inline-start" />
              Create revision
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
