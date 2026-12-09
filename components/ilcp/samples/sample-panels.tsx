'use client'

import { useId, useState } from 'react'
import { toast } from 'sonner'
import { ArrowRight, CheckCircle2, FileText, Printer, Trash2, Upload, UserPlus, ArrowLeftRight, Save, Signature } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { SimpleSelect } from '@/components/ilcp/simple-select'
import { useSampleEsign } from '@/components/ilcp/samples/sample-esign'
import { ESIGN } from '@/lib/esign-catalog'
import {
  AcceptanceBadge,
  CheckBadge,
  DecisionBadge,
  Detail,
  DueLabel,
  ProgressBar,
  ProposedTag,
  SampleLabel,
  SamplePriorityBadge,
  SectionCard,
  TestStatusBadge,
  staticNotice,
} from '@/components/ilcp/samples/sample-shared'
import type { SampleDialog } from '@/components/ilcp/samples/sample-dialogs'
import { daysUntil, formatDate, formatDateTime, formatFileSize } from '@/lib/format'
import { isDisposalDue, testProgress, type ReviewEntry, type Sample } from '@/lib/sample-data'
import Link from 'next/link'
import { getSampleLims, costingTotals, money } from '@/lib/lims-data'
import { masterRefs } from '@/lib/master-sample-data'
import { useSampleMaster } from '@/components/ilcp/samples/master-sample-shared'

type Open = (dialog: SampleDialog) => void

function LimsReferences({ sampleId }: { sampleId: string }) {
  const lims = getSampleLims(sampleId)
  const source = useSampleMaster(sampleId)
  const link = 'text-primary underline-offset-2 hover:underline'
  const masterRow = source && (
    <p className="text-sm">
      <span className="text-muted-foreground">Registered from master sample </span>
      <Link href={`/samples/masters/${source.master.id}`} className={`font-mono text-xs font-medium ${link}`}>
        {`${source.master.id} · Rev ${source.revision}`}
      </Link>
      <span className="text-muted-foreground">{` · ${source.master.name}`}</span>
    </p>
  )
  if (!lims && source) {
    const m = source.master
    const refs = masterRefs(m)
    return (
      <SectionCard title="LIMS references" description="Inherited from the master sample at registration.">
        {masterRow}
        <dl className="grid gap-4 border-t pt-4 sm:grid-cols-3">
          <Detail label="Product material">{refs.material ? `${refs.material.name} (${refs.material.code})` : m.productMaterial}</Detail>
          <Detail label="Specification ID">
            <span className="font-mono text-xs">{m.specificationId}</span>
          </Detail>
          <Detail label="Group name">{refs.groupName}</Detail>
          <Detail label="Business associate">{m.businessAssociate}</Detail>
          <Detail label="Service provider">{m.serviceProvider}</Detail>
          <Detail label="Costing">{refs.costing ? `${refs.costing.id} · ${money(costingTotals(refs.costing).total, refs.costing.currency)}` : '—'}</Detail>
          <Detail label="Test plan">{m.testPlan ? `${m.testPlan.id} · ${m.testPlan.name}` : '—'}</Detail>
          <Detail label="Worksheets">{refs.worksheets.map((w) => w.id).join(', ') || '—'}</Detail>
          <Detail label="COA template">{refs.coa ? `${refs.coa.id} · ${refs.coa.name}` : 'Not required'}</Detail>
        </dl>
      </SectionCard>
    )
  }
  if (!lims) {
    return (
      <SectionCard title="LIMS references">
        <p className="text-sm text-muted-foreground">
          No product material or test plan is linked to this sample yet.{' '}
          <Link href="/samples/planning" className={link}>
            Create a test plan
          </Link>
        </p>
      </SectionCard>
    )
  }
  return (
    <SectionCard title="LIMS references" description="Linked master data, test plans and costing.">
      {masterRow}
      <dl className="grid gap-4 sm:grid-cols-3">
        <Detail label="Product material">{lims.material ? `${lims.material.name} (${lims.material.code})` : lims.productMaterial}</Detail>
        <Detail label="Specification ID">
          <span className="font-mono text-xs">{lims.specificationId}</span>
        </Detail>
        <Detail label="Group name">{lims.groupName}</Detail>
        <Detail label="Business associate">{lims.businessAssociate}</Detail>
        <Detail label="Service provider">{lims.serviceProvider ?? 'None (in-house)'}</Detail>
        <Detail label="Costing">
          {lims.costings.length ? lims.costings.map((c) => `${c.id} · ${money(costingTotals(c).total, c.currency)}`).join(', ') : '—'}
        </Detail>
      </dl>
      <div className="flex flex-col gap-2 border-t pt-4 text-sm">
        <h3 className="font-medium text-foreground">Test plans</h3>
        {lims.plans.length ? (
          <ul className="flex flex-col gap-1">
            {lims.plans.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-2">
                <Link href="/samples/planning?tab=plans" className={`font-mono text-xs ${link}`}>
                  {p.id}
                </Link>
                <span>{p.name}</span>
                <span className="text-muted-foreground">
                  · {p.status} · {lims.assignments.filter((a) => a.planId === p.id).length} assignments
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">No test plan yet.</p>
        )}
      </div>
    </SectionCard>
  )
}

export function DetailsPanel({ sample, open }: { sample: Sample; open: Open }) {
  const uid = useId()
  const [attested, setAttested] = useState(false)
  const { sign, modal } = useSampleEsign()
  const r = sample.receipt
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex min-w-0 flex-col gap-6">
        <SectionCard title="Registration details" description="Source-required fields.">
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Detail label="Sample ID">
              <span className="font-mono text-xs">{sample.id}</span>
            </Detail>
            <Detail label="Sample type">{sample.sampleType}</Detail>
            <Detail label="Batch number">
              <span className="font-mono text-xs">{sample.batchNumber}</span>
            </Detail>
            <Detail label="Received from">{sample.receivedFrom}</Detail>
            <Detail label="Received date">{formatDate(sample.receivedDate)}</Detail>
            <Detail label="Quantity">{`${sample.quantity} ${sample.unit}`}</Detail>
            <Detail label="Storage condition">{sample.storageCondition}</Detail>
            <Detail label="Assigned analyst">{sample.assignedAnalyst ?? 'Not allocated'}</Detail>
            <Detail label="Due date">
              <DueLabel sample={sample} />
            </Detail>
          </dl>
        </SectionCard>

        <LimsReferences sampleId={sample.id} />

        <SectionCard title={<>Additional details <ProposedTag /></>}>
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Detail label="Sample description" className="sm:col-span-2 lg:col-span-3">
              {sample.description}
            </Detail>
            <Detail label="Product / material">{sample.product}</Detail>
            <Detail label="Sampling date">{formatDateTime(sample.samplingDate)}</Detail>
            <Detail label="Receipt date and time">{formatDateTime(sample.receiptDateTime)}</Detail>
            <Detail label="Container count">{sample.containerCount}</Detail>
            <Detail label="Priority">
              <SamplePriorityBadge priority={sample.priority} />
            </Detail>
            <Detail label="Department / site">{`${sample.department} · ${sample.site}`}</Detail>
            <Detail label="Requested by">{sample.requestedBy}</Detail>
            <Detail label="Acceptance status">
              <AcceptanceBadge status={sample.acceptance} />
            </Detail>
            <Detail label="Requested tests" className="sm:col-span-2 lg:col-span-3">
              <ul className="flex flex-wrap gap-1.5">
                {sample.requestedTests.map((t) => (
                  <li key={t} className="rounded-md border bg-muted/50 px-2 py-0.5 text-xs">
                    {t}
                  </li>
                ))}
              </ul>
            </Detail>
            {sample.remarks && (
              <Detail label="Remarks" className="sm:col-span-2 lg:col-span-3">
                {sample.remarks}
              </Detail>
            )}
          </dl>
        </SectionCard>

        <SectionCard
          title="Receipt and verification"
          description={r.confirmedAt ? `Confirmed by ${r.receiver} on ${formatDateTime(r.confirmedAt)}` : 'Receipt has not been confirmed yet.'}
          action={r.confirmedAt ? <span className="inline-flex items-center gap-1.5 text-xs font-medium text-success"><CheckCircle2 className="size-3.5" aria-hidden />Confirmed</span> : undefined}
        >
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Receipt checklist</TableHead>
                  <TableHead className="w-24 text-right">Result</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {r.checklist.map((c) => (
                  <TableRow key={c.item}>
                    <TableCell className="whitespace-normal">{c.item}</TableCell>
                    <TableCell className="text-right">
                      <CheckBadge result={c.result} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <dl className="grid gap-4 sm:grid-cols-2">
            <Detail label="Packaging condition">{r.packagingCondition}</Detail>
            <Detail label="Sample condition">{r.sampleCondition}</Detail>
            <Detail label="Received quantity">{r.receivedQuantity}</Detail>
            <Detail label="Receiver">{r.receiver}</Detail>
            <Detail label="Discrepancy notes" className="sm:col-span-2">
              {r.discrepancyNotes ? <span className="rounded-md border border-warning/30 bg-warning/10 px-2.5 py-1.5 text-foreground">{r.discrepancyNotes}</span> : <span className="text-muted-foreground">No discrepancies recorded</span>}
            </Detail>
          </dl>
          {!r.confirmedAt && (
            <div className="flex flex-col gap-3 rounded-lg border bg-muted/40 p-4">
              <Field orientation="horizontal">
                <Checkbox id={`${uid}-attest`} checked={attested} onCheckedChange={(v) => setAttested(Boolean(v))} />
                <FieldLabel htmlFor={`${uid}-attest`} className="font-normal leading-snug">
                  I have physically verified this sample against the checklist above.
                </FieldLabel>
              </Field>
              <div>
                {modal}
                <Button
                  disabled={!attested}
                  onClick={() =>
                    sign({
                      ...ESIGN.sample.receipt,
                      recordId: sample.id,
                      confirmLabel: 'Sign and confirm',
                      onSigned: () => toast.success(staticNotice(`Receipt of ${sample.id} confirmed`)),
                    })
                  }
                >
                  <CheckCircle2 data-icon="inline-start" />
                  Confirm receipt
                </Button>
              </div>
            </div>
          )}
        </SectionCard>
      </div>

      <aside className="flex flex-col gap-3">
        <SectionCard
          title="Barcode / QR label"
          action={
            <Button size="sm" variant="outline" onClick={() => open('label')}>
              <Printer data-icon="inline-start" />
              Print
            </Button>
          }
        >
          <SampleLabel sample={sample} compact />
          <p className="text-xs text-muted-foreground">QR code and barcode are placeholders.</p>
        </SectionCard>
      </aside>
    </div>
  )
}

export function TestingPanel({ sample, open }: { sample: Sample; open: Open }) {
  const progress = testProgress(sample)
  const editable = sample.status === 'Under Testing'
  const { sign, modal } = useSampleEsign()
  return (
    <div className="flex flex-col gap-6">
      <SectionCard
        title="Analyst allocation"
        action={
          ['Received', 'Under Testing'].includes(sample.status) && (
            <Button size="sm" variant="outline" onClick={() => open('allocate')}>
              <UserPlus data-icon="inline-start" />
              {sample.assignedAnalyst ? 'Reassign' : 'Allocate analyst'}
            </Button>
          )
        }
      >
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_16rem]">
          <dl className="grid gap-4 sm:grid-cols-3">
            <Detail label="Analyst">{sample.assignedAnalyst ?? <span className="text-muted-foreground">Not allocated</span>}</Detail>
            <Detail label="Due date">
              <DueLabel sample={sample} />
            </Detail>
            <Detail label="Priority">
              <SamplePriorityBadge priority={sample.priority} />
            </Detail>
            <Detail label="Assigned by">{sample.allocation?.assignedBy ?? '—'}</Detail>
            <Detail label="Assigned on">{sample.allocation ? formatDateTime(sample.allocation.assignedAt) : '—'}</Detail>
            <Detail label="Requested tests">{sample.requestedTests.length}</Detail>
            {sample.allocation?.notes && (
              <Detail label="Assignment notes" className="sm:col-span-3">
                {sample.allocation.notes}
              </Detail>
            )}
          </dl>
          <ProgressBar done={progress.done} total={progress.total} label="Test progress" />
        </div>
      </SectionCard>

      <SectionCard
        title="Tests and result entry"
        description={editable ? 'Enter results for tests in progress. Values are not calculated or checked against limits.' : 'Results are read-only at this stage.'}
        action={
          editable && (
            <>
              {modal}
              <Button
                size="sm"
                onClick={() =>
                  sign({
                    ...ESIGN.sample.results,
                    recordId: sample.id,
                    confirmLabel: 'Sign and save',
                    onSigned: () => toast.success(staticNotice('Results saved')),
                  })
                }
              >
                <Save data-icon="inline-start" />
                Save results
              </Button>
            </>
          )
        }
      >
        {sample.tests.length === 0 ? (
          <div className="flex flex-col items-start gap-3 rounded-lg border border-dashed p-5 text-sm">
            <p className="text-muted-foreground">No tests have started. Allocate an analyst to create these test records:</p>
            <ul className="flex flex-wrap gap-1.5">
              {sample.requestedTests.map((t) => (
                <li key={t} className="rounded-md border bg-muted/50 px-2 py-0.5 text-xs">
                  {t}
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Test name</TableHead>
                  <TableHead>Method ref.</TableHead>
                  <TableHead>Specification ref.</TableHead>
                  <TableHead>
                    <span className="flex items-center gap-1.5">
                      Limit <ProposedTag />
                    </span>
                  </TableHead>
                  <TableHead>Result</TableHead>
                  <TableHead>Unit</TableHead>
                  <TableHead>Analyst</TableHead>
                  <TableHead>Test date</TableHead>
                  <TableHead>
                    <span className="flex items-center gap-1.5">
                      Status <ProposedTag />
                    </span>
                  </TableHead>
                  <TableHead>Remarks</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sample.tests.map((t) => (
                  <TableRow key={t.name}>
                    <TableCell className="font-medium">
                      <span className="flex flex-col">
                        {t.name}
                        {t.instrument && <span className="text-xs font-normal text-muted-foreground">{t.instrument}</span>}
                      </span>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{t.method}</TableCell>
                    <TableCell className="font-mono text-xs">{t.specification}</TableCell>
                    <TableCell className="min-w-36 whitespace-normal text-xs">{t.limit}</TableCell>
                    <TableCell className="min-w-36">
                      {editable && t.status !== 'Completed' ? (
                        <Input aria-label={`Result for ${t.name}`} placeholder="Enter result" className="h-8" defaultValue={t.result} />
                      ) : t.result ? (
                        <span className="font-medium tabular-nums">{t.result}</span>
                      ) : (
                        <span className="text-muted-foreground">Pending</span>
                      )}
                    </TableCell>
                    <TableCell className="text-xs">{t.unit}</TableCell>
                    <TableCell>{t.analyst}</TableCell>
                    <TableCell>{t.testDate ? formatDate(t.testDate) : '—'}</TableCell>
                    <TableCell>
                      <TestStatusBadge status={t.status} />
                    </TableCell>
                    <TableCell className="min-w-44 whitespace-normal text-xs text-muted-foreground">{t.remarks || '—'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </SectionCard>
    </div>
  )
}

export function CustodyPanel({ sample, open }: { sample: Sample; open: Open }) {
  const ret = sample.retention
  const disp = sample.disposal
  const retentionDays = daysUntil(ret.retainedUntil)
  const eligible = sample.status === 'Disposed' ? 'Disposed' : sample.status === 'Completed' ? (retentionDays <= 0 ? 'Eligible now' : `Eligible in ${retentionDays} days`) : 'Not eligible until completed'
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard title="Storage">
          <dl className="grid gap-4 sm:grid-cols-2">
            <Detail label="Storage location">{sample.storageLocation}</Detail>
            <Detail label="Storage condition">{sample.storageCondition}</Detail>
            <Detail label="Current custodian">{sample.custodian}</Detail>
            <Detail label="Last movement">{sample.custody.length ? formatDateTime(sample.custody.at(-1)!.at) : '—'}</Detail>
          </dl>
        </SectionCard>

        <SectionCard
          title="Retention and disposal"
          action={
            isDisposalDue(sample) && (
              <Button size="sm" variant="destructive" onClick={() => open('disposal')}>
                <Trash2 data-icon="inline-start" />
                Record disposal
              </Button>
            )
          }
        >
          <dl className="grid gap-4 sm:grid-cols-2">
            <Detail label="Retention location">{ret.location}</Detail>
            <Detail label="Retention period">{ret.periodMonths ? `${ret.periodMonths} months` : 'Not retained'}</Detail>
            <Detail label="Retained until">{formatDate(ret.retainedUntil)}</Detail>
            <Detail label="Retained quantity">{ret.quantity}</Detail>
            <Detail label="Disposal eligibility">
              <span className={eligible === 'Eligible now' ? 'font-medium text-warning' : undefined}>{eligible}</span>
            </Detail>
          </dl>
        </SectionCard>
      </div>

      {disp.recordNo && (
        <SectionCard title={`Disposal record ${disp.recordNo}`} description="Signed and closed. This sample no longer exists physically.">
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Detail label="Disposal method">{disp.method}</Detail>
            <Detail label="Disposal date">{disp.date ? formatDateTime(disp.date) : '—'}</Detail>
            <Detail label="Authorised person">{disp.authorizedBy}</Detail>
            <Detail label="Witness">{disp.witness ?? '—'}</Detail>
            {disp.notes && (
              <Detail label="Notes" className="sm:col-span-2 lg:col-span-4">
                {disp.notes}
              </Detail>
            )}
          </dl>
        </SectionCard>
      )}

      <SectionCard
        title="Chain of custody"
        description={`${sample.custody.length} movements recorded`}
        action={
          sample.status !== 'Disposed' && (
            <Button size="sm" variant="outline" onClick={() => open('transfer')}>
              <ArrowLeftRight data-icon="inline-start" />
              Record transfer
            </Button>
          )
        }
      >
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Transfer date / time</TableHead>
                <TableHead>From → to custodian</TableHead>
                <TableHead>Movement</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Condition on transfer</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[...sample.custody].reverse().map((c) => (
                <TableRow key={c.at + c.to}>
                  <TableCell className="whitespace-nowrap">{formatDateTime(c.at)}</TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      {c.from}
                      <ArrowRight className="size-3 text-muted-foreground" aria-label="to" />
                      <span className="font-medium">{c.to}</span>
                    </span>
                  </TableCell>
                  <TableCell className="min-w-48 whitespace-normal text-xs text-muted-foreground">
                    {c.fromLocation} → {c.toLocation}
                  </TableCell>
                  <TableCell className="min-w-36 whitespace-normal">{c.reason}</TableCell>
                  <TableCell className="whitespace-nowrap">{c.quantity}</TableCell>
                  <TableCell className="min-w-36 whitespace-normal text-xs">{c.condition}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </SectionCard>
    </div>
  )
}

export function AttachmentsPanel({ sample }: { sample: Sample }) {
  return (
    <SectionCard
      title="Attachments"
      description={`${sample.attachments.length} files`}
      action={
        <Button size="sm" variant="outline" onClick={() => toast.success(staticNotice('File upload'))}>
          <Upload data-icon="inline-start" />
          Upload
        </Button>
      }
    >
      <ul className="flex flex-col divide-y rounded-lg border">
        {sample.attachments.map((a) => (
          <li key={a.name} className="flex flex-wrap items-center gap-3 px-4 py-3">
            <FileText className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm font-medium text-foreground">{a.name}</span>
              <span className="text-xs text-muted-foreground">
                {a.kind} · {formatFileSize(a.sizeKb)} · {a.uploadedBy}, {formatDateTime(a.uploadedAt)}
              </span>
            </span>
            <Button size="sm" variant="ghost" onClick={() => toast.success(staticNotice(`Preview of ${a.name}`))}>
              View
            </Button>
          </li>
        ))}
      </ul>
    </SectionCard>
  )
}

function ReviewCard({ entries, sample }: { entries: ReviewEntry[]; sample: Sample }) {
  const uid = useId()
  const current = entries.at(-1)!
  const [decision, setDecision] = useState('')
  const { sign, modal } = useSampleEsign()
  const canDecide = sample.status === 'Review' && current.decision === 'Pending' && (current.stage === 'Technical review' || sample.reviews.some((r) => r.stage === 'Technical review' && r.decision === 'Approved'))
  return (
    <SectionCard title={current.stage} action={<DecisionBadge decision={current.decision} />}>
      {modal}
      <dl className="grid gap-4 sm:grid-cols-2">
        <Detail label="Reviewer">{current.reviewer}</Detail>
        <Detail label="Decision date">{current.at ? formatDateTime(current.at) : '—'}</Detail>
        {current.comments && (
          <Detail label="Review comments" className="sm:col-span-2">
            {current.comments}
          </Detail>
        )}
      </dl>
      {canDecide && (
        <form
          className="flex flex-col gap-3 rounded-lg border bg-muted/40 p-4"
          onSubmit={(e) => {
            e.preventDefault()
            const approved = decision === 'Approved'
            sign({
              ...(approved ? ESIGN.sample.reviewApprove : decision === 'Rejected' ? ESIGN.sample.reviewReject : ESIGN.sample.reviewChanges),
              recordId: sample.id,
              activity: `${current.stage}: ${decision.toLowerCase()} sample results`,
              destructive: !approved,
              commentRequired: !approved,
              commentLabel: approved ? 'Review comments' : 'Reason for decision',
              confirmLabel: 'Sign decision',
              onSigned: () => toast.success(staticNotice(`${current.stage}: ${decision} recorded`)),
            })
          }}
        >
          <Field>
            <FieldLabel htmlFor={`${uid}-d`}>Decision</FieldLabel>
            <SimpleSelect id={`${uid}-d`} value={decision} onChange={setDecision} options={['Approved', 'Changes requested', 'Rejected']} placeholder="Select decision" />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${uid}-c`}>Review comments</FieldLabel>
            <Textarea id={`${uid}-c`} rows={2} />
          </Field>
          <div>
            <Button type="submit" disabled={!decision}>
              Submit decision
            </Button>
          </div>
        </form>
      )}
      {entries.length > 1 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-xs font-medium text-muted-foreground">Review history</h3>
          <ol className="flex flex-col gap-2 border-l pl-4">
            {entries.slice(0, -1).map((e) => (
              <li key={e.at} className="flex flex-col gap-0.5 text-sm">
                <span className="flex flex-wrap items-center gap-2">
                  <DecisionBadge decision={e.decision} />
                  <span className="text-xs text-muted-foreground">
                    {e.reviewer} · {e.at ? formatDateTime(e.at) : ''}
                  </span>
                </span>
                {e.comments && <span className="text-pretty text-muted-foreground">{e.comments}</span>}
              </li>
            ))}
          </ol>
        </div>
      )}
    </SectionCard>
  )
}

export function ResultsPanel({ sample }: { sample: Sample }) {
  const { sign, modal } = useSampleEsign()
  const tech = sample.reviews.filter((r) => r.stage === 'Technical review')
  const qa = sample.reviews.filter((r) => r.stage === 'QA review')
  const reviewsDone = sample.reviews.every((r, i, all) => all.findLast((x) => x.stage === r.stage) !== r || r.decision === 'Approved')
  const canApprove = sample.status === 'Review' && sample.approval.decision === 'Pending' && reviewsDone
  const completed = sample.tests.filter((t) => t.result)
  return (
    <div className="flex flex-col gap-6">
      <SectionCard title="Result summary">
        {sample.resultSummary ? <p className="text-sm leading-relaxed text-foreground text-pretty">{sample.resultSummary}</p> : <p className="text-sm text-muted-foreground">No summary yet. It is written when all tests are complete and the sample is submitted for review.</p>}
        {completed.length > 0 && (
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {completed.map((t) => (
              <li key={t.name} className="flex flex-col gap-0.5 rounded-lg border px-3 py-2">
                <span className="text-xs text-muted-foreground">{t.name}</span>
                <span className="text-sm font-medium tabular-nums">
                  {t.result} <span className="text-xs font-normal text-muted-foreground">{t.unit !== '—' && t.unit}</span>
                </span>
                <span className="text-xs text-muted-foreground">Limit: {t.limit}</span>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      <div className="grid gap-6 lg:grid-cols-2">
        {tech.length > 0 && <ReviewCard entries={tech} sample={sample} />}
        {qa.length > 0 && <ReviewCard entries={qa} sample={sample} />}
      </div>

      <SectionCard
        title="Approval"
        action={<DecisionBadge decision={sample.approval.decision} />}
        description={sample.status === 'Received' || sample.status === 'Under Testing' ? 'Available after technical and QA review.' : undefined}
      >
        <dl className="grid gap-4 sm:grid-cols-3">
          <Detail label="Approver">{sample.approval.approver}</Detail>
          <Detail label="Approved on">{sample.approval.at ? formatDateTime(sample.approval.at) : '—'}</Detail>
          <Detail label="Comments">{sample.approval.comments || '—'}</Detail>
        </dl>
        {canApprove && (
          <div>
            <Button
              onClick={() =>
                sign({
                  ...ESIGN.sample.approve,
                  recordId: sample.id,
                  commentLabel: 'Approval comments',
                  confirmLabel: 'Sign and approve',
                  onSigned: () => toast.success(staticNotice(`${sample.id} approved`)),
                })
              }
            >
              <Signature data-icon="inline-start" />
              Approve with e-signature
            </Button>
          </div>
        )}
      </SectionCard>

      {modal}
    </div>
  )
}

export function HistoryPanel({ sample }: { sample: Sample }) {
  const entries = [...sample.history].sort((a, b) => b.at.localeCompare(a.at))
  return (
    <SectionCard title="History" description="Audit trail of every action on this sample.">
      <ol className="flex flex-col">
        {entries.map((h, i) => (
          <li key={h.at + h.action} className="relative flex gap-4 pb-5 last:pb-0">
            {i < entries.length - 1 && <span aria-hidden className="absolute left-[5px] top-4 h-full w-px bg-border" />}
            <span aria-hidden className="mt-1.5 size-2.5 shrink-0 rounded-full border-2 border-primary bg-card" />
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="text-sm font-medium text-foreground">{h.action}</span>
              {h.detail && <span className="text-sm text-muted-foreground text-pretty">{h.detail}</span>}
              <span className="text-xs text-muted-foreground">
                {h.actor} · {formatDateTime(h.at)}
              </span>
            </div>
          </li>
        ))}
      </ol>
    </SectionCard>
  )
}
