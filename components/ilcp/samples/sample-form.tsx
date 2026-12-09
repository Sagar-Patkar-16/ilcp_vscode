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
import { Detail, ProposedTag, SampleLabel, SampleSubnav, SectionCard, staticNotice } from '@/components/ilcp/samples/sample-shared'
import { Chips, Mono, SearchSelect } from '@/components/ilcp/samples/lims-kit'
import { useSampleEsign } from '@/components/ilcp/samples/sample-esign'
import { ESIGN } from '@/lib/esign-catalog'
import { MasterStatus, RegistrationUnavailable, ScenarioSwitcher } from '@/components/ilcp/samples/master-sample-shared'
import { DEMO_TODAY, addDays } from '@/lib/format'
import { materialLabel, money, costingTotals } from '@/lib/lims-data'
import { buildRegisteredSample, masterRefs, type MasterSample } from '@/lib/master-sample-data'
import { masterStore, nextSampleId, submittedMasters, useMasterStore } from '@/lib/master-sample-store'
import { ACCEPTANCE_STATUSES, SAMPLE_DEPARTMENTS, SAMPLE_PRIORITIES, SAMPLE_SITES, SAMPLE_TYPES, SAMPLE_UNITS, STORAGE_CONDITIONS, TEST_CATALOG, type Sample } from '@/lib/sample-data'

const REQUIRED = ['masterId', 'id', 'sampleType', 'batchNumber', 'receivedFrom', 'quantity', 'storageCondition', 'dueDate'] as const
type Key =
  | (typeof REQUIRED)[number]
  | 'unit'
  | 'description'
  | 'product'
  | 'samplingDate'
  | 'receiptDateTime'
  | 'containerCount'
  | 'priority'
  | 'department'
  | 'site'
  | 'requestedBy'
  | 'acceptance'
  | 'remarks'

const labels: Record<(typeof REQUIRED)[number], string> = {
  masterId: 'Master sample',
  id: 'Sample ID',
  sampleType: 'Sample type',
  batchNumber: 'Batch number',
  receivedFrom: 'Received from',
  quantity: 'Quantity',
  storageCondition: 'Storage condition',
  dueDate: 'Due date',
}

const today = DEMO_TODAY.slice(0, 10)

function inherited(m: MasterSample) {
  const material = masterRefs(m).material
  return {
    masterId: m.id,
    sampleType: m.sampleType,
    product: material ? `${material.name} (${material.code})` : m.name,
    description: m.description,
    receivedFrom: m.businessAssociate.startsWith('Internal') ? '' : m.businessAssociate,
  }
}

function InheritedConfig({ m }: { m: MasterSample }) {
  const refs = masterRefs(m)
  const totals = refs.costing ? costingTotals(refs.costing) : null
  return (
    <div className="flex flex-col gap-4">
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Detail label="Product material">{m.productMaterial ? materialLabel(m.productMaterial) : '—'}</Detail>
        <Detail label="Sample type">{m.sampleType}</Detail>
        <Detail label="Specification ID">
          <Mono>{m.specificationId}</Mono>
        </Detail>
        <Detail label="Group name">{refs.groupName}</Detail>
        <Detail label="Business associate">{m.businessAssociate}</Detail>
        <Detail label="Service provider">{m.serviceProvider}</Detail>
      </dl>
      <dl className="grid gap-4 border-t pt-4 sm:grid-cols-2 lg:grid-cols-3">
        <Detail label="Test plan">{m.testPlan ? <span className="flex flex-col"><Mono>{m.testPlan.id}</Mono><span>{m.testPlan.name}</span></span> : '—'}</Detail>
        <Detail label="Configured tests" className="sm:col-span-2">
          <Chips items={m.testPlan?.tests ?? []} />
        </Detail>
        <Detail label="Worksheets" className="sm:col-span-2">
          {refs.worksheets.length ? <Chips items={refs.worksheets.map((w) => w.id)} /> : 'None associated'}
        </Detail>
        <Detail label="COA template">{refs.coa ? <span className="flex flex-col"><Mono>{refs.coa.id}</Mono><span>{refs.coa.name}</span></span> : 'Not required'}</Detail>
      </dl>
      <dl className="grid gap-4 border-t pt-4 sm:grid-cols-2 lg:grid-cols-4">
        <Detail label="Costing">{refs.costing ? <span className="flex flex-col"><Mono>{refs.costing.id}</Mono><span className="tabular-nums">{money(totals!.total, refs.costing.currency)}</span></span> : '—'}</Detail>
        <Detail label="Quotation">
          <Mono>{m.commercial.quotationNumber || '—'}</Mono>
        </Detail>
        <Detail label="Purchase order">
          <Mono>{m.commercial.poNumber || '—'}</Mono>
        </Detail>
        <Detail label="Currency · tax">{m.commercial.currency ? `${m.commercial.currency} · ${m.commercial.taxName}` : '—'}</Detail>
      </dl>
    </div>
  )
}

export function SampleForm({ initialMaster }: { initialMaster?: string }) {
  const router = useRouter()
  const uid = useId()
  const fid = (key: string) => `${uid}-${key}`
  const available = useMasterStore(submittedMasters)
  const [values, setValues] = useState<Record<Key, string>>(() => {
    const preset = masterStore.get().masters.find((m) => m.id === initialMaster && m.status === 'Submitted')
    return {
      masterId: '',
      id: nextSampleId(masterStore.get()),
      sampleType: '',
      batchNumber: '',
      receivedFrom: '',
      quantity: '',
      unit: 'g',
      storageCondition: '',
      dueDate: addDays(DEMO_TODAY, 5).slice(0, 10),
      description: '',
      product: '',
      samplingDate: today,
      receiptDateTime: `${today}T09:00`,
      containerCount: '1',
      priority: 'Routine',
      department: 'Quality Control',
      site: 'Pune Plant 1',
      requestedBy: '',
      acceptance: 'Pending',
      remarks: '',
      ...(preset ? inherited(preset) : {}),
    }
  })
  const [tests, setTests] = useState<string[]>(() => masterStore.get().masters.find((m) => m.id === initialMaster)?.testPlan?.tests ?? [])
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({})
  const { sign, modal } = useSampleEsign()
  const master = available.find((m) => m.id === values.masterId)

  const set = (key: Key) => (value: string) => {
    setValues((v) => ({ ...v, [key]: value }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
  }
  const pickMaster = (id: string) => {
    const m = available.find((x) => x.id === id)
    if (!m) return
    setValues((v) => ({ ...v, ...inherited(m), receivedFrom: v.receivedFrom || inherited(m).receivedFrom }))
    setTests(m.testPlan?.tests ?? [])
    setErrors((e) => ({ ...e, masterId: undefined, sampleType: undefined }))
  }

  const submit = (intent: 'draft' | 'register') => {
    const next: Partial<Record<Key, string>> = {}
    for (const key of REQUIRED) if (!values[key].trim()) next[key] = key === 'masterId' ? 'Select a submitted master sample' : `${labels[key]} is required`
    if (values.quantity && !(Number(values.quantity) > 0)) next.quantity = 'Enter a quantity greater than 0'
    setErrors(next)
    if (Object.keys(next).length || !master) {
      toast.error('Complete the highlighted fields')
      return
    }
    if (intent === 'draft') {
      toast.success(staticNotice(`${values.id} saved as draft`))
      return
    }
    const sample = buildRegisteredSample(master, {
      id: values.id,
      batchNumber: values.batchNumber,
      receivedFrom: values.receivedFrom,
      quantity: Number(values.quantity),
      unit: values.unit,
      storageCondition: values.storageCondition as Sample['storageCondition'],
      dueDate: values.dueDate,
      description: values.description,
      priority: values.priority as Sample['priority'],
      department: values.department,
      site: values.site,
      requestedBy: values.requestedBy,
      remarks: values.remarks,
      containerCount: Number(values.containerCount) || 1,
      samplingDate: values.samplingDate,
      receiptDateTime: values.receiptDateTime,
    })
    sign({
      ...ESIGN.sample.register,
      recordId: values.id,
      activity: `Register sample ${values.id} against master ${master.id}`,
      confirmLabel: 'Sign and register',
      onSigned: () => {
        masterStore.registerSample({ ...sample, requestedTests: tests }, master)
        toast.success(`${values.id} registered from ${master.id}`, { description: 'Kept in local state for this preview; lost on reload.' })
        router.push(`/samples/${values.id}`)
      },
    })
  }

  const text = (key: Key, label: React.ReactNode, props: React.ComponentProps<typeof Input> = {}) => (
    <Field data-invalid={Boolean(errors[key]) || undefined}>
      <FieldLabel htmlFor={fid(key)}>{label}</FieldLabel>
      <Input id={fid(key)} value={values[key]} onChange={(e) => set(key)(e.target.value)} aria-invalid={Boolean(errors[key]) || undefined} {...props} />
      {errors[key] && <FieldError>{errors[key]}</FieldError>}
    </Field>
  )
  const select = (key: Key, label: React.ReactNode, options: readonly string[], placeholder = 'Select', disabled = false) => (
    <Field data-invalid={Boolean(errors[key]) || undefined}>
      <FieldLabel htmlFor={fid(key)}>{label}</FieldLabel>
      <SimpleSelect id={fid(key)} value={values[key]} onChange={set(key)} options={options} placeholder={placeholder} invalid={Boolean(errors[key])} disabled={disabled} />
      {errors[key] && <FieldError>{errors[key]}</FieldError>}
    </Field>
  )
  const req = (text: string) => (
    <>
      {text}
      <span aria-hidden className="text-destructive">
        *
      </span>
    </>
  )

  const header = (
    <PageHeader
      breadcrumbs={[{ label: 'Sample management', href: '/samples' }, { label: 'Register sample' }]}
      eyebrow="Sample management"
      title="Register new sample"
      description="Register a sample against a submitted master sample. Its material, tests, worksheets, COA and commercial details are inherited."
    />
  )

  if (!available.length) {
    return (
      <>
        {header}
        <SampleSubnav />
        <ScenarioSwitcher />
        <RegistrationUnavailable />
      </>
    )
  }

  const masterOptions = available.map((m) => ({ value: m.id, label: `${m.id} · ${m.name}`, hint: `Rev ${m.revision} · ${m.sampleType} · ${m.businessAssociate}` }))

  return (
    <>
      {header}
      {modal}
      <SampleSubnav />
      <ScenarioSwitcher />
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          submit('register')
        }}
        className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]"
      >
        <div className="flex min-w-0 flex-col gap-6">
          <SectionCard title="Master sample" description="Only submitted master samples can be selected. Draft and revised master samples are excluded.">
            <Field data-invalid={Boolean(errors.masterId) || undefined} className="max-w-xl">
              <FieldLabel htmlFor={fid('masterId')}>{req('Master sample')}</FieldLabel>
              <SearchSelect id={fid('masterId')} value={values.masterId} onChange={pickMaster} options={masterOptions} placeholder="Search submitted master samples" invalid={Boolean(errors.masterId)} />
              {errors.masterId ? <FieldError>{errors.masterId}</FieldError> : <FieldDescription>{`${available.length} submitted master sample${available.length > 1 ? 's' : ''} available.`}</FieldDescription>}
            </Field>
            {master && (
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <Link href={`/samples/masters/${master.id}`} className="font-mono text-xs font-medium text-primary underline-offset-4 hover:underline">
                  {master.id}
                </Link>
                <MasterStatus status={master.status} revision={master.revision} />
              </div>
            )}
          </SectionCard>

          <SectionCard title="Inherited from master sample" description="Read-only. Change these on the master sample, then revise and resubmit it.">
            {master ? <InheritedConfig m={master} /> : <p className="text-sm text-muted-foreground">Select a master sample to populate the material, test, worksheet, COA and commercial configuration.</p>}
          </SectionCard>

          <SectionCard title="Sample identification" description="Source-required fields.">
            <FieldGroup className="grid gap-4 sm:grid-cols-2">
              {text('id', req('Sample ID'), { className: 'font-mono' })}
              {select('sampleType', req('Sample type'), SAMPLE_TYPES, 'From master sample', true)}
              {text('batchNumber', req('Batch number'), { placeholder: 'e.g. PCM500-26-0391', className: 'font-mono' })}
              {text('receivedFrom', req('Received from'), { placeholder: 'Department, area or supplier' })}
              <div className="grid grid-cols-[1fr_7rem] items-start gap-2">
                {text('quantity', req('Quantity'), { type: 'number', min: 0, inputMode: 'decimal' })}
                {select('unit', 'Unit', SAMPLE_UNITS)}
              </div>
              {select('storageCondition', req('Storage condition'), STORAGE_CONDITIONS)}
              {text('dueDate', req('Due date'), { type: 'date' })}
            </FieldGroup>
          </SectionCard>

          <SectionCard title={<>Sample details <ProposedTag /></>}>
            <FieldGroup className="grid gap-4 sm:grid-cols-2">
              <Field className="sm:col-span-2">
                <FieldLabel htmlFor={fid('description')}>Sample description</FieldLabel>
                <Textarea id={fid('description')} rows={2} value={values.description} onChange={(e) => set('description')(e.target.value)} />
              </Field>
              {text('product', 'Product / material', { readOnly: true, placeholder: 'From master sample' })}
              {select('priority', 'Sample priority', SAMPLE_PRIORITIES)}
              {text('samplingDate', 'Sampling date', { type: 'date' })}
              {text('receiptDateTime', 'Receipt date and time', { type: 'datetime-local' })}
              {text('containerCount', 'Container count', { type: 'number', min: 1 })}
            </FieldGroup>
          </SectionCard>

          <SectionCard title={<>Request <ProposedTag /></>}>
            <FieldGroup className="grid gap-4 sm:grid-cols-2">
              <fieldset className="flex flex-col gap-2 sm:col-span-2">
                <legend className="mb-2 text-sm font-medium">Requested tests</legend>
                <p className="mb-1 text-xs text-muted-foreground">Pre-selected from the master sample&apos;s test plan. Deselect any test not needed for this sample.</p>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {TEST_CATALOG.map((test) => (
                    <Field key={test} orientation="horizontal">
                      <Checkbox id={fid(test)} checked={tests.includes(test)} onCheckedChange={() => setTests((t) => (t.includes(test) ? t.filter((x) => x !== test) : [...t, test]))} />
                      <FieldLabel htmlFor={fid(test)} className="font-normal">
                        {test}
                      </FieldLabel>
                    </Field>
                  ))}
                </div>
              </fieldset>
              {select('department', 'Department', SAMPLE_DEPARTMENTS)}
              {select('site', 'Site', SAMPLE_SITES)}
              {text('requestedBy', 'Requested by')}
            </FieldGroup>
          </SectionCard>

          <SectionCard title={<>Acceptance <ProposedTag /></>}>
            <FieldGroup className="grid gap-4 sm:grid-cols-2">
              {select('acceptance', 'Acceptance status', ACCEPTANCE_STATUSES)}
              <Field className="sm:col-span-2">
                <FieldLabel htmlFor={fid('remarks')}>Remarks</FieldLabel>
                <Textarea id={fid('remarks')} rows={3} value={values.remarks} onChange={(e) => set('remarks')(e.target.value)} />
              </Field>
            </FieldGroup>
          </SectionCard>

          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="ghost" render={<Link href="/samples/register" />} nativeButton={false}>
              Cancel
            </Button>
            <Button type="button" variant="outline" onClick={() => submit('draft')}>
              Save draft
            </Button>
            <Button type="submit">Register sample</Button>
          </div>
        </div>

        <aside className="flex flex-col gap-3 lg:sticky lg:top-6 lg:self-start">
          <h2 className="text-sm font-semibold text-foreground">Label preview</h2>
          <SampleLabel
            sample={{
              id: values.id || 'SMP-—',
              status: 'Received',
              sampleType: values.sampleType || 'Sample type',
              batchNumber: values.batchNumber || '—',
              receivedDate: values.receiptDateTime ? `${values.receiptDateTime}:00.000Z` : DEMO_TODAY,
              storageCondition: values.storageCondition || 'Storage condition',
            }}
          />
          <p className="text-xs text-muted-foreground text-pretty">Updates as you type. The QR code and barcode are placeholders; real codes are generated at registration.</p>
        </aside>
      </form>
    </>
  )
}
