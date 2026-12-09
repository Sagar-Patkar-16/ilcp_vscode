'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { FilePlus2, Lock, ShieldCheck } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { approvedUnusedNewRequests, getRequest, linkRequestToDocument, useCp, type CpRequest } from '@/lib/controlled-process'
import { PEOPLE } from '@/lib/demo-data'
import { DEFAULT_REVIEWERS, DOCUMENT_PREFIX, DOCUMENT_TYPES, documentHref, REVIEW_INTERVALS } from '@/lib/document-workflow'
import { formatDate } from '@/lib/format'
import type { DocumentType } from '@/lib/types'
import { CpCreateDialog } from '../controlled/cp-create-dialog'
import { CpRequestSheet, CpStatusBadge } from '../controlled/cp-request-sheet'
import { useCpAccess } from '../controlled/cp-fields'
import { DemoNotice } from '../demo-notice'
import { FormSection } from '../form-section'
import { PageHeader } from '../page-header'
import { EsignModal, type EsignRequest } from '../qms/esign-modal'
import { SimpleSelect } from '../simple-select'
import { useWorkspace } from '../workspace-store'

const REVIEWER_OPTIONS = [...new Set([...DEFAULT_REVIEWERS.map((r) => r.reviewer), ...PEOPLE])]
const INTERVAL_OPTIONS = REVIEW_INTERVALS.map((m) => `${m} months`)
const crumbs = [{ label: 'Document management', href: '/documents' }, { label: 'Create document' }]

export function DocumentForm() {
  return (
    <Suspense fallback={null}>
      <DocumentFormGate />
    </Suspense>
  )
}

function DocumentFormGate() {
  const params = useSearchParams()
  const cp = useCp()
  const requestId = params.get('request')
  const request = requestId ? getRequest(cp, requestId) : undefined
  const valid = request && request.module === 'DMS' && request.process === 'new' && request.stage === 'done' && !request.recordId

  if (valid) return <CreateFromRequest request={request} />
  return <RequestRequired invalidId={requestId} request={request} />
}

/** Shown whenever no approved, unused preparation request is selected. Creation is blocked here. */
function RequestRequired({ invalidId, request }: { invalidId: string | null; request?: CpRequest }) {
  const cp = useCp()
  const { canAct } = useCpAccess('DMS')
  const [raise, setRaise] = useState(false)
  const [openId, setOpenId] = useState<string | null>(null)
  const approved = approvedUnusedNewRequests(cp)
  const pending = cp.requests.filter((r) => r.module === 'DMS' && r.process === 'new' && r.stage !== 'done' && r.stage !== 'rejected')

  const reason = !invalidId
    ? null
    : !request
      ? `Request ${invalidId} was not found.`
      : request.recordId
        ? `${request.id} has already been used to create ${request.recordId}. Each approved request produces one document.`
        : request.process !== 'new'
          ? `${request.id} is not a new document preparation request.`
          : `${request.id} is not approved yet. Current status: ${request.stage === 'rejected' ? 'Rejected' : 'in review / approval'}.`

  return (
    <>
      <PageHeader
        breadcrumbs={crumbs}
        eyebrow="Document control"
        title="Create controlled document"
        description="A controlled document can only be created from an approved Document Preparation Request."
        actions={
          canAct && (
            <Button onClick={() => setRaise(true)}>
              <FilePlus2 data-icon="inline-start" />
              Send request to create document
            </Button>
          )
        }
      />
      <DemoNotice />

      <Alert variant={reason ? 'destructive' : 'default'} className="mb-6">
        <Lock />
        <AlertTitle>{reason ? 'Document creation blocked' : 'Approved request required'}</AlertTitle>
        <AlertDescription>
          {reason ?? 'Send a request to create the document. It is reviewed and approved with electronic signatures, and only then can the initiator prepare the draft.'}
        </AlertDescription>
      </Alert>

      <div className="flex flex-col gap-6">
        <section aria-labelledby="approved-requests" className="rounded-xl border bg-card p-6">
          <h2 id="approved-requests" className="text-base font-semibold">
            Approved requests ready for document creation
          </h2>
          <p className="mb-4 text-sm text-muted-foreground">Select an approved request to start the draft. Its details carry into the document.</p>
          {approved.length ? (
            <RequestTable rows={approved} onOpen={setOpenId} action={(r) => (
              <Button size="sm" render={<Link href={`/documents/new?request=${r.id}`} />} nativeButton={false}>
                Create document
              </Button>
            )} />
          ) : (
            <Empty className="border border-dashed py-10">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Lock />
                </EmptyMedia>
                <EmptyTitle>No approved requests</EmptyTitle>
                <EmptyDescription>Send a request to create a document and wait for review and approval.</EmptyDescription>
              </EmptyHeader>
              {canAct && (
                <EmptyContent>
                  <Button onClick={() => setRaise(true)}>Send request to create document</Button>
                </EmptyContent>
              )}
            </Empty>
          )}
        </section>

        {pending.length > 0 && (
          <section aria-labelledby="pending-requests" className="rounded-xl border bg-card p-6">
            <h2 id="pending-requests" className="text-base font-semibold">
              Requests in progress
            </h2>
            <p className="mb-4 text-sm text-muted-foreground">These requests cannot be used until the approver signs the approval.</p>
            <RequestTable rows={pending} onOpen={setOpenId} action={(r) => (
              <Button size="sm" variant="outline" onClick={() => setOpenId(r.id)}>
                Open<span className="sr-only"> {r.id}</span>
              </Button>
            )} />
          </section>
        )}
      </div>

      <CpCreateDialog
        module="DMS"
        target={raise ? { process: 'new' } : null}
        onClose={() => setRaise(false)}
        onCreated={(id) => {
          setRaise(false)
          setOpenId(id)
        }}
      />
      <CpRequestSheet requestId={openId} onClose={() => setOpenId(null)} onOpen={setOpenId} onReprint={() => setOpenId(null)} />
    </>
  )
}

function RequestTable({ rows, action, onOpen }: { rows: CpRequest[]; action: (r: CpRequest) => React.ReactNode; onOpen: (id: string) => void }) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Request</TableHead>
            <TableHead className="hidden md:table-cell">Type</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="hidden md:table-cell">Initiator</TableHead>
            <TableHead className="hidden md:table-cell">Due</TableHead>
            <TableHead className="text-right">
              <span className="sr-only">Action</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r) => (
            <TableRow key={r.id}>
              <TableCell className="max-w-72">
                <button type="button" onClick={() => onOpen(r.id)} className="block text-left font-mono text-xs text-primary hover:underline">
                  {r.id}
                </button>
                <span className="block truncate text-sm font-medium">{r.fields.docTitle || r.title}</span>
              </TableCell>
              <TableCell className="hidden text-sm md:table-cell">{r.fields.docType || '—'}</TableCell>
              <TableCell>
                <CpStatusBadge request={r} />
              </TableCell>
              <TableCell className="hidden text-sm md:table-cell">{r.initiator}</TableCell>
              <TableCell className="hidden text-sm tabular-nums md:table-cell">{formatDate(r.dueOn)}</TableCell>
              <TableCell className="text-right">{action(r)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

type Values = { owner: string; changeSummary: string; interval: string; qaReviewer: string; sme: string; linkedRecords: string }
type FieldKey = keyof Values
const REQUIRED: FieldKey[] = ['owner', 'changeSummary', 'interval', 'qaReviewer', 'sme']

function splitList(v?: string) {
  return (v ?? '').split(/[\s,;]+/).map((x) => x.trim().toUpperCase()).filter(Boolean)
}

/** Draft creation, locked to the approved request's identification and content summary. */
function CreateFromRequest({ request }: { request: CpRequest }) {
  const router = useRouter()
  const { createDocument } = useWorkspace()
  const { signer, canAct } = useCpAccess('DMS')
  const f = request.fields
  const type = (DOCUMENT_TYPES.includes(f.docType as DocumentType) ? f.docType : 'SOP') as DocumentType
  const proposedReviewers = (f.proposedReviewers ?? '').split(',').map((s) => s.trim()).filter(Boolean)
  const [values, setValues] = useState<Values>({
    owner: f.owner || signer.name,
    changeSummary: 'Initial issue.',
    interval: '24 months',
    qaReviewer: proposedReviewers[0] ?? DEFAULT_REVIEWERS[0].reviewer,
    sme: proposedReviewers[1] ?? DEFAULT_REVIEWERS[1].reviewer,
    linkedRecords: [request.id, ...splitList(f.impactedDocs), ...splitList(f.relatedDocs)].filter((v, i, a) => a.indexOf(v) === i).join(', '),
  })
  const [trainingRequired, setTrainingRequired] = useState(true)
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({})
  const [esign, setEsign] = useState<EsignRequest | null>(null)
  const set = (key: FieldKey) => (value: string) => setValues((v) => ({ ...v, [key]: value }))
  const invalid = (key: FieldKey) => (errors[key] ? true : undefined)
  const fieldId = (key: FieldKey) => `document-${key}`
  const ownerOptions = [...new Set([values.owner, ...PEOPLE])]
  const reviewerOptions = [...new Set([...proposedReviewers, ...REVIEWER_OPTIONS])]

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const e: Partial<Record<FieldKey, string>> = {}
    for (const key of REQUIRED) if (!values[key].trim()) e[key] = 'This field is required.'
    if (values.qaReviewer && values.qaReviewer === values.sme) e.sme = 'Choose a different person from the QA reviewer.'
    if (values.owner && values.qaReviewer === values.owner) e.qaReviewer = 'The QA reviewer must be independent of the document owner.'
    setErrors(e)
    const first = (Object.keys(values) as FieldKey[]).find((k) => e[k])
    if (first) {
      document.getElementById(fieldId(first))?.focus()
      return
    }
    setEsign({
      recordId: request.id,
      module: 'Document management',
      activity: `Create controlled document draft from ${request.id}`,
      reasons: ['I am the author of this document', 'Document prepared as per approved request'],
      confirmLabel: 'Sign and create draft',
      onSigned: (sig) => {
        const created = createDocument({
          title: f.docTitle,
          type,
          area: f.department,
          owner: values.owner,
          purpose: f.purpose,
          scope: f.scope,
          changeSummary: values.changeSummary.trim(),
          reviewIntervalMonths: Number.parseInt(values.interval, 10),
          trainingRequired,
          linkedRecords: splitList(values.linkedRecords),
          reviews: [
            { reviewer: values.qaReviewer, role: 'QA reviewer' },
            { reviewer: values.sme, role: 'Subject matter expert' },
          ],
        })
        linkRequestToDocument(request.id, created.id, created.title, signer, sig.id)
        toast.success(`${created.id} created as Rev 01 draft`, { description: `Linked to ${request.id}. Signature ${sig.id}.` })
        router.push(documentHref(created.id))
      },
    })
  }

  const select = (key: FieldKey, label: string, options: readonly string[], placeholder: string) => (
    <Field data-invalid={invalid(key)}>
      <FieldLabel htmlFor={fieldId(key)}>{label}</FieldLabel>
      <SimpleSelect id={fieldId(key)} value={values[key]} onChange={set(key)} options={[...options]} placeholder={placeholder} invalid={Boolean(errors[key])} />
      {errors[key] && <FieldError>{errors[key]}</FieldError>}
    </Field>
  )

  const locked = (label: string, value?: string) => (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <span className="whitespace-pre-line text-sm leading-relaxed">{value || '—'}</span>
    </div>
  )

  return (
    <>
      <PageHeader
        breadcrumbs={crumbs}
        eyebrow={`From approved request ${request.id}`}
        title="Create controlled document"
        description="Identification and content come from the approved request and cannot be changed here. The draft is not an approved or effective document."
      />
      <DemoNotice>The document is added to this session&apos;s demo data only and is not persisted.</DemoNotice>

      <Alert className="mb-6">
        <ShieldCheck />
        <AlertTitle>Request {request.id} approved</AlertTitle>
        <AlertDescription>
          Approved by {request.approval?.by ?? request.approver}
          {request.approval?.at ? ` on ${formatDate(request.approval.at)}` : ''}. Creating the draft requires your electronic signature and links the document to this request.
        </AlertDescription>
      </Alert>

      <form noValidate onSubmit={onSubmit} className="rounded-xl border bg-card p-6">
        <FormSection title="Identification" description="Locked to the approved preparation request.">
          <div className="grid gap-5 sm:grid-cols-2">
            {locked('Document preparation request ID', request.id)}
            {locked('Document title', f.docTitle)}
            {locked('Document type', `${type} · numbered as ${DOCUMENT_PREFIX[type]}-0000`)}
            {locked('Department', f.department)}
            {locked('Initiator', request.initiator)}
            {locked('Proposed document number', f.proposedNumber)}
          </div>
        </FormSection>

        <FormSection title="Content summary" description="From the approved request.">
          <div className="grid gap-5 sm:grid-cols-2">
            {locked('Document purpose', f.purpose)}
            {locked('Scope', f.scope)}
            {locked('Reason for document', f.reason)}
            {locked('Related process', f.relatedProcess)}
            {locked('Impacted documents', f.impactedDocs)}
            {locked('Impacted departments', f.impactedDepts)}
          </div>
          <Field data-invalid={invalid('changeSummary')}>
            <FieldLabel htmlFor={fieldId('changeSummary')}>Change summary for this revision</FieldLabel>
            <Textarea id={fieldId('changeSummary')} rows={2} value={values.changeSummary} onChange={(ev) => set('changeSummary')(ev.target.value)} aria-invalid={invalid('changeSummary')} />
            {errors.changeSummary && <FieldError>{errors.changeSummary}</FieldError>}
          </Field>
        </FormSection>

        <FormSection title="Review and control">
          <div className="grid gap-6 sm:grid-cols-2">
            {select('owner', 'Document owner', ownerOptions, 'Select owner')}
            {select('interval', 'Periodic review interval', INTERVAL_OPTIONS, 'Select interval')}
            {select('qaReviewer', 'QA reviewer', reviewerOptions, 'Select reviewer')}
            {select('sme', 'Subject matter expert', reviewerOptions, 'Select reviewer')}
            <Field className="sm:col-span-2">
              <FieldLabel htmlFor={fieldId('linkedRecords')}>Linked records</FieldLabel>
              <Input id={fieldId('linkedRecords')} value={values.linkedRecords} onChange={(ev) => set('linkedRecords')(ev.target.value)} />
              <FieldDescription>Includes the preparation request and impacted documents. Separate IDs with commas.</FieldDescription>
            </Field>
          </div>
          <Field orientation="horizontal">
            <Checkbox id="document-training" checked={trainingRequired} onCheckedChange={(c) => setTrainingRequired(Boolean(c))} />
            <FieldContent>
              <FieldLabel htmlFor="document-training">Read-and-understood training required</FieldLabel>
              <FieldDescription>Approved revisions wait for training before they can become effective.</FieldDescription>
            </FieldContent>
          </Field>
        </FormSection>

        <div className="flex flex-col-reverse gap-2 border-t pt-6 sm:flex-row sm:justify-end">
          <Button variant="outline" render={<Link href="/documents/new" />} nativeButton={false}>
            Cancel
          </Button>
          <Button type="submit" disabled={!canAct}>
            <ShieldCheck data-icon="inline-start" />
            Sign and create draft
          </Button>
        </div>
      </form>
      <EsignModal request={esign} onClose={() => setEsign(null)} />
    </>
  )
}
