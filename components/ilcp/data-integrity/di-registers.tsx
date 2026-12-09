'use client'

import { OpsRegister, type RegisterView } from '@/components/ilcp/ops/ops-register'
import type { DataTableColumn } from '@/components/ilcp/data-table'
import { DiSubnav, FindingLink, FindingStatusBadge, ReviewStatusBadge, RiskBadge } from '@/components/ilcp/data-integrity/di-ui'
import { FINDING_STATUSES, REVIEW_STATUSES, RISK_LEVELS, findings, reviews, systemName, systems, type DiFinding, type DiReview, type ReviewType } from '@/lib/di-data'
import { formatDate, formatDateTime } from '@/lib/format'

const REVIEW_PAGES: Record<ReviewType, { title: string; crumb: string; description: string; activity: string; user: string }> = {
  'Audit trail': { title: 'Audit trail review', crumb: 'Audit trail review', description: 'Review of audit trail events for GxP-relevant changes: reintegration, deletions, aborted runs and edits after authorisation.', activity: 'Audit trail event', user: 'User' },
  'User access': { title: 'User access review', crumb: 'Access review', description: 'Periodic review of accounts and role assignments against the HR roster and role matrix.', activity: 'Access observation', user: 'Account(s)' },
  'Electronic record': { title: 'Electronic records monitoring', crumb: 'Electronic records', description: 'Checks on electronic records: certificate generation, exports, backup and restore, and archive completeness.', activity: 'Record activity', user: 'User' },
}

function reviewColumns(type: ReviewType): DataTableColumn<DiReview>[] {
  const page = REVIEW_PAGES[type]
  return [
    { id: 'id', header: 'Review ID', sortValue: (r) => r.id, cell: (r) => <span className="font-mono text-xs font-medium">{r.id}</span> },
    {
      id: 'record',
      header: 'Record reference',
      sortValue: (r) => r.recordRef,
      cell: (r) => (
        <span className="flex min-w-48 flex-col">
          <span className="text-sm">{r.recordRef}</span>
          <span className="text-xs text-muted-foreground">{systemName(r.systemId)}</span>
        </span>
      ),
    },
    {
      id: 'activity',
      header: `${page.activity} / ${page.user.toLowerCase()}`,
      cell: (r) => (
        <span className="flex min-w-44 flex-col">
          <span className="text-sm">{r.activity}</span>
          <span className="font-mono text-xs text-muted-foreground">{r.user}</span>
        </span>
      ),
    },
    { id: 'time', header: 'Timestamp', sortValue: (r) => r.timestamp, cell: (r) => <span className="whitespace-nowrap text-sm tabular-nums">{formatDateTime(r.timestamp)}</span> },
    { id: 'risk', header: 'Risk', sortValue: (r) => RISK_LEVELS.indexOf(r.risk), cell: (r) => <RiskBadge value={r.risk} /> },
    { id: 'reviewer', header: 'Reviewer', sortValue: (r) => r.reviewer, cell: (r) => <span className="whitespace-nowrap text-sm">{r.reviewer}</span> },
    { id: 'obs', header: 'Observations', cell: (r) => <span className="block min-w-64 max-w-sm text-sm text-muted-foreground">{r.observations}</span> },
    {
      id: 'status',
      header: 'Review status',
      sortValue: (r) => r.status,
      cell: (r) => (
        <span className="flex flex-col items-start gap-1">
          <ReviewStatusBadge status={r.status} />
          {r.findingId && <FindingLink id={r.findingId} />}
        </span>
      ),
    },
  ]
}

const reviewViews: Record<string, RegisterView<DiReview>> = {
  pending: { label: 'Pending or in review', match: (r) => r.status === 'Pending' || r.status === 'In review' },
  finding: { label: 'Finding raised', match: (r) => r.status === 'Finding raised' },
  high: { label: 'High risk', match: (r) => r.risk === 'High' },
}

export function DiReviewRegister({ type, initialView }: { type: ReviewType; initialView?: string }) {
  const page = REVIEW_PAGES[type]
  return (
    <OpsRegister
      breadcrumbs={[{ label: 'Data integrity', href: '/data-integrity' }, { label: page.crumb }]}
      eyebrow="Data integrity"
      title={page.title}
      description={page.description}
      subnav={<DiSubnav />}
      newHref="/data-integrity/new"
      newLabel="Log review"
      rows={reviews.filter((r) => r.type === type)}
      columns={reviewColumns(type)}
      getRowId={(r) => r.id}
      searchText={(r) => [r.id, r.recordRef, r.activity, r.user, r.reviewer, r.observations]}
      searchPlaceholder="Search record, activity, user or reviewer"
      filters={[
        { id: 'system', label: 'Systems', options: systems.map((x) => x.name), get: (r) => systemName(r.systemId) },
        { id: 'status', label: 'Statuses', options: REVIEW_STATUSES, get: (r) => r.status },
        { id: 'risk', label: 'Risk levels', options: RISK_LEVELS, get: (r) => r.risk },
      ]}
      views={reviewViews}
      initialView={initialView}
      defaultSort={{ id: 'time', direction: 'desc' }}
      noun="reviews"
    />
  )
}

const findingColumns: DataTableColumn<DiFinding>[] = [
  { id: 'id', header: 'Finding ID', sortValue: (f) => f.id, cell: (f) => <FindingLink id={f.id} /> },
  {
    id: 'title',
    header: 'Finding',
    cell: (f) => (
      <span className="flex min-w-64 max-w-md flex-col">
        <span className="text-sm font-medium">{f.title}</span>
        <span className="text-xs text-muted-foreground">{systemName(f.systemId)}</span>
      </span>
    ),
  },
  { id: 'principles', header: 'ALCOA+ principles', cell: (f) => <span className="block min-w-36 text-sm">{f.principles.join(', ')}</span> },
  { id: 'risk', header: 'Risk', sortValue: (f) => RISK_LEVELS.indexOf(f.risk), cell: (f) => <RiskBadge value={f.risk} /> },
  { id: 'owner', header: 'Owner', sortValue: (f) => f.owner, cell: (f) => <span className="whitespace-nowrap text-sm">{f.owner}</span> },
  {
    id: 'actions',
    header: 'Actions done',
    sortValue: (f) => f.actions.filter((a) => a.status === 'Done').length / f.actions.length,
    cell: (f) => <span className="text-sm tabular-nums">{`${f.actions.filter((a) => a.status === 'Done').length} / ${f.actions.length}`}</span>,
  },
  { id: 'raised', header: 'Raised', sortValue: (f) => f.raisedOn, cell: (f) => <span className="whitespace-nowrap text-sm tabular-nums">{formatDate(f.raisedOn)}</span> },
  { id: 'status', header: 'Status', sortValue: (f) => FINDING_STATUSES.indexOf(f.status), cell: (f) => <FindingStatusBadge status={f.status} /> },
]

export function DiFindingRegister({ initialView }: { initialView?: string }) {
  return (
    <OpsRegister
      breadcrumbs={[{ label: 'Data integrity', href: '/data-integrity' }, { label: 'Findings' }]}
      eyebrow="Data integrity"
      title="Data integrity findings"
      description="Findings raised from audit trail, access and record reviews, with ALCOA+ principles affected and remediation progress."
      subnav={<DiSubnav />}
      newHref="/data-integrity/new"
      newLabel="Log review"
      rows={findings}
      columns={findingColumns}
      getRowId={(f) => f.id}
      searchText={(f) => [f.id, f.title, f.owner, systemName(f.systemId), ...f.principles]}
      searchPlaceholder="Search finding, system or owner"
      filters={[
        { id: 'status', label: 'Statuses', options: FINDING_STATUSES, get: (f) => f.status },
        { id: 'risk', label: 'Risk levels', options: RISK_LEVELS, get: (f) => f.risk },
      ]}
      views={{ open: { label: 'Open', match: (f) => f.status !== 'Closed' }, closed: { label: 'Closed', match: (f) => f.status === 'Closed' } }}
      initialView={initialView}
      defaultSort={{ id: 'raised', direction: 'desc' }}
      noun="findings"
    />
  )
}
