'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Lightbulb } from 'lucide-react'
import { StatusBadge, type StatusTone } from '@/components/ilcp/status-badge'
import { WorkflowTimeline, type TimelineStep } from '@/components/ilcp/workflow-timeline'
import { cn } from '@/lib/utils'
import { daysUntil, formatDate } from '@/lib/format'
import { SAMPLE_LIFECYCLE, isOverdue, type AcceptanceStatus, type CheckResult, type ReviewDecision, type Sample, type SamplePriority, type SampleStatus, type TestStatus } from '@/lib/sample-data'

const statusClasses: Record<SampleStatus, string> = {
  Received: 'border-border bg-muted text-foreground',
  'Under Testing': 'border-info/25 bg-info/10 text-info',
  Review: 'border-warning/30 bg-warning/10 text-warning',
  Approved: 'border-primary/25 bg-primary/10 text-primary',
  Completed: 'border-success/25 bg-success/10 text-success',
  Disposed: 'border-border bg-muted text-muted-foreground',
}

export function SampleStatusBadge({ status }: { status: SampleStatus }) {
  return (
    <StatusBadge className={statusClasses[status]}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {status}
    </StatusBadge>
  )
}

const priorityTones: Record<SamplePriority, StatusTone> = { Routine: 'neutral', Urgent: 'warning', Critical: 'danger' }
export function SamplePriorityBadge({ priority }: { priority: SamplePriority }) {
  return <StatusBadge tone={priorityTones[priority]}>{priority}</StatusBadge>
}

const acceptanceTones: Record<AcceptanceStatus, StatusTone> = { Pending: 'neutral', Accepted: 'success', 'Accepted with deviation': 'warning', Rejected: 'danger' }
export function AcceptanceBadge({ status }: { status: AcceptanceStatus }) {
  return <StatusBadge tone={acceptanceTones[status]}>{status}</StatusBadge>
}

const checkTones: Record<CheckResult, StatusTone> = { Pass: 'success', Fail: 'danger', 'N/A': 'neutral' }
export function CheckBadge({ result }: { result: CheckResult }) {
  return <StatusBadge tone={checkTones[result]}>{result}</StatusBadge>
}

const testTones: Record<TestStatus, StatusTone> = { 'Not started': 'neutral', 'In progress': 'info', Completed: 'success' }
export function TestStatusBadge({ status }: { status: TestStatus }) {
  return <StatusBadge tone={testTones[status]}>{status}</StatusBadge>
}

const decisionTones: Record<ReviewDecision, StatusTone> = { Pending: 'neutral', Approved: 'success', 'Changes requested': 'warning', Rejected: 'danger' }
export function DecisionBadge({ decision }: { decision: ReviewDecision }) {
  return <StatusBadge tone={decisionTones[decision]}>{decision}</StatusBadge>
}

export function ProposedTag({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-md border border-dashed border-primary/40 px-1.5 py-px text-[10px] font-medium uppercase tracking-wide text-primary', className)}>
      <Lightbulb className="size-2.5" aria-hidden />
      Proposed
    </span>
  )
}

export function DueLabel({ sample }: { sample: Sample }) {
  const overdue = isOverdue(sample)
  const days = daysUntil(sample.dueDate)
  return (
    <span className={cn('flex flex-col', overdue ? 'font-medium text-destructive' : days <= 1 && !['Approved', 'Completed', 'Disposed'].includes(sample.status) ? 'font-medium text-warning' : undefined)}>
      {formatDate(sample.dueDate)}
      {overdue && <span className="text-xs font-normal">Overdue by {-days} {-days === 1 ? 'day' : 'days'}</span>}
    </span>
  )
}

export function SampleLifecycle({ sample }: { sample: Sample }) {
  const current = SAMPLE_LIFECYCLE.indexOf(sample.status)
  const steps: TimelineStep[] = SAMPLE_LIFECYCLE.map((stage, index) => ({
    label: stage,
    state: index === current ? (stage === 'Disposed' ? 'complete' : 'current') : index < current ? 'complete' : 'upcoming',
    date: index <= current ? sample.stageDates[stage] : undefined,
  }))
  return <WorkflowTimeline steps={steps} label={`Lifecycle of ${sample.id}`} />
}

const subnav = [
  { href: '/samples', label: 'Dashboard' },
  { href: '/samples/register', label: 'Sample register' },
  { href: '/samples/new', label: 'Register sample' },
  { href: '/samples/tests', label: 'Test master' },
  { href: '/samples/planning', label: 'Test planning' },
  { href: '/samples/worksheets', label: 'Worksheets & COA' },
  { href: '/samples/commercial', label: 'Commercial' },
  { href: '/samples/masters', label: 'Masters' },
]

export function SampleSubnav() {
  const pathname = usePathname()
  return (
    <nav aria-label="Sample management" className="mb-6 flex gap-1 overflow-x-auto border-b">
      {subnav.map((item) => {
        const active = pathname === item.href
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={cn('-mb-px shrink-0 whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium transition-colors', active ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground')}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}

function hash(text: string) {
  let h = 2166136261
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)
    return ((h ^= h >>> 16) >>> 0) / 4294967296
  }
}

function QrPlaceholder({ value, className }: { value: string; className?: string }) {
  const size = 21
  const rand = hash(value)
  const finder = (x: number, y: number) => {
    for (const [fx, fy] of [[0, 0], [size - 7, 0], [0, size - 7]]) {
      const dx = x - fx
      const dy = y - fy
      if (dx >= 0 && dx < 7 && dy >= 0 && dy < 7) return dx === 0 || dx === 6 || dy === 0 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4) ? 1 : 0
    }
    return -1
  }
  const cells: [number, number][] = []
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const f = finder(x, y)
      if (f === 1 || (f === -1 && rand() > 0.52)) cells.push([x, y])
    }
  return (
    <svg viewBox={`-1 -1 ${size + 2} ${size + 2}`} className={cn('bg-white', className)} role="img" aria-label={`QR code placeholder for ${value}`} shapeRendering="crispEdges">
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="#111" />
      ))}
    </svg>
  )
}

function BarcodePlaceholder({ value }: { value: string }) {
  const rand = hash(value + 'bar')
  const bars: { x: number; w: number }[] = []
  let x = 0
  while (x < 120) {
    const w = 1 + Math.floor(rand() * 3)
    if (rand() > 0.4) bars.push({ x, w })
    x += w + 1
  }
  return (
    <svg viewBox="0 0 120 28" preserveAspectRatio="none" className="h-9 w-full bg-white" role="img" aria-label={`Barcode placeholder for ${value}`} shapeRendering="crispEdges">
      {bars.map((b) => (
        <rect key={b.x} x={b.x} y={0} width={b.w} height={28} fill="#111" />
      ))}
    </svg>
  )
}

export type LabelData = Pick<Sample, 'id' | 'batchNumber' | 'receivedDate'> & { status: string; sampleType: string; storageCondition: string }

export function SampleLabel({ sample, compact }: { sample: LabelData; compact?: boolean }) {
  return (
    <figure aria-label={`Label preview for ${sample.id}`} className={cn('rounded-lg border-2 border-dashed border-border bg-white p-3 text-neutral-900 shadow-sm', compact ? 'w-full max-w-xs' : 'w-full max-w-sm')}>
      <div className="flex items-start justify-between gap-2 border-b border-neutral-300 pb-2">
        <div className="flex flex-col">
          <span className="text-[10px] font-medium uppercase tracking-wider text-neutral-500">ILCP · Sample label</span>
          <span className="font-mono text-base font-bold">{sample.id}</span>
        </div>
        <span className="rounded border border-neutral-900 px-1.5 py-0.5 text-[10px] font-bold uppercase">{sample.status}</span>
      </div>
      <div className="flex gap-3 py-2">
        <QrPlaceholder value={sample.id} className="size-20 shrink-0" />
        <dl className="grid min-w-0 flex-1 grid-cols-[auto_1fr] gap-x-2 gap-y-0.5 text-[11px] leading-tight">
          <dt className="text-neutral-500">Type</dt>
          <dd className="truncate font-medium">{sample.sampleType}</dd>
          <dt className="text-neutral-500">Batch</dt>
          <dd className="truncate font-mono font-medium">{sample.batchNumber}</dd>
          <dt className="text-neutral-500">Received</dt>
          <dd className="font-medium">{formatDate(sample.receivedDate)}</dd>
          <dt className="text-neutral-500">Storage</dt>
          <dd className="font-medium">{sample.storageCondition}</dd>
        </dl>
      </div>
      <BarcodePlaceholder value={sample.id} />
      <figcaption className="mt-1 text-center font-mono text-[10px] tracking-[0.3em]">{sample.id.replace(/-/g, '')}</figcaption>
    </figure>
  )
}

export function SampleIdentityPanel({ sample }: { sample: Sample }) {
  const items: [string, React.ReactNode][] = [
    ['Sample type', sample.sampleType],
    ['Batch number', <span key="b" className="font-mono text-xs">{sample.batchNumber}</span>],
    ['Product / material', sample.product],
    ['Quantity', `${sample.quantity} ${sample.unit} · ${sample.containerCount} containers`],
    ['Storage condition', sample.storageCondition],
    ['Location', sample.storageLocation],
    ['Assigned analyst', sample.assignedAnalyst ?? <span key="a" className="text-muted-foreground">Not allocated</span>],
    ['Due date', <DueLabel key="d" sample={sample} />],
  ]
  return (
    <section aria-label="Sample identity" className="mb-6 flex flex-col gap-5 rounded-xl border bg-card p-5 md:flex-row">
      <div className="flex shrink-0 items-center gap-4 md:flex-col md:items-start md:border-r md:pr-6">
        <QrPlaceholder value={sample.id} className="size-24 rounded-md border p-1" />
        <div className="flex flex-col gap-1.5">
          <span className="text-xs text-muted-foreground">Sample ID</span>
          <span className="font-mono text-xl font-semibold tracking-tight text-foreground">{sample.id}</span>
          <div className="flex flex-wrap gap-1.5">
            <SampleStatusBadge status={sample.status} />
            <SamplePriorityBadge priority={sample.priority} />
          </div>
        </div>
      </div>
      <dl className="grid flex-1 grid-cols-2 gap-x-6 gap-y-4 lg:grid-cols-4">
        {items.map(([label, value]) => (
          <div key={label} className="flex min-w-0 flex-col gap-1">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="text-sm text-foreground text-pretty">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export function SectionCard({ title, description, action, children, className, id }: { title: React.ReactNode; description?: string; action?: React.ReactNode; children: React.ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={cn('flex flex-col gap-4 rounded-xl border bg-card p-5', className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">{title}</h2>
          {description && <p className="text-xs text-muted-foreground text-pretty">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

export function Detail({ label, children, className }: { label: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-1', className)}>
      <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">{label}</dt>
      <dd className="flex flex-col items-start gap-0.5 text-sm text-foreground text-pretty">{children}</dd>
    </div>
  )
}

export function ProgressBar({ done, total, label }: { done: number; total: number; label: string }) {
  const pct = total ? Math.round((done / total) * 100) : 0
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium tabular-nums text-foreground">
          {done} of {total} tests
        </span>
      </div>
      <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} className="h-2 overflow-hidden rounded-full bg-muted">
        <span className="block h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export function staticNotice(action: string) {
  return `${action} — static preview, no change was saved`
}
