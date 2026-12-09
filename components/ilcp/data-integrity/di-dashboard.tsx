'use client'

import Link from 'next/link'
import { ClipboardCheck, FileSearch, KeyRound, Plus, ShieldAlert, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { AlertList, FlowSteps, KpiGrid, SectionCard, StageBars, type AlertItem } from '@/components/ilcp/ops/ops-shared'
import { ScoreBar } from '@/components/ilcp/advanced/trend-chart'
import { DiSubnav, HeatCell, HeatLegend, RiskBadge, ReviewStatusBadge } from '@/components/ilcp/data-integrity/di-ui'
import { ALCOA, RISK_LEVELS, REVIEW_TYPES, alcoaScore, findings, principleAverage, reviews, systemName, systems } from '@/lib/di-data'

const flow = [
  { label: 'DI dashboard', href: '/data-integrity' },
  { label: 'ALCOA+ monitoring', href: '/data-integrity/alcoa' },
  { label: 'Audit trail review', href: '/data-integrity/audit-trail' },
  { label: 'Access review', href: '/data-integrity/access' },
  { label: 'Electronic records', href: '/data-integrity/records' },
  { label: 'Finding detail', href: '/data-integrity/findings/DIF-26-021' },
  { label: 'Remediation summary', href: '/data-integrity/findings/DIF-26-021?tab=summary' },
]

export function DiDashboard() {
  const openFindings = findings.filter((f) => f.status !== 'Closed')
  const pending = reviews.filter((r) => r.status === 'Pending' || r.status === 'In review')
  const kpis = [
    { label: 'Overall ALCOA+ score', value: `${Math.round(systems.reduce((a, x) => a + alcoaScore(x), 0) / systems.length)}%`, icon: ShieldCheck, href: '/data-integrity/alcoa' },
    { label: 'High-risk systems', value: systems.filter((x) => x.risk === 'High').length, icon: ShieldAlert, href: '/data-integrity/alcoa', tone: 'danger' as const },
    { label: 'Audit trails pending', value: reviews.filter((r) => r.type === 'Audit trail' && r.status === 'Pending').length, icon: FileSearch, href: '/data-integrity/audit-trail?view=pending', tone: 'warning' as const },
    { label: 'Access issues', value: reviews.filter((r) => r.type === 'User access' && r.status === 'Finding raised').length, icon: KeyRound, href: '/data-integrity/access?view=finding', tone: 'danger' as const },
    { label: 'Open findings', value: openFindings.length, icon: ClipboardCheck, href: '/data-integrity/findings?view=open', tone: 'warning' as const },
    { label: 'Findings closed', value: findings.filter((f) => f.status === 'Closed').length, icon: ShieldCheck, href: '/data-integrity/findings?view=closed', tone: 'success' as const },
  ]

  const alerts: AlertItem[] = [
    ...openFindings.filter((f) => f.risk === 'High').map((f) => ({ id: f.id, href: `/data-integrity/findings/${f.id}`, title: `${f.id} · ${f.title}`, meta: `${systemName(f.systemId)} · owner ${f.owner}`, tone: 'danger' as const, badge: <RiskBadge value={f.risk} /> })),
    ...pending.filter((r) => r.risk === 'High').map((r) => ({ id: r.id, href: `/data-integrity/${r.type === 'Audit trail' ? 'audit-trail' : r.type === 'User access' ? 'access' : 'records'}`, title: `${r.id} · ${r.activity}`, meta: `${systemName(r.systemId)} · ${r.recordRef}`, tone: 'warning' as const, badge: <ReviewStatusBadge status={r.status} /> })),
  ]

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Data integrity' }]}
        eyebrow="Advanced modules"
        title="Data integrity"
        description="ALCOA+ monitoring, audit trail and user access reviews, electronic record checks and remediation of data integrity findings."
        actions={
          <Button render={<Link href="/data-integrity/new" />} nativeButton={false}>
            <Plus data-icon="inline-start" />
            Log review
          </Button>
        }
      />
      <DiSubnav />
      <div className="flex flex-col gap-6">
        <DemoNotice>Static design preview on mock review data. Scores are illustrative and are not calculated from real audit trails.</DemoNotice>
        <KpiGrid items={kpis} />

        <SectionCard
          title="Data integrity risk map"
          description="ALCOA+ principle scores by system. Each cell is the illustrative compliance score from the last review."
          action={<Link href="/data-integrity/alcoa" className="text-sm font-medium text-primary hover:underline">ALCOA+ detail</Link>}
        >
          <div className="overflow-x-auto">
            <table className="w-full border-separate border-spacing-1 text-sm">
              <caption className="sr-only">ALCOA+ score by system and principle</caption>
              <thead>
                <tr>
                  <th scope="col" className="min-w-48 text-left text-xs font-medium text-muted-foreground">System</th>
                  {ALCOA.map((p) => (
                    <th key={p} scope="col" className="px-1 text-center text-[11px] font-medium text-muted-foreground">
                      <abbr title={p} className="no-underline">{p.slice(0, 4)}.</abbr>
                    </th>
                  ))}
                  <th scope="col" className="text-center text-xs font-medium text-muted-foreground">Risk</th>
                </tr>
              </thead>
              <tbody>
                {systems.map((x) => (
                  <tr key={x.id}>
                    <th scope="row" className="pr-2 text-left font-normal">
                      <span className="flex flex-col">
                        <span className="text-sm font-medium">{x.name}</span>
                        <span className="text-xs text-muted-foreground">{x.area}</span>
                      </span>
                    </th>
                    {ALCOA.map((p) => (
                      <td key={p}>
                        <HeatCell value={x.scores[p]} />
                      </td>
                    ))}
                    <td className="text-center">
                      <RiskBadge value={x.risk} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <HeatLegend />
        </SectionCard>

        <div className="grid gap-6 lg:grid-cols-3">
          <SectionCard title="Needs attention" className="lg:col-span-2" action={<Link href="/data-integrity/findings" className="text-sm font-medium text-primary hover:underline">All findings</Link>}>
            <AlertList items={alerts} empty="No high-risk items open." />
          </SectionCard>
          <SectionCard title="Weakest principles" description="Average score across all systems.">
            <div className="flex flex-col gap-4">
              {[...ALCOA].sort((a, b) => principleAverage(a) - principleAverage(b)).slice(0, 5).map((p) => (
                <ScoreBar key={p} label={p} value={principleAverage(p)} />
              ))}
            </div>
          </SectionCard>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <SectionCard title="Reviews by type">
            <StageBars items={REVIEW_TYPES.map((t) => ({ label: t, count: reviews.filter((r) => r.type === t).length }))} />
          </SectionCard>
          <SectionCard title="Open findings by risk">
            <StageBars items={RISK_LEVELS.map((r) => ({ label: r, count: findings.filter((f) => f.status !== 'Closed' && f.risk === r).length }))} />
          </SectionCard>
        </div>

        <SectionCard title="Data integrity flow" description="Dashboard → ALCOA+ monitoring → Audit trail review → Access review → Electronic records → Finding detail → Remediation summary.">
          <FlowSteps steps={flow} />
        </SectionCard>
      </div>
    </>
  )
}
