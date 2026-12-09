import Link from 'next/link'
import { AlertTriangle, ArrowRight, CalendarClock, ClipboardList, Gauge, PlayCircle, Plus, ShieldAlert, Wrench } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { AuditStatusBadge, AuditSubnav, AuditTypeBadge, IllustrativeTag, ReadinessScore, SectionCard, SeverityBadge, TargetDate, severityBar } from '@/components/ilcp/audits/audit-shared'
import { formatDate } from '@/lib/format'
import { AUDIT_STAGES, AUDIT_STATUSES, audits, auditMetrics, findings, isAuditOverdue, isFindingOverdue, severityCounts } from '@/lib/audit-data'

const flow = [
  { label: 'Audit dashboard', href: '/audits' },
  { label: 'Audit calendar / plan', href: '/audits/plan' },
  { label: 'Create audit', href: '/audits/new' },
  { label: 'Audit detail', href: '/audits/AUD-26-015' },
  { label: 'Checklist', href: '/audits/AUD-26-014?tab=checklist' },
  { label: 'Execute audit', href: '/audits/AUD-26-014?tab=execution' },
  { label: 'Record findings', href: '/audits/AUD-26-014?tab=findings' },
  { label: 'Link NC / CAPA', href: '/audits/AUD-26-009?tab=findings' },
  { label: 'Audit report', href: '/audits/AUD-26-011?tab=report' },
  { label: 'Closure review', href: '/audits/AUD-26-011?tab=closure' },
  { label: 'Audit history', href: '/audits/history' },
]

export function AuditDashboard() {
  const m = auditMetrics()
  const kpis = [
    { label: 'Planned audits', value: m.planned, icon: CalendarClock, href: '/audits/register?view=planned' },
    { label: 'In progress', value: m.inProgress, icon: PlayCircle, href: '/audits/register?view=in-progress' },
    { label: 'Overdue audits', value: m.overdue, icon: AlertTriangle, href: '/audits/register?view=overdue', tone: 'text-destructive' },
    { label: 'Open findings', value: m.openFindings, icon: ClipboardList, href: '/audits/findings?view=open' },
    { label: 'Critical & major', value: m.criticalFindings, icon: ShieldAlert, href: '/audits/findings?view=critical', tone: 'text-destructive' },
    { label: 'Pending CAPAs', value: m.pendingCapas, icon: Wrench, href: '/audits/findings?view=capa', tone: 'text-warning' },
  ]
  const open = findings.filter((f) => f.status !== 'Closed')
  const sev = severityCounts(open)
  const maxSev = Math.max(1, ...sev.map((s) => s.count))
  const upcoming = audits.filter((a) => a.status !== 'Closed' && !isAuditOverdue(a)).sort((a, b) => a.plannedStart.localeCompare(b.plannedStart)).slice(0, 4)
  const overdueAudits = audits.filter(isAuditOverdue)
  const overdueFindings = open.filter(isFindingOverdue)

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Audit management' }]}
        eyebrow="Quality"
        title="Audit management"
        description="Plan, execute and close internal, external and regulatory audits, with findings linked to non-conformances and CAPA."
        actions={
          <>
            <Button variant="outline" render={<Link href="/audits/plan" />} nativeButton={false}>
              Open calendar
            </Button>
            <Button render={<Link href="/audits/new" />} nativeButton={false}>
              <Plus data-icon="inline-start" />
              Create audit
            </Button>
          </>
        }
      />
      <AuditSubnav />
      <DemoNotice>This is a static design preview. Records are fictional and actions do not change any data.</DemoNotice>

      <ul className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-7">
        {kpis.map((kpi) => (
          <li key={kpi.label}>
            <Link
              href={kpi.href}
              className="flex h-full flex-col gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-ring/50 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                {kpi.label}
                <kpi.icon className={kpi.tone ?? 'text-muted-foreground'} size={16} aria-hidden />
              </span>
              <span className={`text-2xl font-semibold tabular-nums ${kpi.tone ?? 'text-foreground'}`}>{kpi.value}</span>
            </Link>
          </li>
        ))}
        <li className="col-span-2 md:col-span-4 xl:col-span-1">
          <div className="flex h-full flex-col gap-2 rounded-xl border border-dashed border-primary/30 bg-primary/5 p-4">
            <span className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              Readiness score
              <Gauge className="text-primary" size={16} aria-hidden />
            </span>
            <span className="flex items-center gap-2">
              <ReadinessScore value={m.readiness} size="sm" />
              <IllustrativeTag />
            </span>
          </div>
        </li>
      </ul>

      <div className="mb-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <SectionCard title="Audits by workflow stage" description={AUDIT_STAGES.join(' → ')}>
          <ol className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {AUDIT_STATUSES.map((status, i) => (
              <li key={status} className="flex flex-col gap-2 rounded-lg border bg-muted/30 p-3">
                <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                  {i + 1}. {AUDIT_STAGES[i]}
                </span>
                <span className="flex items-center justify-between gap-2">
                  <AuditStatusBadge status={status} />
                  <span className="text-lg font-semibold tabular-nums">{audits.filter((a) => a.status === status).length}</span>
                </span>
              </li>
            ))}
          </ol>
        </SectionCard>

        <SectionCard
          title="Open findings by severity"
          description={`${open.length} open findings across ${new Set(open.map((f) => f.auditId)).size} audits`}
          action={
            <Button variant="link" size="sm" className="h-auto p-0" render={<Link href="/audits/findings?view=open" />} nativeButton={false}>
              Findings register
            </Button>
          }
        >
          <ul className="flex flex-col gap-3">
            {sev.map((s) => (
              <li key={s.severity} className="grid grid-cols-[7rem_1fr_1.5rem] items-center gap-3">
                <SeverityBadge severity={s.severity} />
                <span className="h-2 overflow-hidden rounded-full bg-muted">
                  <span className={`block h-full rounded-full ${severityBar[s.severity]}`} style={{ width: `${(s.count / maxSev) * 100}%` }} />
                </span>
                <span className="text-right text-sm font-medium tabular-nums">{s.count}</span>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>

      <div className="mb-6 grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <SectionCard title="Upcoming and active audits">
          <ul className="flex flex-col divide-y">
            {upcoming.map((a) => (
              <li key={a.id}>
                <Link href={`/audits/${a.id}`} className="flex items-center justify-between gap-3 py-2.5 text-sm hover:text-primary">
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate font-medium">
                      <span className="font-mono text-xs">{a.id}</span> · {a.title}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(a.plannedStart)} – {formatDate(a.plannedEnd)} · {a.leadAuditor}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1.5">
                    <AuditTypeBadge type={a.type} />
                    <AuditStatusBadge status={a.status} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard title="Needs attention" description="Overdue audits and findings past their target date">
          <ul className="flex flex-col divide-y">
            {overdueAudits.map((a) => (
              <li key={a.id}>
                <Link href={`/audits/${a.id}`} className="flex items-center justify-between gap-3 py-2.5 text-sm hover:text-primary">
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate font-medium">
                      <span className="font-mono text-xs">{a.id}</span> · {a.title}
                    </span>
                    <span className="text-xs font-medium text-destructive">Audit overdue · planned end {formatDate(a.plannedEnd)}</span>
                  </span>
                  <AuditStatusBadge status={a.status} />
                </Link>
              </li>
            ))}
            {overdueFindings.map((f) => (
              <li key={f.id}>
                <Link href={`/audits/${f.auditId}?tab=findings`} className="flex items-center justify-between gap-3 py-2.5 text-sm hover:text-primary">
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate font-medium">
                      <span className="font-mono text-xs">{f.id}</span> · {f.title}
                    </span>
                    <span className="text-xs">
                      <TargetDate finding={f} />
                    </span>
                  </span>
                  <SeverityBadge severity={f.severity} />
                </Link>
              </li>
            ))}
            {!overdueAudits.length && !overdueFindings.length && <li className="py-4 text-sm text-muted-foreground">Nothing overdue.</li>}
          </ul>
        </SectionCard>
      </div>

      <SectionCard title="Audit flow" description="Walk through each screen of the audit lifecycle with sample records.">
        <ol className="flex flex-wrap items-center gap-1.5">
          {flow.map((step, i) => (
            <li key={step.label} className="flex items-center gap-1.5">
              <Link href={step.href} className="rounded-md border bg-muted/40 px-2.5 py-1 text-xs font-medium text-foreground hover:border-primary/40 hover:bg-primary/5 hover:text-primary">
                <span className="mr-1 tabular-nums text-muted-foreground">{i + 1}.</span>
                {step.label}
              </Link>
              {i < flow.length - 1 && <ArrowRight className="size-3 text-muted-foreground" aria-hidden />}
            </li>
          ))}
        </ol>
      </SectionCard>
    </>
  )
}
