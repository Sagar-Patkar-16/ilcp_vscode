'use client'

import Link from 'next/link'
import { cn } from '@/lib/utils'
import { ModuleSubnav, StageTimeline, ToneBadge, type StatusTone } from '@/components/ilcp/ops/ops-shared'
import { ALCOA_ALERT, ALCOA_TARGET, FINDING_STATUSES, type DiFinding, type FindingStatus, type ReviewStatus, type RiskLevel } from '@/lib/di-data'

const riskTones: Record<RiskLevel, StatusTone> = { High: 'danger', Medium: 'warning', Low: 'neutral' }
const reviewTones: Record<ReviewStatus, StatusTone> = { Pending: 'neutral', 'In review': 'info', Reviewed: 'success', 'Finding raised': 'danger' }
const findingTones: Record<FindingStatus, StatusTone> = { Open: 'danger', Remediation: 'warning', Verification: 'info', Closed: 'success' }

export const RiskBadge = ({ value }: { value: RiskLevel }) => <ToneBadge value={value} tones={riskTones} />
export const ReviewStatusBadge = ({ status }: { status: ReviewStatus }) => <ToneBadge value={status} tones={reviewTones} />
export const FindingStatusBadge = ({ status }: { status: FindingStatus }) => <ToneBadge value={status} tones={findingTones} />

export function DiSubnav() {
  return (
    <ModuleSubnav
      label="Data integrity"
      items={[
        { href: '/data-integrity', label: 'Dashboard' },
        { href: '/data-integrity/alcoa', label: 'ALCOA+ monitoring' },
        { href: '/data-integrity/audit-trail', label: 'Audit trail review' },
        { href: '/data-integrity/access', label: 'Access review' },
        { href: '/data-integrity/records', label: 'Electronic records' },
        { href: '/data-integrity/findings', label: 'Findings' },
        { href: '/data-integrity/summary', label: 'Review summary' },
        { href: '/data-integrity/new', label: 'Log review' },
      ]}
    />
  )
}

export function FindingLifecycle({ finding: f }: { finding: DiFinding }) {
  return <StageTimeline stages={FINDING_STATUSES} current={FINDING_STATUSES.indexOf(f.status)} label={`Lifecycle for ${f.id}`} />
}

export function scoreTone(v: number) {
  return v >= ALCOA_TARGET ? 'good' : v >= ALCOA_ALERT ? 'watch' : 'poor'
}

const heat = {
  good: 'bg-success/10 text-success',
  watch: 'bg-warning/15 text-warning',
  poor: 'bg-destructive/15 text-destructive font-semibold',
}
const heatLabel = { good: 'meets target', watch: 'below target', poor: 'below alert level' }

export function HeatCell({ value, className }: { value: number; className?: string }) {
  const t = scoreTone(value)
  return (
    <span className={cn('flex h-9 min-w-12 items-center justify-center rounded text-xs tabular-nums', heat[t], className)}>
      {value}
      <span className="sr-only"> ({heatLabel[t]})</span>
    </span>
  )
}

export function HeatLegend() {
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
      <li className="inline-flex items-center gap-1.5">
        <span className={cn('size-3 rounded-sm', heat.good)} aria-hidden />
        {`≥ ${ALCOA_TARGET} meets target`}
      </li>
      <li className="inline-flex items-center gap-1.5">
        <span className={cn('size-3 rounded-sm', heat.watch)} aria-hidden />
        {`${ALCOA_ALERT}–${ALCOA_TARGET - 1} below target`}
      </li>
      <li className="inline-flex items-center gap-1.5">
        <span className={cn('size-3 rounded-sm', heat.poor)} aria-hidden />
        {`< ${ALCOA_ALERT} below alert level`}
      </li>
    </ul>
  )
}

export function FindingLink({ id }: { id: string }) {
  return (
    <Link href={`/data-integrity/findings/${id}`} className="font-mono text-xs font-medium text-primary underline-offset-4 hover:underline">
      {id}
    </Link>
  )
}
