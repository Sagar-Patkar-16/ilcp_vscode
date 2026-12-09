'use client'

import Link from 'next/link'
import { ModuleSubnav, StageTimeline, ToneBadge, type StatusTone } from '@/components/ilcp/ops/ops-shared'
import { INV_STAGES, type InvReviewStatus, type InvStage, type InvType, type Investigation } from '@/lib/lab-data'

const typeTones: Record<InvType, StatusTone> = { OOS: 'danger', OOT: 'warning', OOE: 'info', 'Lab deviation': 'neutral' }
const stageTones: Record<InvStage, StatusTone> = { 'Initial assessment': 'neutral', Investigation: 'info', 'Evidence review': 'info', 'Root cause': 'warning', 'QA review': 'warning', Closed: 'success' }
const reviewTones: Record<InvReviewStatus, StatusTone> = { 'Not submitted': 'neutral', 'Under QA review': 'info', Returned: 'danger', Approved: 'success' }

export const InvTypeBadge = ({ type }: { type: InvType }) => <ToneBadge value={type} tones={typeTones} />
export const InvStageBadge = ({ stage }: { stage: InvStage }) => <ToneBadge value={stage} tones={stageTones} />
export const InvReviewBadge = ({ status }: { status: InvReviewStatus }) => <ToneBadge value={status} tones={reviewTones} />

export function LabSubnav() {
  return (
    <ModuleSubnav
      label="Laboratory investigations"
      items={[
        { href: '/lab-investigations', label: 'Dashboard' },
        { href: '/lab-investigations/register', label: 'All investigations' },
        { href: '/lab-investigations/oos', label: 'OOS' },
        { href: '/lab-investigations/oot', label: 'OOT' },
        { href: '/lab-investigations/ooe', label: 'OOE' },
        { href: '/lab-investigations/deviations', label: 'Lab deviations' },
        { href: '/lab-investigations/new', label: 'New investigation' },
      ]}
    />
  )
}

export function InvLifecycle({ inv }: { inv: Investigation }) {
  return <StageTimeline stages={INV_STAGES} current={INV_STAGES.indexOf(inv.stage)} label={`Lifecycle for ${inv.id}`} />
}

export function InvLink({ id }: { id: string }) {
  return (
    <Link href={`/lab-investigations/${id}`} className="font-mono text-xs font-medium text-primary underline-offset-4 hover:underline">
      {id}
    </Link>
  )
}
