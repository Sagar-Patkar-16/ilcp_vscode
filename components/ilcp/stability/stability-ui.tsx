'use client'

import { useState } from 'react'
import Link from 'next/link'
import { AlarmClock, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ModuleSubnav, ToneBadge, type StatusTone } from '@/components/ilcp/ops/ops-shared'
import { cn } from '@/lib/utils'
import { formatDate } from '@/lib/format'
import { getStudy, type PullStatus, type SampleStatus, type StudyStatus, type TimePoint } from '@/lib/stability-data'

const studyTones: Record<StudyStatus, StatusTone> = { Draft: 'neutral', Approved: 'info', Ongoing: 'info', 'On hold': 'warning', Completed: 'success' }
const pullTones: Record<PullStatus, StatusTone> = { Scheduled: 'neutral', Due: 'warning', Overdue: 'danger', 'In testing': 'info', Tested: 'success', Flagged: 'danger' }
const sampleTones: Record<SampleStatus, StatusTone> = { 'In chamber': 'neutral', Pulled: 'info', 'In testing': 'info', Tested: 'success', Retained: 'neutral' }

export const StudyStatusBadge = ({ status }: { status: StudyStatus }) => <ToneBadge value={status} tones={studyTones} />
export const PullStatusBadge = ({ status }: { status: PullStatus }) => <ToneBadge value={status} tones={pullTones} />
export const SampleStatusBadge = ({ status }: { status: SampleStatus }) => <ToneBadge value={status} tones={sampleTones} />

export function StabilitySubnav() {
  return (
    <ModuleSubnav
      label="Stability"
      items={[
        { href: '/stability', label: 'Dashboard' },
        { href: '/stability/protocols', label: 'Protocol register' },
        { href: '/stability/schedule', label: 'Pull schedule' },
        { href: '/stability/samples', label: 'Sample tracking' },
        { href: '/stability/new', label: 'Create protocol' },
      ]}
    />
  )
}

export function StudyLink({ id }: { id: string }) {
  return (
    <Link href={`/stability/${id}`} className="font-mono text-xs font-medium text-primary underline-offset-4 hover:underline">
      {id}
    </Link>
  )
}

export function PullTimeAlert({ points }: { points: TimePoint[] }) {
  const overdue = points.filter((p) => p.status === 'Overdue')
  const due = points.filter((p) => p.status === 'Due')
  if (!overdue.length && !due.length) return null
  return (
    <section aria-labelledby="pull-alert-title" className={cn('flex flex-col gap-3 rounded-lg border p-4', overdue.length ? 'border-destructive/40 bg-destructive/5' : 'border-warning/40 bg-warning/5')}>
      <div className="flex items-center gap-2">
        <AlarmClock className={cn('size-5', overdue.length ? 'text-destructive' : 'text-warning')} aria-hidden />
        <h2 id="pull-alert-title" className="text-sm font-semibold">
          {overdue.length ? `${overdue.length} overdue pull${overdue.length > 1 ? 's' : ''}` : 'Pulls due soon'}
          {overdue.length > 0 && due.length > 0 && <span className="font-normal text-muted-foreground">{` · ${due.length} due within 14 days`}</span>}
        </h2>
      </div>
      <ul className="flex flex-col gap-2">
        {[...overdue, ...due].map((p) => {
          const study = getStudy(p.studyId)
          return (
            <li key={`${p.studyId}-${p.label}`} className="flex flex-wrap items-center justify-between gap-3 rounded-md border bg-card px-3 py-2">
              <span className="flex flex-col">
                <span className="text-sm font-medium">{`${p.studyId} · ${p.label} pull`}</span>
                <span className="text-xs text-muted-foreground">{`${study?.product} · ${study?.batch} · ${study?.condition} · scheduled ${formatDate(p.scheduled)}`}</span>
              </span>
              <span className="flex items-center gap-2">
                <PullStatusBadge status={p.status} />
                <Button size="sm" variant="outline" render={<Link href={`/stability/${p.studyId}?tab=schedule`} />} nativeButton={false}>
                  Open schedule
                </Button>
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const dotTone: Record<PullStatus, string> = { Scheduled: 'bg-muted-foreground', Due: 'bg-warning', Overdue: 'bg-destructive', 'In testing': 'bg-primary', Tested: 'bg-success', Flagged: 'bg-destructive' }

export function PullCalendar({ points, initialMonth = '2026-10' }: { points: TimePoint[]; initialMonth?: string }) {
  const [month, setMonth] = useState(initialMonth)
  const [y, m] = month.split('-').map(Number)
  const first = new Date(Date.UTC(y, m - 1, 1))
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate()
  const offset = (first.getUTCDay() + 6) % 7
  const cells = Array.from({ length: Math.ceil((offset + daysInMonth) / 7) * 7 }, (_, i) => i - offset + 1)
  const shift = (delta: number) => {
    const d = new Date(Date.UTC(y, m - 1 + delta, 1))
    setMonth(d.toISOString().slice(0, 7))
  }
  const monthLabel = first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold" aria-live="polite">
          {monthLabel}
        </h3>
        <div className="flex gap-1">
          <Button size="icon-sm" variant="outline" onClick={() => shift(-1)} aria-label="Previous month">
            <ChevronLeft />
          </Button>
          <Button size="icon-sm" variant="outline" onClick={() => shift(1)} aria-label="Next month">
            <ChevronRight />
          </Button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <div className="grid min-w-[560px] grid-cols-7 overflow-hidden rounded-md border bg-border" style={{ gap: 1 }}>
          {WEEKDAYS.map((d) => (
            <div key={d} className="bg-muted px-2 py-1.5 text-xs font-medium text-muted-foreground">
              {d}
            </div>
          ))}
          {cells.map((day, i) => {
            const inMonth = day >= 1 && day <= daysInMonth
            const iso = inMonth ? `${month}-${String(day).padStart(2, '0')}` : ''
            const pulls = inMonth ? points.filter((p) => p.scheduled === iso) : []
            return (
              <div key={i} className={cn('flex min-h-20 flex-col gap-1 p-1.5', inMonth ? 'bg-card' : 'bg-muted/50')}>
                {inMonth && <span className={cn('text-xs tabular-nums', iso === '2026-10-13' ? 'flex size-5 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground' : 'text-muted-foreground')}>{day}</span>}
                {pulls.map((p) => (
                  <Link key={`${p.studyId}-${p.label}`} href={`/stability/${p.studyId}?tab=schedule`} className="flex items-center gap-1 rounded bg-muted px-1 py-0.5 text-[11px] leading-tight hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <span className={cn('size-1.5 shrink-0 rounded-full', dotTone[p.status])} aria-hidden />
                    <span className="truncate">{`${p.studyId.slice(-4)} ${p.label}`}</span>
                    <span className="sr-only">{`, ${p.status}`}</span>
                  </Link>
                ))}
              </div>
            )
          })}
        </div>
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {(['Scheduled', 'Due', 'Overdue', 'In testing', 'Tested'] as const).map((s) => (
          <li key={s} className="flex items-center gap-1.5">
            <span className={cn('size-2 rounded-full', dotTone[s])} aria-hidden />
            {s}
          </li>
        ))}
      </ul>
    </div>
  )
}
