'use client'

import Link from 'next/link'
import { ModuleSubnav, StageTimeline, ToneBadge, type StatusTone } from '@/components/ilcp/ops/ops-shared'
import { VENDOR_STAGES, type ApprovalStatus, type AssessmentStatus, type QualificationStatus, type RiskLevel, type Vendor } from '@/lib/vendor-data'
import { cn } from '@/lib/utils'

const approvalTones: Record<ApprovalStatus, StatusTone> = {
  Approved: 'success',
  'Conditionally approved': 'warning',
  'Pending approval': 'info',
  'Under assessment': 'info',
  Suspended: 'danger',
  Disqualified: 'danger',
}
const qualificationTones: Record<QualificationStatus, StatusTone> = { Qualified: 'success', 'In qualification': 'info', 'Requalification due': 'warning', 'Not qualified': 'neutral' }
const assessmentTones: Record<AssessmentStatus, StatusTone> = { 'Not started': 'neutral', 'In progress': 'info', Completed: 'success', Rejected: 'danger' }
const riskTones: Record<RiskLevel, StatusTone> = { Low: 'success', Medium: 'warning', High: 'danger' }

export const ApprovalBadge = ({ status }: { status: ApprovalStatus }) => <ToneBadge value={status} tones={approvalTones} />
export const QualificationBadge = ({ status }: { status: QualificationStatus }) => <ToneBadge value={status} tones={qualificationTones} />
export const AssessmentBadge = ({ status }: { status: AssessmentStatus }) => <ToneBadge value={status} tones={assessmentTones} />
export const RiskBadge = ({ level }: { level: RiskLevel }) => <ToneBadge value={level} tones={riskTones} />

export function VendorSubnav() {
  return (
    <ModuleSubnav
      label="Vendor management"
      items={[
        { href: '/vendors', label: 'Dashboard' },
        { href: '/vendors/register', label: 'Vendor register' },
        { href: '/vendors/avl', label: 'Approved vendor list' },
        { href: '/vendors/risk', label: 'Risk summary' },
        { href: '/vendors/requalification', label: 'Requalification & audits' },
        { href: '/vendors/new', label: 'Vendor request' },
      ]}
    />
  )
}

export function VendorLifecycle({ vendor: v }: { vendor: Vendor }) {
  const initial = v.reviews.find((r) => r.type === 'Initial approval')?.date
  const lastAudit = v.audits.find((a) => a.status === 'Completed')?.date
  const checklistDone = v.checklist.filter((c) => c.date).map((c) => c.date as string).sort().at(-1)
  const dates = [v.requestedOn, v.assessment.date, checklistDone, initial, lastAudit, v.lastReview]
  return <StageTimeline stages={VENDOR_STAGES} current={v.stage} dates={dates} terminated={v.approvalStatus === 'Suspended' || v.approvalStatus === 'Disqualified'} label={`Qualification lifecycle for ${v.name}`} />
}

export function VendorIdLink({ id, tab }: { id: string; tab?: string }) {
  return (
    <Link href={`/vendors/${id}${tab ? `?tab=${tab}` : ''}`} className="font-mono text-xs font-medium text-primary underline-offset-4 hover:underline">
      {id}
    </Link>
  )
}

export function RiskMeter({ score, level, compact }: { score: number; level: RiskLevel; compact?: boolean }) {
  return (
    <span className={cn('flex flex-col gap-1', compact ? 'min-w-24' : 'w-full')}>
      <span className="flex items-baseline justify-between gap-2 text-xs">
        <span className={cn('font-medium tabular-nums', level === 'High' ? 'text-destructive' : level === 'Medium' ? 'text-warning' : 'text-success')}>{score} / 100</span>
        {!compact && <span className="text-muted-foreground">{level} risk</span>}
      </span>
      <span className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
        <span className={cn('block h-full rounded-full', level === 'High' ? 'bg-destructive' : level === 'Medium' ? 'bg-warning' : 'bg-success')} style={{ width: `${Math.max(score, 4)}%` }} />
      </span>
    </span>
  )
}

export function SupplyChips({ items, max }: { items: string[]; max?: number }) {
  const shown = max ? items.slice(0, max) : items
  return (
    <span className="flex flex-wrap gap-1">
      {shown.map((s) => (
        <span key={s} className="rounded-md bg-muted px-1.5 py-0.5 text-xs">
          {s}
        </span>
      ))}
      {max && items.length > max && <span className="text-xs text-muted-foreground">+{items.length - max}</span>}
    </span>
  )
}
