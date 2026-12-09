import { cn } from '@/lib/utils'

export type TrendSeries = { label: string; values: (number | null)[]; className: string }
export type TrendLimit = { label: string; value: number; tone: 'warning' | 'danger' | 'neutral' }

const W = 640
const H = 240
const PAD = { top: 16, right: 16, bottom: 32, left: 44 }
const limitStroke = { warning: 'stroke-warning', danger: 'stroke-destructive', neutral: 'stroke-muted-foreground' }
const limitText = { warning: 'fill-warning', danger: 'fill-destructive', neutral: 'fill-muted-foreground' }

/** Lightweight static line chart with optional limit lines. Illustrative only; no statistics are computed. */
export function TrendChart({ title, labels, series, limits = [], unit, min, max, className }: { title: string; labels: string[]; series: TrendSeries[]; limits?: TrendLimit[]; unit?: string; min?: number; max?: number; className?: string }) {
  const all = [...series.flatMap((s) => s.values.filter((v): v is number => v !== null)), ...limits.map((l) => l.value)]
  const lo = min ?? Math.floor(Math.min(...all) - 1)
  const hi = max ?? Math.ceil(Math.max(...all) + 1)
  const span = hi - lo || 1
  const innerW = W - PAD.left - PAD.right
  const innerH = H - PAD.top - PAD.bottom
  const x = (i: number) => PAD.left + (labels.length <= 1 ? innerW / 2 : (i / (labels.length - 1)) * innerW)
  const y = (v: number) => PAD.top + innerH - ((v - lo) / span) * innerH
  const ticks = Array.from({ length: 5 }, (_, i) => lo + (span * i) / 4)

  return (
    <figure className={cn('flex flex-col gap-3', className)}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={title} className="h-auto w-full text-xs">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} className="stroke-border" strokeWidth={1} />
            <text x={PAD.left - 8} y={y(t)} textAnchor="end" dominantBaseline="middle" className="fill-muted-foreground text-[11px] tabular-nums">
              {Number.isInteger(t) ? t : t.toFixed(1)}
            </text>
          </g>
        ))}
        {labels.map((l, i) => (
          <text key={l} x={x(i)} y={H - 10} textAnchor="middle" className="fill-muted-foreground text-[11px]">
            {l}
          </text>
        ))}
        {limits.map((l) => (
          <g key={l.label}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(l.value)} y2={y(l.value)} className={limitStroke[l.tone]} strokeWidth={1.5} strokeDasharray="6 4" />
            <text x={W - PAD.right} y={y(l.value) - 5} textAnchor="end" className={cn('text-[11px] font-medium', limitText[l.tone])}>
              {l.label} {l.value}
              {unit ? ` ${unit}` : ''}
            </text>
          </g>
        ))}
        {series.map((s) => {
          const pts = s.values.map((v, i) => (v === null ? null : [x(i), y(v)] as const))
          const d = pts.reduce((acc, p, i) => (p ? `${acc}${acc && pts[i - 1] ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}` : acc), '')
          return (
            <g key={s.label} className={s.className}>
              <path d={d} fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" />
              {pts.map((p, i) => (p ? <circle key={i} cx={p[0]} cy={p[1]} r={3.5} fill="currentColor" className="stroke-card" strokeWidth={1.5} /> : null))}
            </g>
          )
        })}
      </svg>
      <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {series.map((s) => (
          <span key={s.label} className="inline-flex items-center gap-1.5">
            <span className={cn('size-2.5 rounded-full bg-current', s.className)} aria-hidden />
            {s.label}
          </span>
        ))}
        {limits.map((l) => (
          <span key={l.label} className="inline-flex items-center gap-1.5">
            <span className={cn('h-0 w-4 border-t-2 border-dashed', l.tone === 'danger' ? 'border-destructive' : l.tone === 'warning' ? 'border-warning' : 'border-muted-foreground')} aria-hidden />
            {l.label}
          </span>
        ))}
      </figcaption>
      <table className="sr-only">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th scope="col">Point</th>
            {series.map((s) => (
              <th key={s.label} scope="col">
                {s.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {labels.map((l, i) => (
            <tr key={l}>
              <th scope="row">{l}</th>
              {series.map((s) => (
                <td key={s.label}>{s.values[i] ?? 'no result'}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}

/** Horizontal score bar, used for ALCOA+ and risk scoring visuals. */
export function ScoreBar({ label, value, max = 100, suffix = '%' }: { label: string; value: number; max?: number; suffix?: string }) {
  const pct = Math.round((value / max) * 100)
  const tone = pct >= 90 ? 'bg-success' : pct >= 75 ? 'bg-warning' : 'bg-destructive'
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between gap-2 text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium tabular-nums">
          {value}
          {suffix}
        </span>
      </div>
      <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} className="h-2 overflow-hidden rounded-full bg-muted">
        <span className={cn('block h-full rounded-full', tone)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
