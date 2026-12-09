import Link from 'next/link'
import { AlertTriangle, ArrowRight, CheckCheck, ClipboardCheck, FlaskConical, Inbox, PackageCheck, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { RegisterSampleButton } from '@/components/ilcp/samples/master-sample-shared'
import { DueLabel, SampleStatusBadge, SampleSubnav, SectionCard } from '@/components/ilcp/samples/sample-shared'
import { daysUntil, formatDate } from '@/lib/format'
import { SAMPLE_LIFECYCLE, isDisposalDue, isOverdue, isPendingReview, sampleMetrics, samples } from '@/lib/sample-data'

const flow = [
  { label: 'Sample dashboard', href: '/samples' },
  { label: 'Sample register', href: '/samples/register' },
  { label: 'Register new sample', href: '/samples/new' },
  { label: 'Receipt & verification', href: '/samples/SMP-26-0148?tab=details' },
  { label: 'Barcode / QR label', href: '/samples/SMP-26-0148?tab=details' },
  { label: 'Sample storage', href: '/samples/SMP-26-0142?tab=custody' },
  { label: 'Analyst allocation', href: '/samples/SMP-26-0142?tab=testing' },
  { label: 'Testing status', href: '/samples/SMP-26-0139?tab=testing' },
  { label: 'Result entry', href: '/samples/SMP-26-0142?tab=testing' },
  { label: 'Technical / QA review', href: '/samples/SMP-26-0135?tab=results' },
  { label: 'Approval', href: '/samples/SMP-26-0124?tab=results' },
  { label: 'Completion / retention', href: '/samples/SMP-26-0098?tab=custody' },
  { label: 'Disposal record', href: '/samples/SMP-25-0587?tab=custody' },
]

export function SampleDashboard() {
  const m = sampleMetrics()
  const kpis = [
    { label: 'Received', value: m.received, icon: Inbox, view: 'received' },
    { label: 'Under testing', value: m.underTesting, icon: FlaskConical, view: 'testing' },
    { label: 'Pending review', value: m.pendingReview, icon: ClipboardCheck, view: 'review' },
    { label: 'Approved', value: m.approved, icon: CheckCheck, view: 'approved' },
    { label: 'Overdue', value: m.overdue, icon: AlertTriangle, view: 'overdue', tone: 'text-destructive' },
    { label: 'Completed', value: m.completed, icon: PackageCheck, view: 'completed' },
    { label: 'Disposal due', value: m.disposalDue, icon: Trash2, view: 'disposal-due', tone: 'text-warning' },
  ]
  const attention = samples.filter((s) => isOverdue(s) || isPendingReview(s) || isDisposalDue(s) || (s.status === 'Received' && !s.receipt.confirmedAt))
  const max = Math.max(...SAMPLE_LIFECYCLE.map((stage) => samples.filter((s) => s.status === stage).length))

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Sample management' }]}
        eyebrow="Laboratory"
        title="Sample management"
        description="Register, receive, store, test, review, retain and dispose of laboratory samples with full chain of custody."
        actions={
          <>
            <Button variant="outline" render={<Link href="/samples/register" />} nativeButton={false}>
              Open register
            </Button>
            <RegisterSampleButton />
          </>
        }
      />
      <SampleSubnav />
      <DemoNotice>This is a static design preview. Records are fictional and actions do not change any data.</DemoNotice>

      <ul className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-7">
        {kpis.map((kpi) => (
          <li key={kpi.label}>
            <Link
              href={`/samples/register?view=${kpi.view}`}
              className="flex h-full flex-col gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-ring/50 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                {kpi.label}
                <kpi.icon className={kpi.tone ?? 'text-muted-foreground'} size={16} aria-hidden />
              </span>
              <span className={`text-2xl font-semibold tabular-nums ${kpi.tone ?? 'text-foreground'}`}>{kpi.value}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mb-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <SectionCard title="Lifecycle distribution" description="Received → Under Testing → Review → Approved → Completed → Disposed">
          <ul className="flex flex-col gap-3">
            {SAMPLE_LIFECYCLE.map((stage) => {
              const count = samples.filter((s) => s.status === stage).length
              return (
                <li key={stage} className="grid grid-cols-[8rem_1fr_1.5rem] items-center gap-3">
                  <SampleStatusBadge status={stage} />
                  <span className="h-2 overflow-hidden rounded-full bg-muted">
                    <span className="block h-full rounded-full bg-primary" style={{ width: `${(count / max) * 100}%` }} />
                  </span>
                  <span className="text-right text-sm font-medium tabular-nums">{count}</span>
                </li>
              )
            })}
          </ul>
        </SectionCard>

        <SectionCard title="Needs attention" description="Receipts to verify, overdue testing, reviews waiting and retention expiring">
          <ul className="flex flex-col divide-y">
            {attention.map((s) => {
              const note =
                s.status === 'Received' && !s.receipt.confirmedAt
                  ? 'Receipt verification pending'
                  : isOverdue(s)
                    ? null
                    : isPendingReview(s)
                      ? `Awaiting ${s.reviews.find((r) => r.decision === 'Pending')?.stage.toLowerCase() ?? 'review'}`
                      : daysUntil(s.retention.retainedUntil) < 0
                        ? `Retention ended ${formatDate(s.retention.retainedUntil)} · disposal due`
                        : `Retention ends ${formatDate(s.retention.retainedUntil)}`
              return (
                <li key={s.id}>
                  <Link href={`/samples/${s.id}`} className="flex items-center justify-between gap-3 py-2.5 text-sm hover:text-primary">
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate font-medium">
                        <span className="font-mono text-xs">{s.id}</span> · {s.product}
                      </span>
                      <span className="text-xs text-muted-foreground">{note ?? <DueLabel sample={s} />}</span>
                    </span>
                    <SampleStatusBadge status={s.status} />
                  </Link>
                </li>
              )
            })}
          </ul>
        </SectionCard>
      </div>

      <SectionCard title="Sample flow walkthrough" description="Each step opens the screen that demonstrates it on a sample record.">
        <ol className="flex flex-wrap items-center gap-2">
          {flow.map((step, index) => (
            <li key={step.label} className="flex items-center gap-2">
              <Link href={step.href} className="inline-flex items-center gap-2 rounded-md border bg-background px-2.5 py-1.5 text-xs font-medium hover:border-ring/50 hover:bg-accent">
                <span className="grid size-4 place-items-center rounded-full bg-primary text-[10px] text-primary-foreground tabular-nums">{index + 1}</span>
                {step.label}
              </Link>
              {index < flow.length - 1 && <ArrowRight className="size-3.5 text-muted-foreground" aria-hidden />}
            </li>
          ))}
        </ol>
      </SectionCard>
    </>
  )
}
