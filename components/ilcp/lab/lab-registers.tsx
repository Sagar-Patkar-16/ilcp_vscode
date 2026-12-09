'use client'

import { OpsRegister, type RegisterView } from '@/components/ilcp/ops/ops-register'
import type { DataTableColumn } from '@/components/ilcp/data-table'
import { DateFlag } from '@/components/ilcp/ops/ops-shared'
import { InvLink, InvReviewBadge, InvStageBadge, InvTypeBadge, LabSubnav } from '@/components/ilcp/lab/lab-ui'
import { INV_STAGES, INV_TYPES, INV_TYPE_INFO, REVIEW_STATUSES, investigations, type InvType, type Investigation } from '@/lib/lab-data'
import { formatDate } from '@/lib/format'

type Col = DataTableColumn<Investigation>

const idCol: Col = { id: 'id', header: 'Investigation ID', sortValue: (i) => i.id, cell: (i) => <InvLink id={i.id} /> }
const typeCol: Col = { id: 'type', header: 'Type', sortValue: (i) => i.type, cell: (i) => <InvTypeBadge type={i.type} /> }
const sampleCol: Col = {
  id: 'sample',
  header: 'Sample / test reference',
  sortValue: (i) => i.sampleRef,
  cell: (i) => (
    <span className="flex min-w-52 flex-col">
      <span className="text-sm font-medium">{`${i.product} · ${i.batch}`}</span>
      <span className="text-xs text-muted-foreground">{`${i.sampleRef} · ${i.test}`}</span>
    </span>
  ),
}
const methodCol: Col = { id: 'method', header: 'Method', cell: (i) => <span className="whitespace-nowrap font-mono text-xs">{i.method}</span> }
const specCol: Col = { id: 'spec', header: 'Specification', cell: (i) => <span className="whitespace-nowrap text-sm">{i.specification}</span> }
const resultCol: Col = { id: 'result', header: 'Observed result', cell: (i) => <span className="block min-w-28 text-sm font-medium">{i.observedResult}</span> }
const ownerCol: Col = { id: 'owner', header: 'Owner', sortValue: (i) => i.owner, cell: (i) => <span className="whitespace-nowrap text-sm">{i.owner}</span> }
const dueCol: Col = {
  id: 'due',
  header: 'Due',
  sortValue: (i) => i.dueOn,
  cell: (i) => (
    <span className="flex flex-col gap-1">
      <span className="whitespace-nowrap text-sm tabular-nums">{formatDate(i.dueOn)}</span>
      {i.stage !== 'Closed' && <DateFlag date={i.dueOn} warnWithin={7} />}
    </span>
  ),
}
const stageCol: Col = { id: 'stage', header: 'Stage', sortValue: (i) => INV_STAGES.indexOf(i.stage), cell: (i) => <InvStageBadge stage={i.stage} /> }
const reviewCol: Col = { id: 'review', header: 'Review status', sortValue: (i) => i.reviewStatus, cell: (i) => <InvReviewBadge status={i.reviewStatus} /> }

const TYPE_COLUMNS: Record<InvType, Col[]> = {
  OOS: [idCol, sampleCol, methodCol, specCol, resultCol, { id: 'phase', header: 'Phase', sortValue: (i) => i.phase ?? '', cell: (i) => <span className="whitespace-nowrap text-sm">{i.phase ?? '—'}</span> }, ownerCol, dueCol, stageCol, reviewCol],
  OOT: [idCol, sampleCol, methodCol, specCol, resultCol, { id: 'limit', header: 'Trend limit', cell: (i) => <span className="whitespace-nowrap text-sm tabular-nums">{i.trend ? `${i.trend.lower} – ${i.trend.upper} ${i.trend.unit}` : '—'}</span> }, ownerCol, dueCol, stageCol, reviewCol],
  OOE: [idCol, sampleCol, methodCol, { id: 'expected', header: 'Expected', cell: (i) => <span className="block min-w-36 text-sm">{i.expectedRange ?? '—'}</span> }, resultCol, ownerCol, dueCol, stageCol, reviewCol],
  'Lab deviation': [idCol, { ...sampleCol, header: 'Affected test / equipment' }, { id: 'category', header: 'Category', sortValue: (i) => i.deviationCategory ?? '', cell: (i) => <span className="text-sm">{i.deviationCategory ?? '—'}</span> }, { ...resultCol, header: 'Observed event' }, ownerCol, dueCol, stageCol, reviewCol],
}

const views: Record<string, RegisterView<Investigation>> = {
  open: { label: 'Open', match: (i) => i.stage !== 'Closed' },
  qa: { label: 'Awaiting QA', match: (i) => i.reviewStatus === 'Under QA review' },
  returned: { label: 'Returned by QA', match: (i) => i.reviewStatus === 'Returned' },
  closed: { label: 'Closed', match: (i) => i.stage === 'Closed' },
}

const baseFilters = [
  { id: 'stage', label: 'Stages', options: INV_STAGES, get: (i: Investigation) => i.stage },
  { id: 'review', label: 'Review statuses', options: REVIEW_STATUSES, get: (i: Investigation) => i.reviewStatus },
]

export function LabRegister({ type, initialView }: { type?: InvType; initialView?: string }) {
  const info = type ? INV_TYPE_INFO[type] : undefined
  return (
    <OpsRegister
      breadcrumbs={[{ label: 'Laboratory investigations', href: '/lab-investigations' }, { label: info ? `${type} register` : 'Register' }]}
      eyebrow="Laboratory investigations"
      title={info ? `${info.name} (${type}) register` : 'Investigation register'}
      description={info ? info.description : 'All laboratory investigations across OOS, OOT, OOE and laboratory deviations.'}
      subnav={<LabSubnav />}
      newHref="/lab-investigations/new"
      newLabel="New investigation"
      rows={type ? investigations.filter((i) => i.type === type) : investigations}
      columns={type ? TYPE_COLUMNS[type] : [idCol, typeCol, sampleCol, resultCol, ownerCol, dueCol, stageCol, reviewCol]}
      getRowId={(i) => i.id}
      searchText={(i) => [i.id, i.title, i.product, i.batch, i.sampleRef, i.test, i.method, i.owner]}
      searchPlaceholder="Search ID, product, batch, sample or owner"
      filters={type ? baseFilters : [{ id: 'type', label: 'Types', options: INV_TYPES, get: (i: Investigation) => i.type }, ...baseFilters]}
      views={views}
      initialView={initialView}
      defaultSort={{ id: 'due', direction: 'asc' }}
      noun="investigations"
    />
  )
}
