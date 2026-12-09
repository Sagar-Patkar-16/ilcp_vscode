'use client'

import Link from 'next/link'
import { ModuleSubnav, StageTimeline, ToneBadge, type StatusTone } from '@/components/ilcp/ops/ops-shared'
import { COLUMN_STAGES, type Column, type ColumnStatus, type PerfResult, type QualificationStatus } from '@/lib/column-data'

const statusTones: Record<ColumnStatus, StatusTone> = {
  Registered: 'neutral',
  'Under qualification': 'info',
  'In use': 'success',
  Maintenance: 'warning',
  Quarantined: 'danger',
  Retired: 'neutral',
}
const qualTones: Record<QualificationStatus, StatusTone> = { Pending: 'info', Qualified: 'success', 'Requalification due': 'warning', Failed: 'danger' }
const perfTones: Record<PerfResult, StatusTone> = { Pass: 'success', Marginal: 'warning', Fail: 'danger' }

export const ColumnStatusBadge = ({ status }: { status: ColumnStatus }) => <ToneBadge value={status} tones={statusTones} />
export const ColumnQualBadge = ({ status }: { status: QualificationStatus }) => <ToneBadge value={status} tones={qualTones} />
export const PerfBadge = ({ result }: { result: PerfResult }) => <ToneBadge value={result} tones={perfTones} />

export function ColumnSubnav() {
  return (
    <ModuleSubnav
      label="Column management"
      items={[
        { href: '/columns', label: 'Dashboard' },
        { href: '/columns/register', label: 'Column register' },
        { href: '/columns/alerts', label: 'Expiry & alerts' },
        { href: '/columns/new', label: 'Register column' },
      ]}
    />
  )
}

export function ColumnLifecycle({ column }: { column: Column }) {
  const dates = [column.purchaseDate, column.qualifications[0]?.date, column.installDate, column.maintenance.at(-1)?.date, column.retirement?.date]
  return <StageTimeline stages={COLUMN_STAGES} current={column.stage} dates={dates} terminated={column.status === 'Quarantined'} label={`Lifecycle for ${column.id}`} />
}

export function ColumnLink({ id }: { id: string }) {
  return (
    <Link href={`/columns/${id}`} className="font-mono text-xs font-medium text-primary underline-offset-4 hover:underline">
      {id}
    </Link>
  )
}

export function AssetLink({ id }: { id?: string }) {
  if (!id) return <span className="text-sm text-muted-foreground">Not mounted</span>
  return (
    <Link href={`/assets/${id}`} className="font-mono text-xs font-medium text-primary underline-offset-4 hover:underline">
      {id}
    </Link>
  )
}
