'use client'

import { useState } from 'react'
import { notFound } from 'next/navigation'
import { toast } from 'sonner'
import { CheckCircle2, ClipboardCheck, FileX2, FlaskConical, PackageCheck, QrCode, Trash2, UserPlus, Warehouse } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { useSampleEsign } from '@/components/ilcp/samples/sample-esign'
import { ESIGN } from '@/lib/esign-catalog'
import { Detail, ProgressBar, SampleIdentityPanel, SampleLabel, SampleLifecycle, SectionCard, staticNotice } from '@/components/ilcp/samples/sample-shared'
import { SampleDialogs, type SampleDialog } from '@/components/ilcp/samples/sample-dialogs'
import { ExistingSystemPanel } from '@/components/ilcp/samples/sample-existing-system'
import { AttachmentsPanel, CustodyPanel, DetailsPanel, HistoryPanel, ResultsPanel, TestingPanel } from '@/components/ilcp/samples/sample-panels'
import { formatDateTime } from '@/lib/format'
import { useMasterStore } from '@/lib/master-sample-store'
import { getSample, isDisposalDue, isOverdue, testProgress, type Sample } from '@/lib/sample-data'

const TABS = ['overview', 'details', 'existing', 'testing', 'custody', 'attachments', 'results', 'history'] as const
type Tab = (typeof TABS)[number]

function nextStep(sample: Sample): { title: string; body: string; tab: Tab; label: string; icon: typeof CheckCircle2; dialog?: SampleDialog; complete?: boolean } {
  switch (sample.status) {
    case 'Received':
      return sample.receipt.confirmedAt
        ? { title: 'Allocate an analyst', body: 'Receipt is verified. Assign an analyst to start testing.', tab: 'testing', label: 'Allocate analyst', icon: UserPlus, dialog: 'allocate' }
        : { title: 'Verify receipt', body: 'Complete the receipt checklist and confirm the sample was received in acceptable condition.', tab: 'details', label: 'Verify receipt', icon: CheckCircle2 }
    case 'Under Testing':
      return { title: 'Complete testing', body: `${testProgress(sample).done} of ${testProgress(sample).total} tests have results. Enter the remaining results.`, tab: 'testing', label: 'Enter results', icon: FlaskConical }
    case 'Review': {
      const pending = sample.reviews.find((r) => r.decision === 'Pending')
      return { title: pending ? `Awaiting ${pending.stage.toLowerCase()}` : 'Awaiting approval', body: pending ? `${pending.reviewer} needs to review the results.` : 'Reviews are complete. The approver can sign.', tab: 'results', label: 'Open review', icon: ClipboardCheck }
    }
    case 'Approved':
      return { title: 'Complete and retain', body: 'Results are approved. Move the balance quantity to retention and close the sample.', tab: 'custody', label: 'Mark completed', icon: PackageCheck, complete: true }
    case 'Completed':
      return isDisposalDue(sample)
        ? { title: 'Disposal due', body: 'The retention period has ended or ends within 30 days. Record the disposal.', tab: 'custody', label: 'Record disposal', icon: Trash2, dialog: 'disposal' }
        : { title: 'In retention', body: 'The sample is held in retention until the retention period ends.', tab: 'custody', label: 'View retention', icon: Warehouse }
    case 'Disposed':
      return { title: 'Lifecycle closed', body: 'The sample has been disposed and the record is closed.', tab: 'custody', label: 'View disposal record', icon: FileX2 }
  }
}

export function SampleDetail({ id, initialTab }: { id: string; initialTab?: string }) {
  const registered = useMasterStore((s) => s.registered.find((x) => x.id === id))
  const sample = getSample(id) ?? registered
  const [tab, setTab] = useState<Tab>(TABS.includes(initialTab as Tab) ? (initialTab as Tab) : 'overview')
  const [dialog, setDialog] = useState<SampleDialog>(null)
  const { sign, modal } = useSampleEsign()
  if (!sample) notFound()

  const step = nextStep(sample)
  const act = () => {
    if (step.dialog) setDialog(step.dialog)
    else if (step.complete)
      sign({
        ...ESIGN.sample.complete,
        recordId: sample.id,
        activity: `Complete sample – move ${sample.retention.quantity} to ${sample.retention.location} for ${sample.retention.periodMonths} months`,
        confirmLabel: 'Sign and complete',
        onSigned: () => toast.success(staticNotice(`${sample.id} completed and moved to retention`)),
      })
    else setTab(step.tab)
  }

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Sample management', href: '/samples' }, { label: 'Sample register', href: '/samples/register' }, { label: sample.id }]}
        eyebrow={`${sample.sampleType} · ${sample.department}`}
        title={sample.product}
        meta={
          <>
            <span className="font-mono text-xs text-muted-foreground">{sample.id}</span>
            <span className="text-xs text-muted-foreground">Batch {sample.batchNumber}</span>
            {isOverdue(sample) && <span className="text-xs font-medium text-destructive">Overdue</span>}
          </>
        }
        actions={
          <>
            <Button variant="outline" onClick={() => setDialog('label')}>
              <QrCode data-icon="inline-start" />
              Label
            </Button>
            <Button variant={sample.status === 'Disposed' ? 'outline' : 'default'} onClick={act}>
              <step.icon data-icon="inline-start" />
              {step.label}
            </Button>
          </>
        }
      />
      <DemoNotice>Static preview with mock records. Actions show a confirmation only; nothing is saved.</DemoNotice>

      <SampleIdentityPanel sample={sample} />

      <SectionCard title="Lifecycle" className="mb-6">
        <SampleLifecycle sample={sample} />
      </SectionCard>

      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)} className="min-w-0">
        <TabsList className="max-w-full overflow-x-auto">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="details">Sample details</TabsTrigger>
          <TabsTrigger value="existing">Existing system / current state</TabsTrigger>
          <TabsTrigger value="testing">Testing ({sample.tests.length || sample.requestedTests.length})</TabsTrigger>
          <TabsTrigger value="custody">Chain of custody</TabsTrigger>
          <TabsTrigger value="attachments">Attachments ({sample.attachments.length})</TabsTrigger>
          <TabsTrigger value="results">Results</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="mt-4">
          <Overview sample={sample} step={step} act={act} go={setTab} />
        </TabsContent>
        <TabsContent value="details" className="mt-4">
          <DetailsPanel sample={sample} open={setDialog} />
        </TabsContent>
        <TabsContent value="existing" className="mt-4">
          <ExistingSystemPanel sample={sample} />
        </TabsContent>
        <TabsContent value="testing" className="mt-4">
          <TestingPanel sample={sample} open={setDialog} />
        </TabsContent>
        <TabsContent value="custody" className="mt-4">
          <CustodyPanel sample={sample} open={setDialog} />
        </TabsContent>
        <TabsContent value="attachments" className="mt-4">
          <AttachmentsPanel sample={sample} />
        </TabsContent>
        <TabsContent value="results" className="mt-4">
          <ResultsPanel sample={sample} />
        </TabsContent>
        <TabsContent value="history" className="mt-4">
          <HistoryPanel sample={sample} />
        </TabsContent>
      </Tabs>

      <SampleDialogs sample={sample} open={dialog} onOpenChange={setDialog} />
      {modal}
    </>
  )
}

function Overview({ sample, step, act, go }: { sample: Sample; step: ReturnType<typeof nextStep>; act: () => void; go: (tab: Tab) => void }) {
  const progress = testProgress(sample)
  const recent = [...sample.history].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 5)
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex min-w-0 flex-col gap-6">
        <section aria-label="Next step" className="flex flex-col gap-3 rounded-xl border border-primary/25 bg-primary/5 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <step.icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
            <div className="flex flex-col gap-0.5">
              <h2 className="text-sm font-semibold text-foreground">{step.title}</h2>
              <p className="text-sm text-muted-foreground text-pretty">{step.body}</p>
            </div>
          </div>
          <Button size="sm" variant="outline" className="shrink-0 bg-card" onClick={act}>
            {step.label}
          </Button>
        </section>

        <SectionCard title="Request">
          <dl className="grid gap-4 sm:grid-cols-3">
            <Detail label="Received from">{sample.receivedFrom}</Detail>
            <Detail label="Requested by">{sample.requestedBy}</Detail>
            <Detail label="Department / site">{`${sample.department} · ${sample.site}`}</Detail>
            <Detail label="Received">{formatDateTime(sample.receiptDateTime)}</Detail>
            <Detail label="Receipt">{sample.receipt.confirmedAt ? `Verified by ${sample.receipt.receiver}` : 'Not verified'}</Detail>
            <Detail label="Custodian">{sample.custodian}</Detail>
          </dl>
        </SectionCard>

        <SectionCard
          title="Testing"
          action={
            <Button variant="link" size="sm" className="h-auto p-0" onClick={() => go('testing')}>
              View tests
            </Button>
          }
        >
          <ProgressBar done={progress.done} total={progress.total} label="Test progress" />
          <ul className="flex flex-wrap gap-1.5">
            {sample.requestedTests.map((t) => (
              <li key={t} className="rounded-md border bg-muted/50 px-2 py-0.5 text-xs">
                {t}
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard
          title="Results and review"
          action={
            <Button variant="link" size="sm" className="h-auto p-0" onClick={() => go('results')}>
              View results
            </Button>
          }
        >
          <p className="text-sm text-pretty text-muted-foreground">{sample.resultSummary || 'No results summary yet.'}</p>
          <ul className="flex flex-col divide-y text-sm">
            {[...sample.reviews.filter((r, i, all) => all.findLast((x) => x.stage === r.stage) === r), { stage: 'Approval', reviewer: sample.approval.approver, decision: sample.approval.decision }].map((r) => (
              <li key={r.stage} className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0">
                <span className="flex flex-col">
                  <span className="font-medium text-foreground">{r.stage}</span>
                  <span className="text-xs text-muted-foreground">{r.reviewer}</span>
                </span>
                <span className="text-xs font-medium text-muted-foreground">{r.decision}</span>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>

      <div className="flex flex-col gap-6">
        <SectionCard title="Label">
          <SampleLabel sample={sample} compact />
        </SectionCard>
        <SectionCard
          title="Recent activity"
          action={
            <Button variant="link" size="sm" className="h-auto p-0" onClick={() => go('history')}>
              All history
            </Button>
          }
        >
          <ul className="flex flex-col gap-3 text-sm">
            {recent.map((h) => (
              <li key={h.at + h.action} className="flex flex-col gap-0.5">
                <span className="font-medium text-foreground">{h.action}</span>
                <span className="text-xs text-muted-foreground">
                  {h.actor} · {formatDateTime(h.at)}
                </span>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>
    </div>
  )
}
