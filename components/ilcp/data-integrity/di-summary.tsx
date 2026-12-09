'use client'

import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { Detail, SectionCard, StageBars, staticNotice } from '@/components/ilcp/ops/ops-shared'
import { ScoreBar } from '@/components/ilcp/advanced/trend-chart'
import { DiSubnav, FindingLink, FindingStatusBadge, RiskBadge } from '@/components/ilcp/data-integrity/di-ui'
import { REVIEW_STATUSES, REVIEW_TYPES, alcoaScore, findings, reviews, systemName, systems } from '@/lib/di-data'

export function DiSummary() {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Data integrity', href: '/data-integrity' }, { label: 'Review summary' }]}
        eyebrow="Data integrity"
        title="Q3 2026 data integrity review summary"
        description="Periodic report of reviews performed, findings raised and remediation status across GxP systems."
        actions={
          <Button variant="outline" onClick={() => staticNotice('Review summary export prepared')}>
            <Download data-icon="inline-start" />
            Export report
          </Button>
        }
      />
      <DiSubnav />
      <div className="flex flex-col gap-6">
        <DemoNotice>Report layout preview. Figures are derived from mock data.</DemoNotice>
        <SectionCard title="Report header">
          <dl className="grid gap-4 sm:grid-cols-4">
            <Detail label="Period">1 Jul – 30 Sep 2026</Detail>
            <Detail label="Systems in scope">{systems.length}</Detail>
            <Detail label="Reviews performed">{reviews.length}</Detail>
            <Detail label="Findings raised">{findings.length}</Detail>
          </dl>
        </SectionCard>
        <div className="grid gap-6 lg:grid-cols-2">
          <SectionCard title="Reviews by type and outcome">
            <div className="flex flex-col gap-5">
              {REVIEW_TYPES.map((t) => (
                <div key={t} className="flex flex-col gap-2">
                  <span className="text-sm font-medium">{t}</span>
                  <StageBars items={REVIEW_STATUSES.map((st) => ({ label: st, count: reviews.filter((r) => r.type === t && r.status === st).length, final: st === 'Reviewed' }))} />
                </div>
              ))}
            </div>
          </SectionCard>
          <SectionCard title="ALCOA+ score by system">
            <div className="flex flex-col gap-4">
              {systems.map((x) => (
                <ScoreBar key={x.id} label={x.name} value={alcoaScore(x)} />
              ))}
            </div>
          </SectionCard>
        </div>
        <SectionCard title="Findings and remediation">
          <ul className="flex flex-col divide-y">
            {findings.map((f) => {
              const done = f.actions.filter((a) => a.status === 'Done').length
              return (
                <li key={f.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="flex items-center gap-2">
                      <FindingLink id={f.id} />
                      <span className="text-sm font-medium">{f.title}</span>
                    </span>
                    <span className="text-xs text-muted-foreground">{`${systemName(f.systemId)} · ${f.principles.join(', ')} · ${done}/${f.actions.length} actions done`}</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <RiskBadge value={f.risk} />
                    <FindingStatusBadge status={f.status} />
                  </span>
                </li>
              )
            })}
          </ul>
        </SectionCard>
        <SectionCard title="Conclusion">
          <p className="text-sm text-muted-foreground">
            Two high-risk gaps remain open: attributability on the standalone UV-Vis and unjustified manual integration in the CDS. Both have CAPAs. Remaining systems meet the ALCOA+ target. Next periodic review is due in January 2027.
          </p>
          <dl className="grid gap-4 border-t pt-4 sm:grid-cols-2">
            <Detail label="Prepared by">M. Das, QA data integrity lead</Detail>
            <Detail label="Approved by">Awaiting QA head signature</Detail>
          </dl>
        </SectionCard>
      </div>
    </>
  )
}
