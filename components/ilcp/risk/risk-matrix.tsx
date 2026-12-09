import { SCORE_LABELS, SCORE_SCALE } from '@/lib/risk-workflow'
import type { FailureMode, RiskLevel } from '@/lib/types'
import { cn } from '@/lib/utils'

const cellLevel = (severity: number, occurrence: number): RiskLevel => {
  const score = severity * occurrence
  return score >= 15 ? 'High' : score >= 6 ? 'Medium' : 'Low'
}

const levelClasses: Record<RiskLevel, string> = {
  High: 'bg-destructive/12 text-destructive',
  Medium: 'bg-warning/12 text-warning',
  Low: 'bg-success/10 text-success',
}

function Matrix({ title, description, points }: { title: string; description: string; points: { severity: number; occurrence: number }[] }) {
  const count = (s: number, o: number) => points.filter((p) => p.severity === s && p.occurrence === o).length
  const severities = [...SCORE_SCALE].reverse()

  return (
    <figure className="flex min-w-0 flex-col gap-3">
      <figcaption className="flex flex-col gap-0.5">
        <span className="text-sm font-medium">{title}</span>
        <span className="text-xs text-muted-foreground">{description}</span>
      </figcaption>
      <div className="overflow-x-auto">
        <table className="w-full min-w-72 border-separate border-spacing-1 text-xs">
          <caption className="sr-only">
            {title}: number of failure modes by severity (rows) and occurrence (columns)
          </caption>
          <thead>
            <tr>
              <th scope="col" className="w-20 text-left font-medium text-muted-foreground">
                <span className="sr-only">Severity</span>
              </th>
              {SCORE_SCALE.map((o) => (
                <th key={o} scope="col" className="pb-1 text-center font-medium text-muted-foreground">
                  <span className="block tabular-nums">O{o}</span>
                  <span className="hidden text-[10px] font-normal sm:block">{SCORE_LABELS.occurrence[o - 1]}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {severities.map((s) => (
              <tr key={s}>
                <th scope="row" className="pr-1 text-left font-medium text-muted-foreground">
                  <span className="tabular-nums">S{s}</span>
                  <span className="block text-[10px] font-normal">{SCORE_LABELS.severity[s - 1]}</span>
                </th>
                {SCORE_SCALE.map((o) => {
                  const n = count(s, o)
                  const level = cellLevel(s, o)
                  return (
                    <td key={o} className={cn('h-10 rounded-md text-center align-middle font-semibold tabular-nums', levelClasses[level], n === 0 && 'font-normal opacity-60')}>
                      <span aria-hidden>{n || ''}</span>
                      <span className="sr-only">
                        Severity {s}, occurrence {o}, {level} zone: {n} failure mode{n === 1 ? '' : 's'}
                      </span>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  )
}

export function RiskMatrix({ failureModes }: { failureModes: FailureMode[] }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-8 md:grid-cols-2">
        <Matrix title="Inherent risk" description="Before additional mitigation." points={failureModes.map((f) => ({ severity: f.severity, occurrence: f.occurrence }))} />
        <Matrix
          title="Residual risk"
          description="After recorded mitigations. Severity is unchanged by mitigation."
          points={failureModes.map((f) => ({ severity: f.severity, occurrence: f.residualOccurrence ?? f.occurrence }))}
        />
      </div>
      <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground" aria-label="Matrix legend">
        {(['High', 'Medium', 'Low'] as const).map((level) => (
          <li key={level} className="flex items-center gap-1.5">
            <span className={cn('size-3 rounded-sm', levelClasses[level])} aria-hidden />
            {level} zone
          </li>
        ))}
        <li>Zones use severity × occurrence; detection is reflected in each failure mode&apos;s RPN.</li>
      </ul>
    </div>
  )
}
