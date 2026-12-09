'use client'

import Link from 'next/link'
import { OpsRegister } from '@/components/ilcp/ops/ops-register'
import { DateFlag } from '@/components/ilcp/ops/ops-shared'
import { EsignSubnav, MeaningBadge, PrototypeSignatureWarning, RequestStatusBadge } from '@/components/ilcp/esign/esign-ui'
import { SIGNATURE_MEANINGS, requests, signatureHistory, type SignatureEvent, type SignatureRequest } from '@/lib/esign-data'
import { formatDate, formatDateTime } from '@/lib/format'

const STATUSES = ['Pending my signature', 'Awaiting others', 'Completed', 'Rejected'] as const
const TYPES = [...new Set(requests.map((r) => r.recordType))]

function Subnav() {
  return (
    <div className="flex flex-col gap-4">
      <EsignSubnav />
      <PrototypeSignatureWarning />
    </div>
  )
}

export function EsignRequestRegister({ initialView }: { initialView?: string }) {
  return (
    <OpsRegister<SignatureRequest>
      breadcrumbs={[{ label: 'E-signatures' }]}
      eyebrow="E-signatures"
      title="Signature requests"
      description="Records awaiting your electronic signature and multi-step approval progress."
      subnav={<Subnav />}
      newHref="/e-signatures/ESR-26-0142"
      newLabel="Open next request"
      rows={requests}
      getRowId={(r) => r.id}
      noun="requests"
      searchPlaceholder="Search request, record ID or title"
      searchText={(r) => [r.id, r.recordId, r.title, r.requestedBy]}
      filters={[
        { id: 'status', label: 'Status', options: STATUSES, get: (r) => r.status },
        { id: 'type', label: 'Record type', options: TYPES, get: (r) => r.recordType },
      ]}
      views={{
        mine: { label: 'Pending my signature', match: (r) => r.status === 'Pending my signature' },
        open: { label: 'In progress', match: (r) => r.status === 'Pending my signature' || r.status === 'Awaiting others' },
      }}
      initialView={initialView}
      defaultSort={{ id: 'due', direction: 'asc' }}
      columns={[
        { id: 'id', header: 'Request', cell: (r) => <Link href={`/e-signatures/${r.id}`} className="font-medium text-primary hover:underline">{r.id}</Link>, sortValue: (r) => r.id },
        {
          id: 'record',
          header: 'Record / version',
          cell: (r) => (
            <span className="flex flex-col">
              <span className="font-medium">{`${r.recordId} · ${r.version}`}</span>
              <span className="text-xs text-muted-foreground">{`${r.recordType} · ${r.title}`}</span>
            </span>
          ),
          sortValue: (r) => r.recordId,
        },
        { id: 'by', header: 'Requested by', cell: (r) => r.requestedBy },
        {
          id: 'progress',
          header: 'Approval steps',
          cell: (r) => {
            const signed = r.steps.filter((s) => s.status === 'Signed').length
            return (
              <span className="flex items-center gap-2">
                <span className="flex gap-1" aria-hidden>
                  {r.steps.map((s) => (
                    <span key={s.order} className={s.status === 'Signed' ? 'size-2 rounded-full bg-success' : s.status === 'Rejected' ? 'size-2 rounded-full bg-destructive' : s.status === 'Pending' ? 'size-2 rounded-full bg-warning' : 'size-2 rounded-full bg-muted-foreground/30'} />
                  ))}
                </span>
                <span className="text-xs tabular-nums text-muted-foreground">{`${signed}/${r.steps.length}`}</span>
              </span>
            )
          },
        },
        {
          id: 'due',
          header: 'Due',
          cell: (r) => (
            <span className="flex flex-col gap-1">
              {formatDate(r.due)}
              {(r.status === 'Pending my signature' || r.status === 'Awaiting others') && <DateFlag date={r.due} warnWithin={3} />}
            </span>
          ),
          sortValue: (r) => r.due,
        },
        { id: 'status', header: 'Status', cell: (r) => <RequestStatusBadge status={r.status} /> },
      ]}
    />
  )
}

export function EsignHistoryRegister() {
  return (
    <OpsRegister<SignatureEvent>
      breadcrumbs={[{ label: 'E-signatures', href: '/e-signatures' }, { label: 'Signature history' }]}
      eyebrow="E-signatures"
      title="Signature history"
      description="Signature manifestations applied to records: signer, meaning, timestamp and record version."
      subnav={<Subnav />}
      newHref="/e-signatures"
      newLabel="View requests"
      rows={signatureHistory}
      getRowId={(r) => r.id}
      noun="signatures"
      searchPlaceholder="Search signer, record or reason"
      searchText={(r) => [r.signer, r.userId, r.recordId, r.reason, r.requestId]}
      filters={[{ id: 'meaning', label: 'Meaning', options: SIGNATURE_MEANINGS, get: (r) => r.meaning }]}
      defaultSort={{ id: 'at', direction: 'desc' }}
      columns={[
        { id: 'at', header: 'Timestamp (UTC)', cell: (r) => <span className="tabular-nums">{formatDateTime(r.at)}</span>, sortValue: (r) => r.at },
        {
          id: 'signer',
          header: 'Signer',
          cell: (r) => (
            <span className="flex flex-col">
              <span className="font-medium">{r.signer}</span>
              <span className="font-mono text-xs text-muted-foreground">{r.userId}</span>
            </span>
          ),
          sortValue: (r) => r.signer,
        },
        { id: 'meaning', header: 'Meaning', cell: (r) => <MeaningBadge meaning={r.meaning} /> },
        { id: 'record', header: 'Record / version', cell: (r) => `${r.recordId} · ${r.version}`, sortValue: (r) => r.recordId },
        { id: 'request', header: 'Request', cell: (r) => <Link href={`/e-signatures/${r.requestId}`} className="text-primary hover:underline">{r.requestId}</Link> },
        { id: 'method', header: 'Method', cell: (r) => <span className="text-xs">{r.method}</span> },
        { id: 'reason', header: 'Reason', cell: (r) => <span className="text-xs text-muted-foreground">{r.reason}</span> },
      ]}
    />
  )
}
