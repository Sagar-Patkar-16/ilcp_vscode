'use client'

import Link from 'next/link'
import { ModuleSubnav, StageTimeline, ToneBadge, type StatusTone } from '@/components/ilcp/ops/ops-shared'
import { ASSET_STAGES, type Asset, type AssetQualStatus, type BreakdownStatus, type LifecycleStatus } from '@/lib/asset-data'

const lifecycleTones: Record<LifecycleStatus, StatusTone> = {
  Procured: 'neutral',
  Installed: 'info',
  'In qualification': 'info',
  'In service': 'success',
  'Under maintenance': 'warning',
  Breakdown: 'danger',
  Retired: 'neutral',
}
const qualTones: Record<AssetQualStatus, StatusTone> = { Qualified: 'success', 'IQ/OQ in progress': 'info', 'PQ pending': 'info', 'Requalification due': 'warning', 'Not qualified': 'neutral' }
const breakdownTones: Record<BreakdownStatus, StatusTone> = { None: 'success', Open: 'danger', 'Under repair': 'danger', Resolved: 'neutral' }

export const LifecycleBadge = ({ status }: { status: LifecycleStatus }) => <ToneBadge value={status} tones={lifecycleTones} />
export const AssetQualBadge = ({ status }: { status: AssetQualStatus }) => <ToneBadge value={status} tones={qualTones} />
export const BreakdownBadge = ({ status }: { status: BreakdownStatus }) => <ToneBadge value={status === 'None' ? 'None' : status} tones={breakdownTones} />

export function AssetSubnav() {
  return (
    <ModuleSubnav
      label="Asset management"
      items={[
        { href: '/assets', label: 'Dashboard' },
        { href: '/assets/register', label: 'Equipment register' },
        { href: '/assets/schedule', label: 'Calibration & maintenance' },
        { href: '/assets/breakdowns', label: 'Breakdowns' },
        { href: '/assets/amc', label: 'AMC tracking' },
        { href: '/assets/new', label: 'Register equipment' },
      ]}
    />
  )
}

export function AssetLifecycle({ asset: a }: { asset: Asset }) {
  const qualDone = a.qualification.filter((q) => q.result === 'Pass' && q.date).map((q) => q.date as string).sort().at(-1)
  const lastService = [...a.calibrations.map((c) => c.date), ...a.maintenance.filter((m) => m.status === 'Completed').map((m) => m.date)].sort().at(-1)
  const dates = [a.procurement.date, a.installation?.date, a.stage >= 2 ? qualDone : undefined, a.stage >= 3 ? lastService : undefined, a.retirement?.date]
  return <StageTimeline stages={ASSET_STAGES} current={a.stage} dates={dates} label={`Equipment lifecycle for ${a.id}`} />
}

export function AssetIdLink({ id, tab }: { id: string; tab?: string }) {
  return (
    <Link href={`/assets/${id}${tab ? `?tab=${tab}` : ''}`} className="font-mono text-xs font-medium text-primary underline-offset-4 hover:underline">
      {id}
    </Link>
  )
}
