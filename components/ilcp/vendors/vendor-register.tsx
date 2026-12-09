'use client'

import { OpsRegister, type RegisterFilter, type RegisterView } from '@/components/ilcp/ops/ops-register'
import { DateFlag } from '@/components/ilcp/ops/ops-shared'
import { ApprovalBadge, AssessmentBadge, QualificationBadge, RiskMeter, SupplyChips, VendorIdLink, VendorSubnav } from '@/components/ilcp/vendors/vendor-ui'
import type { DataTableColumn } from '@/components/ilcp/data-table'
import { APPROVAL_STATUSES, QUALIFICATION_STATUSES, RISK_LEVELS, VENDOR_CATEGORIES, isOnAvl, reviewDue, vendors, type Vendor } from '@/lib/vendor-data'
import { formatDate } from '@/lib/format'

const tableColumns: DataTableColumn<Vendor>[] = [
  { id: 'id', header: 'Vendor ID', sortValue: (v) => v.id, cell: (v) => <VendorIdLink id={v.id} /> },
  {
    id: 'name',
    header: 'Vendor name',
    sortValue: (v) => v.name,
    cell: (v) => (
      <span className="flex min-w-44 flex-col">
        <span className="text-sm font-medium">{v.name}</span>
        <span className="text-xs text-muted-foreground">{v.category}</span>
      </span>
    ),
  },
  {
    id: 'contact',
    header: 'Contact',
    cell: (v) => (
      <span className="flex min-w-44 flex-col text-xs">
        <span className="text-sm">{v.contactName}</span>
        <span className="text-muted-foreground">{v.email}</span>
      </span>
    ),
  },
  { id: 'supplies', header: 'Materials / services', cell: (v) => <span className="block min-w-52"><SupplyChips items={v.supplies} max={2} /></span> },
  { id: 'qual', header: 'Qualification', sortValue: (v) => v.qualificationStatus, cell: (v) => <QualificationBadge status={v.qualificationStatus} /> },
  { id: 'assess', header: 'Assessment', sortValue: (v) => v.assessmentStatus, cell: (v) => <AssessmentBadge status={v.assessmentStatus} /> },
  { id: 'risk', header: 'Risk score', sortValue: (v) => v.riskScore, cell: (v) => <RiskMeter score={v.riskScore} level={v.riskLevel} compact /> },
  { id: 'last', header: 'Last review', sortValue: (v) => v.lastReview ?? '', cell: (v) => <span className="whitespace-nowrap text-sm tabular-nums">{v.lastReview ? formatDate(v.lastReview) : '—'}</span> },
  { id: 'next', header: 'Next review', sortValue: (v) => v.nextReview ?? '9999', cell: (v) => <DateFlag date={v.nextReview} warnWithin={45} /> },
  { id: 'approval', header: 'Approval', sortValue: (v) => v.approvalStatus, cell: (v) => <ApprovalBadge status={v.approvalStatus} /> },
]

const views: Record<string, RegisterView<Vendor>> = {
  avl: { label: 'On AVL', match: isOnAvl },
  pipeline: { label: 'In assessment / qualification', match: (v) => v.stage <= 2 },
  review: { label: 'Review due ≤ 45 days', match: (v) => reviewDue(v) },
  highrisk: { label: 'High risk', match: (v) => v.riskLevel === 'High' },
  suspended: { label: 'Suspended / disqualified', match: (v) => v.approvalStatus === 'Suspended' || v.approvalStatus === 'Disqualified' },
}

const filters: RegisterFilter<Vendor>[] = [
  { id: 'cat', label: 'Categories', options: VENDOR_CATEGORIES, get: (v) => v.category },
  { id: 'approval', label: 'Approval', options: APPROVAL_STATUSES, get: (v) => v.approvalStatus },
  { id: 'qual', label: 'Qualification', options: QUALIFICATION_STATUSES, get: (v) => v.qualificationStatus },
  { id: 'risk', label: 'Risk', options: RISK_LEVELS, get: (v) => v.riskLevel },
]

export function VendorRegister({ initialView }: { initialView?: string }) {
  return (
    <OpsRegister
      breadcrumbs={[{ label: 'Vendor management', href: '/vendors' }, { label: 'Vendor register' }]}
      eyebrow="Laboratory resources"
      title="Vendor register"
      description="All vendors with assessment, qualification, risk and review status."
      subnav={<VendorSubnav />}
      newHref="/vendors/new"
      newLabel="Vendor request"
      rows={vendors}
      columns={tableColumns}
      getRowId={(v) => v.id}
      searchText={(v) => [v.id, v.name, v.contactName, v.email, ...v.supplies]}
      searchPlaceholder="Search ID, name, contact or supplied item"
      filters={filters}
      views={views}
      initialView={initialView}
      defaultSort={{ id: 'id', direction: 'asc' }}
      noun="vendors"
    />
  )
}
