import Link from 'next/link'
import { AlertTriangle, ArrowRight, CalendarClock, FileCheck2, FilePen, FileStack, FileX2, Hourglass, Plus, Signature } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { SectionCard, SopStatusBadge, SopSubnav } from '@/components/ilcp/sop/sop-shared'
import { formatDate, daysUntil } from '@/lib/format'
import { SOP_LIFECYCLE, isPendingApproval, reviewTiming, sopMetrics, sops } from '@/lib/sop-data'

const flow = [
  { label: 'SOP dashboard', href: '/sop-issuance' },
  { label: 'SOP register', href: '/sop-issuance/register' },
  { label: 'Create SOP', href: '/sop-issuance/new' },
  { label: 'SOP detail', href: '/sop-issuance/SOP-WH-005' },
  { label: 'Submit for review', href: '/sop-issuance/SOP-WH-005' },
  { label: 'Review details', href: '/sop-issuance/SOP-QC-014?tab=review' },
  { label: 'Approval screen', href: '/sop-issuance/SOP-PR-022?tab=approval' },
  { label: 'E-signature dialog', href: '/sop-issuance/SOP-PR-022?tab=approval' },
  { label: 'Issue / publish', href: '/sop-issuance/SOP-MB-007?tab=issuance' },
  { label: 'Training assignment', href: '/sop-issuance/SOP-QA-042?tab=issuance' },
  { label: 'Revision history', href: '/sop-issuance/SOP-EN-031?tab=revisions' },
  { label: 'Obsolete / archive', href: '/sop-issuance/SOP-QA-018?tab=obsolete' },
]

export function SopDashboard() {
  const m = sopMetrics()
  const kpis = [
    { label: 'Total SOPs', value: m.total, icon: FileStack, view: '' },
    { label: 'Effective SOPs', value: m.effective, icon: FileCheck2, view: 'effective' },
    { label: 'Drafts', value: m.drafts, icon: FilePen, view: 'drafts' },
    { label: 'Pending review', value: m.pendingReview, icon: Hourglass, view: 'pending-review' },
    { label: 'Pending approval', value: m.pendingApproval, icon: Signature, view: 'pending-approval' },
    { label: 'Due for review', value: m.dueForReview, icon: CalendarClock, view: 'due', tone: 'text-warning' },
    { label: 'Overdue', value: m.overdue, icon: AlertTriangle, view: 'overdue', tone: 'text-destructive' },
    { label: 'Obsolete', value: m.obsolete, icon: FileX2, view: 'obsolete' },
  ]
  const attention = sops.filter((s) => reviewTiming(s) || isPendingApproval(s) || s.status === 'Approved')
  const max = Math.max(...SOP_LIFECYCLE.map((stage) => sops.filter((s) => s.status === stage).length))

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'SOP issuance' }]}
        eyebrow="Document control"
        title="SOP issuance"
        description="Author, review, approve, issue and retire standard operating procedures, with controlled copies and training acknowledgement."
        actions={
          <>
            <Button variant="outline" render={<Link href="/sop-issuance/register" />} nativeButton={false}>
              Open register
            </Button>
            <Button render={<Link href="/sop-issuance/new" />} nativeButton={false}>
              <Plus data-icon="inline-start" />
              Create SOP
            </Button>
          </>
        }
      />
      <SopSubnav />
      <DemoNotice>This is a static design preview. Records are fictional and actions do not change any data.</DemoNotice>

      <ul className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {kpis.map((kpi) => (
          <li key={kpi.label}>
            <Link
              href={kpi.view ? `/sop-issuance/register?view=${kpi.view}` : '/sop-issuance/register'}
              className="flex h-full flex-col gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-ring/50 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex items-center justify-between text-xs text-muted-foreground">
                {kpi.label}
                <kpi.icon className={kpi.tone ?? 'text-muted-foreground'} size={16} aria-hidden />
              </span>
              <span className={`text-2xl font-semibold tabular-nums ${kpi.tone ?? 'text-foreground'}`}>{kpi.value}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mb-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <SectionCard title="Lifecycle distribution" description="Draft → Under Review → Approved → Issued → Under Revision → Obsolete">
          <ul className="flex flex-col gap-3">
            {SOP_LIFECYCLE.map((stage) => {
              const count = sops.filter((s) => s.status === stage).length
              return (
                <li key={stage} className="grid grid-cols-[8.5rem_1fr_1.5rem] items-center gap-3">
                  <SopStatusBadge status={stage} />
                  <span className="h-2 overflow-hidden rounded-full bg-muted">
                    <span className="block h-full rounded-full bg-primary" style={{ width: `${(count / max) * 100}%` }} />
                  </span>
                  <span className="text-right text-sm font-medium tabular-nums">{count}</span>
                </li>
              )
            })}
          </ul>
        </SectionCard>

        <SectionCard title="Needs attention" description="Periodic reviews, approvals and issuance waiting on action">
          <ul className="flex flex-col divide-y">
            {attention.map((sop) => {
              const timing = reviewTiming(sop)
              const note = isPendingApproval(sop)
                ? 'Awaiting approver e-signature'
                : sop.status === 'Approved'
                  ? 'Approved · ready to issue'
                  : timing === 'overdue'
                    ? `Review overdue by ${-daysUntil(sop.reviewDate)} days`
                    : `Review due ${formatDate(sop.reviewDate)}`
              return (
                <li key={sop.id}>
                  <Link href={`/sop-issuance/${sop.id}`} className="flex items-center justify-between gap-3 py-2.5 text-sm hover:text-primary">
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate font-medium">
                        {sop.number} · {sop.title}
                      </span>
                      <span className={`text-xs ${timing === 'overdue' ? 'text-destructive' : 'text-muted-foreground'}`}>{note}</span>
                    </span>
                    <SopStatusBadge status={sop.status} />
                  </Link>
                </li>
              )
            })}
          </ul>
        </SectionCard>
      </div>

      <SectionCard title="Issuance flow walkthrough" description="Each step opens the screen that demonstrates it on a sample record.">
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
