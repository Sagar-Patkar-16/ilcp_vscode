'use client'

import Link from 'next/link'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { DataTable } from '@/components/ilcp/data-table'
import { StatusBadge } from '@/components/ilcp/status-badge'
import { DateFlag, IllustrativeTag, SectionCard } from '@/components/ilcp/ops/ops-shared'
import { ApprovalBadge, QualificationBadge, RiskBadge, RiskMeter, SupplyChips, VendorIdLink, VendorSubnav } from '@/components/ilcp/vendors/vendor-ui'
import { RISK_LEVELS, VENDOR_CATEGORIES, allVendorAudits, isOnAvl, vendors, type Vendor } from '@/lib/vendor-data'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'

function Shell({ crumb, title, description, notice, children }: { crumb: string; title: string; description: string; notice: string; children: React.ReactNode }) {
  return (
    <>
      <PageHeader breadcrumbs={[{ label: 'Vendor management', href: '/vendors' }, { label: crumb }]} eyebrow="Laboratory resources" title={title} description={description} />
      <VendorSubnav />
      <div className="flex flex-col gap-6">
        <DemoNotice>{notice}</DemoNotice>
        {children}
      </div>
    </>
  )
}

const NameCell = ({ v }: { v: Vendor }) => (
  <Link href={`/vendors/${v.id}`} className="block min-w-44 text-sm font-medium hover:underline">
    {v.name}
  </Link>
)

export function VendorAvl() {
  const avl = vendors.filter(isOnAvl)
  const groups = VENDOR_CATEGORIES.map((c) => ({ category: c, rows: avl.filter((v) => v.category === c) })).filter((g) => g.rows.length > 0)
  const excluded = vendors.filter((v) => !isOnAvl(v))
  return (
    <Shell
      crumb="Approved vendor list"
      title="Approved Vendor List (AVL)"
      description="Vendors approved by QA for GMP purchasing, grouped by category with approved scope and validity."
      notice="Static design preview. Purchasing would only allow vendors listed here; no ERP is connected."
    >
      {groups.map((g) => (
        <SectionCard key={g.category} title={g.category} description={`${g.rows.length} approved ${g.rows.length === 1 ? 'vendor' : 'vendors'}`}>
          <DataTable<Vendor>
            caption={`Approved vendors: ${g.category}`}
            rows={g.rows}
            getRowId={(v) => v.id}
            columns={[
              { id: 'id', header: 'Vendor ID', cell: (v) => <VendorIdLink id={v.id} /> },
              { id: 'name', header: 'Vendor', cell: (v) => <NameCell v={v} /> },
              { id: 'scope', header: 'Approved scope', cell: (v) => <span className="block min-w-56"><SupplyChips items={v.supplies} /></span> },
              { id: 'crit', header: 'Criticality', cell: (v) => <span className="whitespace-nowrap text-sm">{v.criticality}</span> },
              { id: 'approval', header: 'Approval', cell: (v) => <ApprovalBadge status={v.approvalStatus} /> },
              { id: 'until', header: 'Approved until', cell: (v) => <DateFlag date={v.approvedUntil} warnWithin={45} past="Lapsed" soon="Lapses" /> },
              { id: 'risk', header: 'Risk', cell: (v) => <RiskBadge level={v.riskLevel} /> },
            ]}
          />
        </SectionCard>
      ))}
      <SectionCard title="Not on AVL" description="Vendors in the approval pipeline, suspended or disqualified. Purchasing is blocked.">
        <ul className="flex flex-col divide-y">
          {excluded.map((v) => (
            <li key={v.id} className="flex flex-wrap items-center justify-between gap-2 py-2 first:pt-0 last:pb-0">
              <span className="flex items-center gap-2">
                <VendorIdLink id={v.id} />
                <span className="text-sm">{v.name}</span>
              </span>
              <ApprovalBadge status={v.approvalStatus} />
            </li>
          ))}
        </ul>
      </SectionCard>
    </Shell>
  )
}

export function VendorRiskSummary() {
  const sorted = [...vendors].sort((a, b) => b.riskScore - a.riskScore)
  const factorNames = Array.from(new Set(vendors.flatMap((v) => v.riskFactors.map((f) => f.factor)))).slice(0, 6)
  return (
    <Shell
      crumb="Risk summary"
      title="Vendor risk summary"
      description="Risk level and contributing factors for each vendor. Highest risk first."
      notice="Static design preview. Risk scores and levels are illustrative values entered by QA, not calculated."
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {RISK_LEVELS.map((level) => {
          const count = vendors.filter((v) => v.riskLevel === level).length
          return (
            <div key={level} className={cn('flex flex-col gap-1 rounded-xl border border-l-4 bg-card p-4', level === 'High' ? 'border-l-destructive' : level === 'Medium' ? 'border-l-warning' : 'border-l-success')}>
              <span className="text-sm text-muted-foreground">{level} risk</span>
              <span className="text-2xl font-semibold tabular-nums">{count}</span>
            </div>
          )
        })}
      </div>

      <SectionCard title="Vendors by risk score">
        <DataTable<Vendor>
          caption="Vendor risk ranking"
          rows={sorted}
          getRowId={(v) => v.id}
          columns={[
            { id: 'id', header: 'Vendor ID', cell: (v) => <VendorIdLink id={v.id} tab="risk" /> },
            { id: 'name', header: 'Vendor', cell: (v) => <NameCell v={v} /> },
            { id: 'crit', header: 'Criticality', cell: (v) => <span className="whitespace-nowrap text-sm">{v.criticality}</span> },
            { id: 'score', header: 'Risk score', cell: (v) => <span className="block min-w-36"><RiskMeter score={v.riskScore} level={v.riskLevel} /></span> },
            { id: 'top', header: 'Main driver', cell: (v) => <span className="block min-w-52 text-sm text-muted-foreground">{(v.riskFactors.find((f) => f.level === 'High') ?? v.riskFactors.find((f) => f.level === 'Medium') ?? v.riskFactors[0])?.note}</span> },
            { id: 'approval', header: 'Approval', cell: (v) => <ApprovalBadge status={v.approvalStatus} /> },
          ]}
        />
      </SectionCard>

      <SectionCard title={<>Risk factor heat map <IllustrativeTag /></>} description="Factor ratings per vendor. Blank cells mean the factor was not assessed.">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[42rem] border-separate border-spacing-1 text-xs">
            <caption className="sr-only">Vendor risk factor ratings</caption>
            <thead>
              <tr>
                <th scope="col" className="p-2 text-left font-medium text-muted-foreground">Vendor</th>
                {factorNames.map((f) => (
                  <th key={f} scope="col" className="p-2 text-left font-medium text-muted-foreground">{f}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map((v) => (
                <tr key={v.id}>
                  <th scope="row" className="p-2 text-left text-sm font-medium">{v.name}</th>
                  {factorNames.map((f) => {
                    const level = v.riskFactors.find((x) => x.factor === f)?.level
                    return (
                      <td key={f} className={cn('rounded-md p-2 text-center', level === 'High' ? 'bg-destructive/15 text-destructive' : level === 'Medium' ? 'bg-warning/15 text-warning' : level === 'Low' ? 'bg-success/15 text-success' : 'bg-muted/40 text-muted-foreground')}>
                        {level ?? '—'}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </Shell>
  )
}

export function VendorRequalification() {
  const due = vendors.filter((v) => v.nextReview).sort((a, b) => (a.nextReview ?? '').localeCompare(b.nextReview ?? ''))
  const audits = allVendorAudits()
  return (
    <Shell
      crumb="Requalification & audits"
      title="Requalification & vendor audits"
      description="Periodic review schedule and the vendor audit programme."
      notice="Static design preview. Starting a review or scheduling an audit only shows a confirmation."
    >
      <SectionCard title="Requalification schedule" description="Soonest review first. Reviews due within 45 days are highlighted.">
        <DataTable<Vendor>
          caption="Vendor requalification schedule"
          rows={due}
          getRowId={(v) => v.id}
          columns={[
            { id: 'id', header: 'Vendor ID', cell: (v) => <VendorIdLink id={v.id} tab="requalification" /> },
            { id: 'name', header: 'Vendor', cell: (v) => <NameCell v={v} /> },
            { id: 'qual', header: 'Qualification', cell: (v) => <QualificationBadge status={v.qualificationStatus} /> },
            { id: 'last', header: 'Last review', cell: (v) => <span className="whitespace-nowrap text-sm tabular-nums">{v.lastReview ? formatDate(v.lastReview) : '—'}</span> },
            { id: 'next', header: 'Next review', cell: (v) => <DateFlag date={v.nextReview} warnWithin={45} /> },
            { id: 'risk', header: 'Risk', cell: (v) => <RiskBadge level={v.riskLevel} /> },
            {
              id: 'act',
              header: 'Action',
              cell: (v) => (
                <Link href={`/vendors/${v.id}?tab=requalification`} className="whitespace-nowrap text-sm font-medium text-primary hover:underline">
                  Open review
                </Link>
              ),
            },
          ]}
        />
      </SectionCard>

      <SectionCard title="Vendor audit programme">
        <DataTable<(typeof audits)[number]>
          caption="Vendor audits"
          rows={audits}
          getRowId={(a) => a.id}
          columns={[
            { id: 'id', header: 'Audit ID', cell: (a) => <span className="font-mono text-xs">{a.id}</span> },
            { id: 'vendor', header: 'Vendor', cell: (a) => <Link href={`/vendors/${a.vendor.id}?tab=audits`} className="block min-w-44 text-sm font-medium hover:underline">{a.vendor.name}</Link> },
            { id: 'date', header: 'Date', cell: (a) => (a.status === 'Planned' ? <DateFlag date={a.date} warnWithin={30} soon="In" /> : <span className="whitespace-nowrap text-sm tabular-nums">{formatDate(a.date)}</span>) },
            { id: 'type', header: 'Type', cell: (a) => <span className="text-sm">{a.type}</span> },
            { id: 'auditor', header: 'Auditor', cell: (a) => <span className="whitespace-nowrap text-sm">{a.auditor}</span> },
            { id: 'status', header: 'Status', cell: (a) => <StatusBadge tone={a.status === 'Planned' ? 'info' : a.status === 'Report pending' ? 'warning' : 'success'}>{a.status}</StatusBadge> },
            { id: 'outcome', header: 'Outcome', cell: (a) => (a.outcome ? <StatusBadge tone={a.outcome === 'Unsatisfactory' ? 'danger' : a.outcome === 'Satisfactory' ? 'success' : 'warning'}>{a.outcome}</StatusBadge> : <span className="text-sm text-muted-foreground">—</span>) },
            { id: 'findings', header: 'Findings', cell: (a) => <span className="text-sm tabular-nums">{a.status === 'Completed' ? a.findings : '—'}</span> },
          ]}
        />
      </SectionCard>
    </Shell>
  )
}
