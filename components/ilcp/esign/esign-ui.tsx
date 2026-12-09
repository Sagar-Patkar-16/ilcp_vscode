'use client'

import { ShieldAlert } from 'lucide-react'
import { ModuleSubnav, ToneBadge, type StatusTone } from '@/components/ilcp/ops/ops-shared'
import type { RequestStatus, SignatureMeaning, StepStatus } from '@/lib/esign-data'

export function EsignSubnav() {
  return (
    <ModuleSubnav
      label="E-signature sections"
      items={[
        { href: '/e-signatures', label: 'Signature requests' },
        { href: '/e-signatures/history', label: 'Signature history' },
      ]}
    />
  )
}

const requestTones: Record<RequestStatus, StatusTone> = { 'Pending my signature': 'warning', 'Awaiting others': 'info', Completed: 'success', Rejected: 'danger' }
const stepTones: Record<StepStatus, StatusTone> = { Signed: 'success', Pending: 'warning', Waiting: 'neutral', Rejected: 'danger' }
const meaningTones: Record<SignatureMeaning, StatusTone> = { Approved: 'success', Reviewed: 'info', Authored: 'neutral', Verified: 'info', Rejected: 'danger' }

export const RequestStatusBadge = ({ status }: { status: RequestStatus }) => <ToneBadge value={status} tones={requestTones} />
export const StepStatusBadge = ({ status }: { status: StepStatus }) => <ToneBadge value={status} tones={stepTones} />
export const MeaningBadge = ({ meaning }: { meaning: SignatureMeaning }) => <ToneBadge value={meaning} tones={meaningTones} />

export function PrototypeSignatureWarning() {
  return (
    <div role="note" className="flex gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
      <ShieldAlert className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden />
      <p className="leading-relaxed">
        <span className="font-semibold text-destructive">Prototype only. </span>
        This interface does not create a legally valid electronic signature. No identity is verified, nothing is cryptographically bound to the record, and no audit trail entry is written. 21 CFR Part 11 and EU Annex 11 controls are represented visually only.
      </p>
    </div>
  )
}
