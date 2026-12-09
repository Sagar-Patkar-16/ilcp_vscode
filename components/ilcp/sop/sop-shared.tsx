'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Sparkles } from 'lucide-react'
import { StatusBadge, type StatusTone } from '@/components/ilcp/status-badge'
import { WorkflowTimeline, type TimelineStep } from '@/components/ilcp/workflow-timeline'
import { cn } from '@/lib/utils'
import { formatDate } from '@/lib/format'
import { SOP_LIFECYCLE, type ReviewDecision, type SignatureStatus, type Sop, type SopSection, type SopStatus, type TrainingStatus } from '@/lib/sop-data'

const statusClasses: Record<SopStatus, string> = {
  Draft: 'border-border bg-muted text-muted-foreground',
  'Under Review': 'border-info/25 bg-info/10 text-info',
  Approved: 'border-primary/25 bg-primary/10 text-primary',
  Issued: 'border-success/25 bg-success/10 text-success',
  'Under Revision': 'border-warning/30 bg-warning/10 text-warning',
  Obsolete: 'border-destructive/25 bg-destructive/10 text-destructive',
}

export function SopStatusBadge({ status }: { status: SopStatus }) {
  return (
    <StatusBadge className={statusClasses[status]}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {status}
    </StatusBadge>
  )
}

const decisionTones: Record<ReviewDecision, StatusTone> = {
  Pending: 'neutral',
  Recommended: 'success',
  'Changes requested': 'warning',
  Rejected: 'danger',
}

export function ReviewDecisionBadge({ decision }: { decision: ReviewDecision }) {
  return <StatusBadge tone={decisionTones[decision]}>{decision}</StatusBadge>
}

const signatureTones: Record<SignatureStatus, StatusTone> = {
  'Not requested': 'neutral',
  'Awaiting signature': 'warning',
  Signed: 'success',
  Declined: 'danger',
}

export function SignatureBadge({ status }: { status: SignatureStatus }) {
  return <StatusBadge tone={signatureTones[status]}>{status}</StatusBadge>
}

const trainingTones: Record<TrainingStatus, StatusTone> = {
  'Not started': 'neutral',
  'In progress': 'info',
  Completed: 'success',
  Overdue: 'danger',
}

export function TrainingBadge({ status }: { status: TrainingStatus }) {
  return <StatusBadge tone={trainingTones[status]}>{status}</StatusBadge>
}

export function ConfigurableTag() {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-dashed border-primary/40 px-1.5 py-px text-[10px] font-medium uppercase tracking-wide text-primary">
      <Sparkles className="size-2.5" aria-hidden />
      Configurable addition
    </span>
  )
}

function stageDate(sop: Sop, status: SopStatus) {
  switch (status) {
    case 'Draft':
      return sop.createdAt
    case 'Under Review':
      return sop.submittedAt
    case 'Approved':
      return sop.approvedAt
    case 'Issued':
      return sop.publishedAt
    case 'Under Revision':
      return sop.revisionStartedAt
    case 'Obsolete':
      return sop.obsolete?.archivedAt
  }
}

export function SopLifecycle({ sop }: { sop: Sop }) {
  const current = SOP_LIFECYCLE.indexOf(sop.status)
  const steps: TimelineStep[] = SOP_LIFECYCLE.map((stage, index) => {
    const date = stageDate(sop, stage)
    const state = index === current ? 'current' : index < current && date ? 'complete' : 'upcoming'
    return { label: stage, state, date: index <= current ? date : undefined }
  })
  return <WorkflowTimeline steps={steps} label={`Lifecycle of ${sop.number}`} />
}

const subnav = [
  { href: '/sop-issuance', label: 'Dashboard' },
  { href: '/sop-issuance/register', label: 'SOP register' },
  { href: '/sop-issuance/new', label: 'Create SOP' },
]

export function SopSubnav() {
  const pathname = usePathname()
  return (
    <nav aria-label="SOP issuance" className="mb-6 flex gap-1 border-b">
      {subnav.map((item) => {
        const active = pathname === item.href
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              '-mb-px border-b-2 px-3 py-2 text-sm font-medium transition-colors',
              active ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground',
            )}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}

export function SopDocumentPreview({
  sop,
  sections = sop.sections,
  version = sop.version,
  highlight,
}: {
  sop: Sop
  sections?: SopSection[]
  version?: string
  highlight?: Set<string>
}) {
  return (
    <figure aria-label={`Preview of ${sop.number} version ${version}`} className="relative overflow-hidden rounded-lg border bg-card shadow-sm">
      {sop.controlledCopy && sop.status !== 'Obsolete' && (
        <span className="absolute right-4 top-4 rotate-6 rounded border-2 border-success/60 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-success">Controlled copy</span>
      )}
      {sop.status === 'Obsolete' && (
        <span className="absolute right-4 top-4 rotate-6 rounded border-2 border-destructive/60 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-destructive">Obsolete</span>
      )}
      <div className="grid grid-cols-2 gap-px border-b bg-border text-xs sm:grid-cols-4">
        {[
          ['Document no.', sop.number],
          ['Version', version],
          ['Effective', sop.effectiveDate ? formatDate(sop.effectiveDate) : 'Not set'],
          ['Page', `1 of ${sop.attachment.pages}`],
        ].map(([label, value]) => (
          <div key={label} className="flex flex-col gap-0.5 bg-muted/40 px-3 py-2">
            <span className="text-muted-foreground">{label}</span>
            <span className="font-medium text-foreground">{value}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-4 px-5 py-5 sm:px-8">
        <div className="flex flex-col gap-1 border-b pb-4 pr-24">
          <span className="text-xs uppercase tracking-wide text-muted-foreground">Standard operating procedure · {sop.department}</span>
          <h3 className="text-base font-semibold text-foreground text-balance">{sop.title}</h3>
        </div>
        {sections.map((section) => (
          <section key={section.heading} className={cn('flex flex-col gap-1 rounded-md', highlight?.has(section.heading) && '-mx-2 bg-warning/10 px-2 py-1.5')}>
            <h4 className="text-sm font-semibold text-foreground">{section.heading}</h4>
            <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{section.body}</p>
          </section>
        ))}
      </div>
      <figcaption className="border-t bg-muted/40 px-5 py-2 text-xs text-muted-foreground">
        {sop.attachment.name} · Rendered preview of page 1
      </figcaption>
    </figure>
  )
}

export function SectionCard({ title, description, action, children, className }: { title: string; description?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn('flex flex-col gap-4 rounded-xl border bg-card p-5', className)}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-sm font-semibold text-foreground">{title}</h2>
          {description && <p className="text-xs text-muted-foreground">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

export function staticNotice(action: string) {
  return `${action} — static preview, no change was saved`
}
