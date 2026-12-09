import Link from 'next/link'
import { ModuleSubnav, ToneBadge, type StatusTone } from '@/components/ilcp/ops/ops-shared'
import { cn } from '@/lib/utils'
import { levelFor, type Grade, type Level, type MonitoringPoint, type RecordStatus, type ReviewStatus } from '@/lib/em-data'

const levelTones: Record<Level, StatusTone> = { Pending: 'neutral', 'Within limits': 'success', Alert: 'warning', Action: 'danger' }
const statusTones: Record<RecordStatus, StatusTone> = { Sampled: 'neutral', Incubating: 'info', 'Result entered': 'info', 'Under review': 'warning', Closed: 'success' }
const reviewTones: Record<ReviewStatus, StatusTone> = { 'Not required': 'neutral', Pending: 'warning', 'In review': 'info', Completed: 'success' }

export const LevelBadge = ({ level }: { level: Level }) => <ToneBadge value={level} tones={levelTones} />
export const RecordStatusBadge = ({ status }: { status: RecordStatus }) => <ToneBadge value={status} tones={statusTones} />
export const ReviewStatusBadge = ({ status }: { status: ReviewStatus }) => <ToneBadge value={status} tones={reviewTones} />

export function GradeChip({ grade }: { grade: Grade }) {
  return (
    <span className="inline-flex h-6 min-w-14 items-center justify-center rounded border bg-muted px-1.5 font-mono text-xs font-semibold">
      {`Grade ${grade}`}
    </span>
  )
}

export function EmSubnav() {
  return (
    <ModuleSubnav
      label="Environmental monitoring"
      items={[
        { href: '/environmental-monitoring', label: 'Dashboard' },
        { href: '/environmental-monitoring/register', label: 'Monitoring register' },
        { href: '/environmental-monitoring/points', label: 'Monitoring points' },
        { href: '/environmental-monitoring/trends', label: 'Trend reports' },
        { href: '/environmental-monitoring/new', label: 'Create record' },
      ]}
    />
  )
}

export function RecordLink({ id }: { id: string }) {
  return (
    <Link href={`/environmental-monitoring/${id}`} className="font-mono text-xs font-medium text-primary underline-offset-4 hover:underline">
      {id}
    </Link>
  )
}

const fmt = (n: number) => n.toLocaleString('en-GB')

export function ThresholdBar({ point, result, compact = false }: { point: MonitoringPoint; result: number | null; compact?: boolean }) {
  const max = point.actionLevel * 1.5
  const pct = (v: number) => `${Math.min(100, (v / max) * 100)}%`
  const level = levelFor(result, point)
  const fill = level === 'Action' ? 'bg-destructive' : level === 'Alert' ? 'bg-warning' : 'bg-success'
  const summary = result === null ? 'Result pending' : `${fmt(result)} ${point.unit}, alert ${fmt(point.alertLevel)}, action ${fmt(point.actionLevel)}: ${level}`

  return (
    <div className={cn('flex flex-col gap-1', compact ? 'min-w-36' : 'w-full')} role="img" aria-label={summary}>
      <div className={cn('relative w-full rounded-full bg-muted', compact ? 'h-2' : 'h-3')}>
        {result !== null && <span className={cn('absolute inset-y-0 left-0 rounded-full', fill)} style={{ width: pct(Math.max(result, max * 0.02)) }} />}
        <span className="absolute -inset-y-1 w-0.5 bg-warning" style={{ left: pct(point.alertLevel) }} aria-hidden />
        <span className="absolute -inset-y-1 w-0.5 bg-destructive" style={{ left: pct(point.actionLevel) }} aria-hidden />
      </div>
      {!compact && (
        <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
          <span>{result === null ? 'Result pending' : `Result ${fmt(result)} ${point.unit}`}</span>
          <span className="flex gap-3">
            <span className="flex items-center gap-1">
              <span className="h-3 w-0.5 bg-warning" aria-hidden />
              {`Alert ${fmt(point.alertLevel)}`}
            </span>
            <span className="flex items-center gap-1">
              <span className="h-3 w-0.5 bg-destructive" aria-hidden />
              {`Action ${fmt(point.actionLevel)}`}
            </span>
          </span>
        </div>
      )}
    </div>
  )
}
