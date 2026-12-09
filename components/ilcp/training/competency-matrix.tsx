'use client'

import { useState } from 'react'
import Link from 'next/link'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { SimpleSelect } from '@/components/ilcp/simple-select'
import { SectionCard, TrainingSubnav, competencyStyles } from '@/components/ilcp/training/training-shared'
import { cn } from '@/lib/utils'
import { formatDate } from '@/lib/format'
import { TRAINING_DEPARTMENTS, TRAINING_SOPS, competencyCell, competencyCoverage, employees, type CompetencyStatus } from '@/lib/training-data'

const STATUSES: CompetencyStatus[] = ['Qualified', 'Pending', 'Expired', 'Not assigned']
const ALL_DEPTS = 'All departments'

export function CompetencyMatrix() {
  const [dept, setDept] = useState(ALL_DEPTS)
  const rows = employees.filter((e) => dept === ALL_DEPTS || e.department === dept)
  const coverage = competencyCoverage()

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Training management', href: '/training' }, { label: 'Competency matrix' }]}
        eyebrow="People & competency"
        title="Competency matrix"
        description={`Employee qualification against each SOP. Coverage ${coverage.percent}% (${coverage.qualified} of ${coverage.required} required).`}
      />
      <TrainingSubnav />
      <div className="flex flex-col gap-4">
        <DemoNotice>Mock competency data for design review.</DemoNotice>
        <SectionCard
          title="Employees × SOP competencies"
          description="Select a cell to open the underlying training record."
          action={
            <div className="w-56">
              <label htmlFor="matrix-dept" className="sr-only">
                Department
              </label>
              <SimpleSelect id="matrix-dept" value={dept} onChange={(v) => setDept(v || ALL_DEPTS)} options={[ALL_DEPTS, ...TRAINING_DEPARTMENTS]} placeholder="Department" />
            </div>
          }
        >
          <ul className="flex flex-wrap gap-3 text-xs" aria-label="Legend">
            {STATUSES.map((s) => (
              <li key={s} className="flex items-center gap-1.5">
                <span className={cn('flex size-5 items-center justify-center rounded border text-[10px] font-semibold', competencyStyles[s].cell)} aria-hidden>
                  {competencyStyles[s].short}
                </span>
                {s}
              </li>
            ))}
          </ul>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full border-collapse text-sm">
              <caption className="sr-only">Competency matrix</caption>
              <thead className="bg-muted/50">
                <tr>
                  <th scope="col" className="sticky left-0 z-10 min-w-48 bg-muted/95 px-3 py-2 text-left text-xs font-semibold text-muted-foreground">
                    Employee
                  </th>
                  {TRAINING_SOPS.map((s) => (
                    <th key={s.id} scope="col" className="min-w-32 px-2 py-2 text-left align-bottom">
                      <span className="flex flex-col gap-0.5">
                        <span className="font-mono text-xs font-semibold">{s.id}</span>
                        <span className="line-clamp-2 text-[11px] font-normal text-muted-foreground">{s.title}</span>
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {rows.map((e) => (
                  <tr key={e.id}>
                    <th scope="row" className="sticky left-0 z-10 bg-card px-3 py-2 text-left font-normal">
                      <span className="flex flex-col">
                        <span className="font-medium">{e.name}</span>
                        <span className="text-xs text-muted-foreground">{e.role}</span>
                      </span>
                    </th>
                    {TRAINING_SOPS.map((s) => {
                      const c = competencyCell(e.id, s.id)
                      const style = competencyStyles[c.status]
                      const sub = c.status === 'Qualified' && c.assignee?.qualifiedUntil ? `to ${formatDate(c.assignee.qualifiedUntil)}` : c.status === 'Expired' && c.assignee?.qualifiedUntil ? `since ${formatDate(c.assignee.qualifiedUntil)}` : c.status === 'Pending' ? c.assignee?.status : undefined
                      const body = (
                        <span className={cn('flex flex-col gap-0.5 rounded-md border px-2 py-1.5 text-xs', style.cell)}>
                          <span className="font-medium">{c.status}</span>
                          {sub && <span className="text-[10px] opacity-80">{sub}</span>}
                        </span>
                      )
                      return (
                        <td key={s.id} className="px-2 py-2">
                          {c.training ? (
                            <Link href={`/training/${c.training.id}?employee=${e.id}&tab=review`} className="block rounded-md focus-visible:outline-2 focus-visible:outline-ring" aria-label={`${e.name}, ${s.id}: ${c.status}`}>
                              {body}
                            </Link>
                          ) : (
                            body
                          )}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    </>
  )
}
