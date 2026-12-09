'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ilcp/page-header'
import { AuditStatusBadge, AuditSubnav, AuditTypeBadge, SectionCard, typeClasses } from '@/components/ilcp/audits/audit-shared'
import { cn } from '@/lib/utils'
import { DEMO_TODAY, formatDate } from '@/lib/format'
import { AUDIT_TYPES, audits } from '@/lib/audit-data'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const monthName = (y: number, m: number) => new Date(Date.UTC(y, m, 1)).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const iso = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10)

function quarterOf(date: string) {
  return `Q${Math.floor((Number(date.slice(5, 7)) - 1) / 3) + 1} ${date.slice(0, 4)}`
}

export function AuditCalendar() {
  const today = DEMO_TODAY.slice(0, 10)
  const [cursor, setCursor] = useState({ y: Number(today.slice(0, 4)), m: Number(today.slice(5, 7)) - 1 })
  const daysInMonth = new Date(Date.UTC(cursor.y, cursor.m + 1, 0)).getUTCDate()
  const lead = (new Date(Date.UTC(cursor.y, cursor.m, 1)).getUTCDay() + 6) % 7
  const cells = [...Array(lead).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)]
  while (cells.length % 7) cells.push(null)
  const shift = (n: number) => setCursor((c) => ({ y: c.y + Math.floor((c.m + n) / 12), m: (((c.m + n) % 12) + 12) % 12 }))

  const programme = [...audits].filter((a) => a.plannedStart.startsWith('2026')).sort((a, b) => a.plannedStart.localeCompare(b.plannedStart))
  const quarters = [...new Set(programme.map((a) => quarterOf(a.plannedStart)))]

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Audit management', href: '/audits' }, { label: 'Calendar & plan' }]}
        eyebrow="Audit management"
        title="Audit calendar and plan"
        description="The 2026 audit programme by month and quarter."
        actions={
          <Button render={<Link href="/audits/new" />} nativeButton={false}>
            <Plus data-icon="inline-start" />
            Plan audit
          </Button>
        }
      />
      <AuditSubnav />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <SectionCard
          title={monthName(cursor.y, cursor.m)}
          action={
            <div className="flex items-center gap-1">
              <Button variant="outline" size="icon-sm" onClick={() => shift(-1)} aria-label="Previous month">
                <ChevronLeft />
              </Button>
              <Button variant="outline" size="sm" onClick={() => setCursor({ y: Number(today.slice(0, 4)), m: Number(today.slice(5, 7)) - 1 })}>
                Today
              </Button>
              <Button variant="outline" size="icon-sm" onClick={() => shift(1)} aria-label="Next month">
                <ChevronRight />
              </Button>
            </div>
          }
        >
          <ul className="flex flex-wrap gap-2" aria-label="Audit type legend">
            {AUDIT_TYPES.map((t) => (
              <li key={t}>
                <AuditTypeBadge type={t} />
              </li>
            ))}
          </ul>
          <div role="grid" aria-label={`Audits in ${monthName(cursor.y, cursor.m)}`} className="overflow-hidden rounded-lg border">
            <div role="row" className="grid grid-cols-7 border-b bg-muted/50">
              {WEEKDAYS.map((d) => (
                <span role="columnheader" key={d} className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
                  {d}
                </span>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {cells.map((day, i) => {
                const date = day ? iso(cursor.y, cursor.m, day) : ''
                const events = day ? audits.filter((a) => a.plannedStart <= date && a.plannedEnd >= date) : []
                return (
                  <div role="gridcell" key={i} className={cn('flex min-h-24 flex-col gap-1 border-b border-r p-1.5 [&:nth-child(7n)]:border-r-0', !day && 'bg-muted/30')}>
                    {day && (
                      <span className={cn('flex size-6 items-center justify-center rounded-full text-xs tabular-nums', date === today ? 'bg-primary font-semibold text-primary-foreground' : 'text-muted-foreground')}>
                        {day}
                      </span>
                    )}
                    {events.map((a) => (
                      <Link
                        key={a.id}
                        href={`/audits/${a.id}`}
                        title={`${a.id} · ${a.title}`}
                        className={cn('truncate rounded border px-1.5 py-0.5 text-[11px] font-medium leading-tight hover:opacity-80', typeClasses[a.type])}
                      >
                        {a.plannedStart === date || day === 1 ? a.title : <span className="font-mono">{a.id}</span>}
                      </Link>
                    ))}
                  </div>
                )
              })}
            </div>
          </div>
        </SectionCard>

        <SectionCard title="2026 audit programme" description={`${programme.length} audits planned this year`}>
          <div className="flex flex-col gap-5">
            {quarters.map((q) => (
              <div key={q} className="flex flex-col gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{q}</h3>
                <ul className="flex flex-col gap-2">
                  {programme
                    .filter((a) => quarterOf(a.plannedStart) === q)
                    .map((a) => (
                      <li key={a.id}>
                        <Link href={`/audits/${a.id}`} className="flex flex-col gap-1.5 rounded-lg border p-2.5 text-sm hover:border-primary/40 hover:bg-primary/5">
                          <span className="flex items-start justify-between gap-2">
                            <span className="font-medium leading-snug">{a.title}</span>
                            <AuditTypeBadge type={a.type} />
                          </span>
                          <span className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                            {formatDate(a.plannedStart)} · {a.leadAuditor}
                            <AuditStatusBadge status={a.status} />
                          </span>
                        </Link>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </>
  )
}
