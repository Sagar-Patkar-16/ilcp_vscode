'use client'

import Link from 'next/link'
import { Repeat } from 'lucide-react'
import { PageHeader } from '@/components/ilcp/page-header'
import { DataTable, useSortedRows, type DataTableColumn } from '@/components/ilcp/data-table'
import { AuditStatusBadge, AuditSubnav, AuditTypeBadge, LinkedRecordLink, SectionCard, SeverityBadge, TargetDate } from '@/components/ilcp/audits/audit-shared'
import { formatDate } from '@/lib/format'
import { SEVERITIES, auditFindings, audits, findings, getAudit, type Audit } from '@/lib/audit-data'

const past = audits.filter((a) => a.plannedEnd < '2026-10-13' || a.status === 'Closed')

const columns: DataTableColumn<Audit>[] = [
  {
    id: 'id',
    header: 'Audit',
    sortValue: (a) => a.id,
    cell: (a) => (
      <span className="flex min-w-48 flex-col">
        <Link href={`/audits/${a.id}`} className="font-mono text-xs font-medium text-primary underline-offset-4 hover:underline">
          {a.id}
        </Link>
        <span className="text-sm">{a.title}</span>
      </span>
    ),
  },
  { id: 'type', header: 'Type', sortValue: (a) => a.type, cell: (a) => <AuditTypeBadge type={a.type} /> },
  { id: 'date', header: 'Conducted', sortValue: (a) => a.plannedStart, cell: (a) => formatDate(a.plannedStart) },
  {
    id: 'findings',
    header: 'Findings',
    sortValue: (a) => auditFindings(a.id).length,
    cell: (a) => {
      const list = auditFindings(a.id)
      return (
        <span className="flex flex-wrap gap-1">
          {SEVERITIES.map((s) => {
            const n = list.filter((f) => f.severity === s).length
            return n ? (
              <span key={s} className="inline-flex items-center gap-1 text-xs">
                <SeverityBadge severity={s} />
                <span className="tabular-nums">×{n}</span>
              </span>
            ) : null
          })}
          {!list.length && <span className="text-xs text-muted-foreground">None</span>}
        </span>
      )
    },
  },
  {
    id: 'actions',
    header: 'Actions',
    cell: (a) => {
      const linked = auditFindings(a.id).filter((f) => f.linked)
      return linked.length ? <span className="font-mono text-xs">{linked.map((f) => f.linked!.id).join(', ')}</span> : <span className="text-xs text-muted-foreground">—</span>
    },
  },
  { id: 'status', header: 'Status', sortValue: (a) => a.status, cell: (a) => <AuditStatusBadge status={a.status} /> },
  { id: 'closed', header: 'Closed', sortValue: (a) => a.closureDate ?? '', cell: (a) => (a.closureDate ? formatDate(a.closureDate) : <span className="text-muted-foreground">Open</span>) },
]

export function AuditHistory() {
  const { sorted, sort, toggle } = useSortedRows(past, columns, { id: 'date', direction: 'desc' })
  const byCategory = Object.entries(
    findings.reduce<Record<string, typeof findings>>((acc, f) => {
      ;(acc[f.category] ??= []).push(f)
      return acc
    }, {}),
  )
    .filter(([, list]) => new Set(list.map((f) => f.auditId)).size > 1)
    .sort((a, b) => b[1].length - a[1].length)
  const due = findings.filter((f) => f.status !== 'Closed').sort((a, b) => a.targetDate.localeCompare(b.targetDate))

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Audit management', href: '/audits' }, { label: 'History' }]}
        eyebrow="Audit management"
        title="Audit history"
        description="Previous audits, their findings and actions, open due dates and issues that keep recurring."
      />
      <AuditSubnav />

      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <SectionCard title={<><Repeat className="size-4 text-warning" aria-hidden /> Recurring issues</>} description="Finding categories raised in more than one audit">
          <ul className="flex flex-col gap-3">
            {byCategory.map(([category, list]) => (
              <li key={category} className="flex flex-col gap-2 rounded-lg border border-warning/30 bg-warning/5 p-3">
                <span className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{category}</span>
                  <span className="text-xs text-muted-foreground">
                    {list.length} findings · {new Set(list.map((f) => f.auditId)).size} audits
                  </span>
                </span>
                <ul className="flex flex-col gap-1 text-xs">
                  {list.map((f) => (
                    <li key={f.id} className="flex items-center justify-between gap-2">
                      <Link href={`/audits/${f.auditId}?tab=findings`} className="truncate hover:text-primary">
                        <span className="font-mono">{f.id}</span> · {getAudit(f.auditId)?.title}
                      </Link>
                      <SeverityBadge severity={f.severity} />
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard title="Actions and due dates" description="Open findings by target date">
          <ul className="flex flex-col divide-y">
            {due.map((f) => (
              <li key={f.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-medium">
                    <span className="font-mono text-xs">{f.id}</span> · {f.title}
                  </span>
                  <span className="text-xs text-muted-foreground">{f.owner}</span>
                </span>
                <span className="flex shrink-0 items-center gap-4 text-xs">
                  <LinkedRecordLink linked={f.linked} />
                  <TargetDate finding={f} />
                </span>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>

      <DataTable caption="Previous audits" columns={columns} rows={sorted} getRowId={(a) => a.id} sort={sort} onSortChange={toggle} empty={<p className="py-10 text-center text-sm text-muted-foreground">No previous audits.</p>} />
    </>
  )
}
