'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Sparkles, type LucideIcon } from 'lucide-react'
import { StatusBadge, type StatusTone } from '@/components/ilcp/status-badge'
import { WorkflowTimeline, type TimelineStep } from '@/components/ilcp/workflow-timeline'
import { cn } from '@/lib/utils'
import { daysUntil, formatDate, formatDateTime } from '@/lib/format'

export { Detail, ProposedTag, SectionCard, staticNotice } from '@/components/ilcp/samples/sample-shared'
export type { StatusTone }

export type HistoryEntry = { at: string; actor: string; action: string; detail?: string }

export function ToneBadge<T extends string>({ value, tones, className }: { value: T; tones: Record<T, StatusTone>; className?: string }) {
  return (
    <StatusBadge tone={tones[value]} className={className}>
      {value}
    </StatusBadge>
  )
}

export function IllustrativeTag({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-md border border-dashed border-warning/50 px-1.5 py-px text-[10px] font-medium uppercase tracking-wide text-warning', className)}>
      <Sparkles className="size-2.5" aria-hidden />
      Illustrative
    </span>
  )
}

export function ModuleSubnav({ label, items }: { label: string; items: { href: string; label: string }[] }) {
  const pathname = usePathname()
  return (
    <nav aria-label={label} className="mb-6 flex gap-1 overflow-x-auto border-b">
      {items.map((item) => {
        const active = pathname === item.href
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={cn('-mb-px shrink-0 border-b-2 px-3 py-2 text-sm font-medium transition-colors', active ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground')}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}

export type Kpi = { label: string; value: number | string; icon: LucideIcon; href: string; tone?: 'danger' | 'warning' | 'success' }
const kpiTones = { danger: 'text-destructive', warning: 'text-warning', success: 'text-success' }

export function KpiGrid({ items }: { items: Kpi[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
      {items.map((k) => (
        <li key={k.label}>
          <Link href={k.href} className="flex h-full flex-col gap-2 rounded-xl border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-accent/40">
            <span className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              {k.label}
              <k.icon className="size-4 shrink-0" aria-hidden />
            </span>
            <span className={cn('text-2xl font-semibold tabular-nums', k.tone ? kpiTones[k.tone] : 'text-foreground')}>{k.value}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export type AlertItem = { id: string; href: string; title: string; meta: string; badge?: React.ReactNode; tone: 'danger' | 'warning' }

export function AlertList({ items, empty }: { items: AlertItem[]; empty: string }) {
  if (items.length === 0) return <p className="text-sm text-muted-foreground">{empty}</p>
  return (
    <ul className="flex flex-col divide-y rounded-lg border">
      {items.map((a) => (
        <li key={a.id} className={cn('flex flex-wrap items-center gap-3 border-l-4 p-3', a.tone === 'danger' ? 'border-l-destructive' : 'border-l-warning')}>
          <div className="flex min-w-0 flex-1 flex-col">
            <Link href={a.href} className="truncate text-sm font-medium hover:underline">
              {a.title}
            </Link>
            <span className="text-xs text-muted-foreground">{a.meta}</span>
          </div>
          {a.badge}
        </li>
      ))}
    </ul>
  )
}

export function StageBars({ items }: { items: { label: string; count: number; final?: boolean }[] }) {
  const max = Math.max(1, ...items.map((i) => i.count))
  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
      {items.map((s) => (
        <li key={s.label} className="flex flex-col gap-1.5 rounded-lg border p-3">
          <span className="text-xs text-muted-foreground">{s.label}</span>
          <span className="text-lg font-semibold tabular-nums">{s.count}</span>
          <span className="h-1 rounded-full bg-muted" aria-hidden>
            <span className={cn('block h-full rounded-full', s.final ? 'bg-success' : 'bg-primary')} style={{ width: `${(s.count / max) * 100}%` }} />
          </span>
        </li>
      ))}
    </ul>
  )
}

export function FlowSteps({ steps }: { steps: { label: string; href: string }[] }) {
  return (
    <ol className="flex flex-wrap gap-2">
      {steps.map((step, i) => (
        <li key={step.label}>
          <Link href={step.href} className="inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition-colors hover:border-primary/40 hover:bg-accent/40">
            <span className="flex size-5 items-center justify-center rounded-full bg-muted text-[11px] font-medium tabular-nums">{i + 1}</span>
            {step.label}
          </Link>
        </li>
      ))}
    </ol>
  )
}

export function StageTimeline({ stages, current, dates = [], terminated, label }: { stages: readonly string[]; current: number; dates?: (string | undefined)[]; terminated?: boolean; label: string }) {
  const steps: TimelineStep[] = stages.map((stage, i) => ({
    label: stage,
    state: i < current ? 'complete' : i === current ? (terminated ? 'terminated' : 'current') : 'upcoming',
    date: i <= current ? dates[i] : undefined,
  }))
  return <WorkflowTimeline steps={steps} label={label} />
}

export function DateFlag({ date, warnWithin = 30, past = 'Overdue', soon = 'Due' }: { date?: string; warnWithin?: number; past?: string; soon?: string }) {
  if (!date) return <span className="text-sm text-muted-foreground">—</span>
  const days = daysUntil(date)
  const overdue = days < 0
  const warn = !overdue && days <= warnWithin
  return (
    <span className={cn('flex flex-col text-sm tabular-nums', overdue && 'font-medium text-destructive')}>
      {formatDate(date)}
      {overdue && (
        <span className="text-xs font-normal">
          {past} {-days} {-days === 1 ? 'day' : 'days'} ago
        </span>
      )}
      {warn && (
        <span className="text-xs font-normal text-warning">
          {soon} in {days} {days === 1 ? 'day' : 'days'}
        </span>
      )}
    </span>
  )
}

export function UsageMeter({ value, limit, unit, label }: { value: number; limit: number; unit: string; label: string }) {
  const pct = Math.min(100, Math.round((value / limit) * 100))
  const tone = pct >= 90 ? 'bg-destructive' : pct >= 75 ? 'bg-warning' : 'bg-success'
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between gap-2 text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium tabular-nums">
          {value.toLocaleString('en-US')} / {limit.toLocaleString('en-US')} {unit}
        </span>
      </div>
      <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} className="h-2 overflow-hidden rounded-full bg-muted">
        <span className={cn('block h-full rounded-full', tone)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export function HistoryList({ entries }: { entries: HistoryEntry[] }) {
  if (entries.length === 0) return <p className="text-sm text-muted-foreground">No history recorded.</p>
  return (
    <ol className="flex flex-col">
      {[...entries].reverse().map((e, i) => (
        <li key={`${e.at}-${i}`} className="relative flex gap-3 pb-4 pl-5 last:pb-0">
          <span className="absolute left-[5px] top-1.5 size-2 rounded-full bg-primary" aria-hidden />
          {i < entries.length - 1 && <span className="absolute bottom-0 left-[8px] top-4 w-px bg-border" aria-hidden />}
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="text-sm font-medium">{e.action}</span>
            <span className="text-xs text-muted-foreground">
              {formatDateTime(e.at)} · {e.actor}
            </span>
            {e.detail && <span className="text-sm text-muted-foreground text-pretty">{e.detail}</span>}
          </div>
        </li>
      ))}
    </ol>
  )
}

export function EmptyNote({ children }: { children: React.ReactNode }) {
  return <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">{children}</p>
}
