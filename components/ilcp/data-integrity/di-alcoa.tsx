'use client'

import { useState } from 'react'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { Detail, IllustrativeTag, SectionCard } from '@/components/ilcp/ops/ops-shared'
import { ScoreBar } from '@/components/ilcp/advanced/trend-chart'
import { DiSubnav, FindingLink, HeatCell, HeatLegend, RiskBadge, scoreTone } from '@/components/ilcp/data-integrity/di-ui'
import { ALCOA, ALCOA_ALERT, ALCOA_TARGET, alcoaScore, findings, systems } from '@/lib/di-data'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'

const DEFINITIONS: Record<(typeof ALCOA)[number], string> = {
  Attributable: 'Who performed the action and when is recorded.',
  Legible: 'Data is readable and permanent throughout its lifecycle.',
  Contemporaneous: 'Recorded at the time the activity is performed.',
  Original: 'The first capture of data, or a certified true copy.',
  Accurate: 'Free from errors; edits are documented and justified.',
  Complete: 'All data including repeats and reprocessing is retained.',
  Consistent: 'Sequence and timestamps are coherent across records.',
  Enduring: 'Stored on durable, controlled media for the retention period.',
  Available: 'Retrievable for review and inspection when needed.',
}

export function DiAlcoa() {
  const [selected, setSelected] = useState(systems[0].id)
  const sys = systems.find((x) => x.id === selected) ?? systems[0]
  const sysFindings = findings.filter((f) => f.systemId === sys.id)

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Data integrity', href: '/data-integrity' }, { label: 'ALCOA+ monitoring' }]}
        eyebrow="Data integrity"
        title="ALCOA+ monitoring"
        description="Assessment of each GxP system against the nine ALCOA+ principles, with gaps linked to open findings."
      />
      <DiSubnav />
      <div className="flex flex-col gap-6">
        <DemoNotice>Scores are illustrative values entered by the reviewer. No automated monitoring calculation is performed.</DemoNotice>

        <SectionCard title="ALCOA+ assessment table" description={`Target ${ALCOA_TARGET}, alert level ${ALCOA_ALERT}. Select a system to see its principle breakdown.`}>
          <div className="overflow-x-auto">
            <table className="w-full border-separate border-spacing-1 text-sm">
              <caption className="sr-only">ALCOA+ assessment by system</caption>
              <thead>
                <tr className="text-xs text-muted-foreground">
                  <th scope="col" className="min-w-52 text-left font-medium">System</th>
                  {ALCOA.map((p) => (
                    <th key={p} scope="col" className="min-w-16 px-1 text-center text-[11px] font-medium">{p}</th>
                  ))}
                  <th scope="col" className="min-w-16 text-center font-medium">Overall</th>
                  <th scope="col" className="text-center font-medium">Last review</th>
                </tr>
              </thead>
              <tbody>
                {systems.map((x) => (
                  <tr key={x.id} className={cn(x.id === sys.id && '[&>th]:bg-accent')}>
                    <th scope="row" className="rounded pr-2 text-left font-normal">
                      <button type="button" onClick={() => setSelected(x.id)} aria-pressed={x.id === sys.id} className="flex w-full flex-col rounded px-2 py-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        <span className="text-sm font-medium">{x.name}</span>
                        <span className="font-mono text-[11px] text-muted-foreground">{x.id}</span>
                      </button>
                    </th>
                    {ALCOA.map((p) => (
                      <td key={p}>
                        <HeatCell value={x.scores[p]} />
                      </td>
                    ))}
                    <td>
                      <HeatCell value={alcoaScore(x)} className="ring-1 ring-current/30" />
                    </td>
                    <td className="whitespace-nowrap px-2 text-center text-xs tabular-nums text-muted-foreground">{formatDate(x.lastReview)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <HeatLegend />
        </SectionCard>

        <div className="grid gap-6 lg:grid-cols-3">
          <SectionCard title={`${sys.name} · principle breakdown`} className="lg:col-span-2" action={<IllustrativeTag />}>
            <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {ALCOA.map((p) => (
                <li key={p} className="flex flex-col gap-1">
                  <ScoreBar label={p} value={sys.scores[p]} />
                  <span className={cn('text-xs', scoreTone(sys.scores[p]) === 'good' ? 'text-muted-foreground' : 'text-foreground')}>{DEFINITIONS[p]}</span>
                </li>
              ))}
            </ul>
          </SectionCard>
          <SectionCard title="System profile">
            <dl className="grid gap-3">
              <Detail label="Business area">{sys.area}</Detail>
              <Detail label="System owner">{sys.owner}</Detail>
              <Detail label="Risk level">
                <RiskBadge value={sys.risk} />
              </Detail>
              <Detail label="Overall score">{alcoaScore(sys)}%</Detail>
              <Detail label="Related findings">
                {sysFindings.length ? (
                  <span className="flex flex-wrap gap-2">
                    {sysFindings.map((f) => (
                      <FindingLink key={f.id} id={f.id} />
                    ))}
                  </span>
                ) : (
                  'None'
                )}
              </Detail>
            </dl>
          </SectionCard>
        </div>
      </div>
    </>
  )
}
