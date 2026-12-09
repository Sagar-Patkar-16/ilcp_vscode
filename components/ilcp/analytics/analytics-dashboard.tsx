'use client'

import { useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import {
  Activity,
  BookCheck,
  ClipboardList,
  Columns3,
  DatabaseBackup,
  Download,
  FileClock,
  FileSpreadsheet,
  GaugeCircle,
  GraduationCap,
  HardDrive,
  ShieldAlert,
  ShieldCheck,
  Timer,
  TriangleAlert,
  Users,
  Wrench,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { SimpleSelect } from '@/components/ilcp/simple-select'
import { DataTable, type DataTableColumn } from '@/components/ilcp/data-table'
import { StatusBadge, type StatusTone } from '@/components/ilcp/status-badge'
import { IllustrativeTag, KpiGrid, SectionCard, ToneBadge, staticNotice, type Kpi } from '@/components/ilcp/ops/ops-shared'
import { ScoreBar, TrendChart } from '@/components/ilcp/advanced/trend-chart'
import {
  DATE_RANGES,
  MONTHS,
  SITES,
  auditFindings,
  columnStatus,
  managementTrends,
  overdueTraining,
  pendingSops,
  qaTrends,
  sampleTat,
  siteMetrics,
  systems,
  userActivity,
  type AuditFindingRow,
  type OverdueTrainingRow,
  type SopPendingRow,
  type SystemRow,
} from '@/lib/analytics-data'
import { formatDate, formatDateTime } from '@/lib/format'

const notify = (message: string) => toast.success(staticNotice(message))

const ROLES = ['qa', 'management', 'it', 'frs'] as const
type Role = (typeof ROLES)[number]

const severityTone: Record<AuditFindingRow['severity'], StatusTone> = { Critical: 'danger', Major: 'warning', Minor: 'neutral' }
const findingStatusTone: Record<AuditFindingRow['status'], StatusTone> = { Open: 'danger', 'In progress': 'warning', Closed: 'success' }
const systemTone: Record<SystemRow['status'], StatusTone> = { Operational: 'success', Degraded: 'warning', Maintenance: 'info' }
const backupTone: Record<SystemRow['backup'], StatusTone> = { Success: 'success', Warning: 'warning', Failed: 'danger' }

function RoleSection({ title, description, kpis, children }: { title: string; description: string; kpis: Kpi[]; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-6" aria-label={title}>
      <div className="flex flex-col gap-1">
        <h2 className="flex items-center gap-2 text-base font-semibold">
          {title}
          <IllustrativeTag />
        </h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <KpiGrid items={kpis} />
      {children}
    </section>
  )
}

function SiteComparison({ metric, label }: { metric: 'compliance' | 'auditReadiness' | 'training'; label: string }) {
  return (
    <SectionCard title={`Site comparison · ${label}`} description="Illustrative percentages by site.">
      <div className="flex flex-col gap-4">
        {siteMetrics.map((s) => (
          <ScoreBar key={s.site} label={s.site} value={s[metric]} />
        ))}
      </div>
    </SectionCard>
  )
}

const findingColumns: DataTableColumn<AuditFindingRow>[] = [
  { id: 'id', header: 'Finding', cell: (r) => <Link href="/audits" className="font-medium text-primary hover:underline">{r.id}</Link>, sortValue: (r) => r.id },
  { id: 'audit', header: 'Audit', cell: (r) => r.audit },
  { id: 'site', header: 'Site', cell: (r) => r.site, sortValue: (r) => r.site },
  { id: 'area', header: 'Area', cell: (r) => r.area },
  { id: 'severity', header: 'Severity', cell: (r) => <ToneBadge value={r.severity} tones={severityTone} /> },
  { id: 'due', header: 'Due', cell: (r) => formatDate(r.due), sortValue: (r) => r.due },
  { id: 'status', header: 'Status', cell: (r) => <ToneBadge value={r.status} tones={findingStatusTone} /> },
]

const systemColumns: DataTableColumn<SystemRow>[] = [
  { id: 'system', header: 'System', cell: (r) => <span className="font-medium">{r.system}</span>, sortValue: (r) => r.system },
  { id: 'status', header: 'Status', cell: (r) => <ToneBadge value={r.status} tones={systemTone} /> },
  { id: 'uptime', header: 'Uptime (30d)', cell: (r) => <span className="tabular-nums">{`${r.uptime.toFixed(2)}%`}</span>, sortValue: (r) => r.uptime },
  { id: 'backup', header: 'Last backup', cell: (r) => <span className="flex flex-wrap items-center gap-2"><ToneBadge value={r.backup} tones={backupTone} /><span className="text-xs text-muted-foreground">{formatDateTime(r.lastBackup)}</span></span>, sortValue: (r) => r.lastBackup },
  { id: 'users', header: 'Active users', cell: (r) => <span className="tabular-nums">{r.activeUsers}</span>, sortValue: (r) => r.activeUsers },
]

const sopColumns: DataTableColumn<SopPendingRow>[] = [
  { id: 'id', header: 'SOP', cell: (r) => <Link href="/documents" className="font-medium text-primary hover:underline">{r.id}</Link>, sortValue: (r) => r.id },
  { id: 'title', header: 'Title', cell: (r) => r.title },
  { id: 'stage', header: 'Stage', cell: (r) => <StatusBadge tone="info">{r.stage}</StatusBadge> },
  { id: 'owner', header: 'Pending with', cell: (r) => r.owner },
  { id: 'wait', header: 'Waiting', cell: (r) => <span className={r.waitingDays > 5 ? 'font-medium text-destructive tabular-nums' : 'tabular-nums'}>{`${r.waitingDays} d`}</span>, sortValue: (r) => r.waitingDays },
]

const trainingColumns: DataTableColumn<OverdueTrainingRow>[] = [
  { id: 'user', header: 'User', cell: (r) => <span className="font-medium">{r.user}</span>, sortValue: (r) => r.user },
  { id: 'course', header: 'Course', cell: (r) => r.course },
  { id: 'department', header: 'Department', cell: (r) => r.department, sortValue: (r) => r.department },
  { id: 'overdue', header: 'Overdue', cell: (r) => <span className="font-medium text-destructive tabular-nums">{`${r.overdueDays} d`}</span>, sortValue: (r) => r.overdueDays },
]

function DrillDown<T>({ title, description, caption, columns, rows, getRowId }: { title: string; description: string; caption: string; columns: DataTableColumn<T>[]; rows: T[]; getRowId: (r: T) => string }) {
  return (
    <SectionCard
      title={title}
      description={description}
      action={
        <Button variant="outline" size="sm" onClick={() => notify(`${title} export prepared`)}>
          <FileSpreadsheet data-icon="inline-start" />
          Export
        </Button>
      }
    >
      <DataTable caption={caption} columns={columns} rows={rows} getRowId={getRowId} />
    </SectionCard>
  )
}

export function AnalyticsDashboard({ initialRole }: { initialRole?: string }) {
  const [role, setRole] = useState<Role>((ROLES as readonly string[]).includes(initialRole ?? '') ? (initialRole as Role) : 'qa')
  const [range, setRange] = useState<string>('Last 90 days')
  const [site, setSite] = useState<string>('All sites')
  const last = (a: number[]) => a[a.length - 1]

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Analytics and reports' }]}
        eyebrow="Analytics"
        title="Analytics and reports"
        description="Role-based quality, management and IT dashboards with the FRS key performance indicators."
        actions={
          <>
            <Button variant="outline" onClick={() => notify('Report scheduled (illustrative)')}>
              <FileClock data-icon="inline-start" />
              Schedule report
            </Button>
            <Button onClick={() => notify('Dashboard export prepared (PDF)')}>
              <Download data-icon="inline-start" />
              Export PDF
            </Button>
          </>
        }
      />
      <div className="flex flex-col gap-6">
        <DemoNotice>All metrics, charts and comparisons on this page are illustrative mock values. No calculations are performed and figures do not reflect real site data.</DemoNotice>

        <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 sm:flex-row sm:items-end">
          <div className="flex flex-col gap-1.5 sm:w-52">
            <Label htmlFor="an-range">Date range</Label>
            <SimpleSelect id="an-range" value={range} onChange={setRange} options={DATE_RANGES} placeholder="Date range" />
          </div>
          <div className="flex flex-col gap-1.5 sm:w-60">
            <Label htmlFor="an-site">Site</Label>
            <SimpleSelect id="an-site" value={site} onChange={setSite} options={SITES} placeholder="Site" />
          </div>
          <p className="text-xs text-muted-foreground sm:ml-auto">{`Showing ${range.toLowerCase()} · ${site} · Filters are visual only`}</p>
        </div>

        <Tabs value={role} onValueChange={(v) => setRole(v as Role)}>
          <div className="overflow-x-auto">
            <TabsList>
              <TabsTrigger value="qa">QA Head</TabsTrigger>
              <TabsTrigger value="management">Management</TabsTrigger>
              <TabsTrigger value="it">IT</TabsTrigger>
              <TabsTrigger value="frs">FRS KPIs</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="qa" className="mt-6">
            <RoleSection
              title="QA Head dashboard"
              description="Open CAPA, open deviations, audit findings and training compliance."
              kpis={[
                { label: 'Open CAPA', value: last(qaTrends.capaOpen), icon: ClipboardList, href: '/quality/capa', tone: 'warning' },
                { label: 'Overdue CAPA', value: 6, icon: TriangleAlert, href: '/quality/capa', tone: 'danger' },
                { label: 'Open deviations', value: last(qaTrends.deviationsOpen), icon: ShieldAlert, href: '/quality/deviations', tone: 'warning' },
                { label: 'Open audit findings', value: auditFindings.filter((f) => f.status !== 'Closed').length, icon: FileClock, href: '/audits' },
                { label: 'Training compliance', value: `${last(qaTrends.trainingCompliance)}%`, icon: GraduationCap, href: '/training', tone: 'success' },
                { label: 'CAPA closed (month)', value: last(qaTrends.capaClosed), icon: ShieldCheck, href: '/quality/capa', tone: 'success' },
              ]}
            >
              <div className="grid gap-6 lg:grid-cols-2">
                <SectionCard title="CAPA trend" description="Open vs closed per month.">
                  <TrendChart title="CAPA open versus closed by month" labels={MONTHS} series={[{ label: 'Open', values: qaTrends.capaOpen, className: 'stroke-warning' }, { label: 'Closed', values: qaTrends.capaClosed, className: 'stroke-success' }]} min={0} max={50} />
                </SectionCard>
                <SectionCard title="Deviations and training" description="Open deviations count and training compliance %.">
                  <TrendChart title="Open deviations and training compliance by month" labels={MONTHS} series={[{ label: 'Open deviations', values: qaTrends.deviationsOpen, className: 'stroke-destructive' }, { label: 'Training compliance %', values: qaTrends.trainingCompliance, className: 'stroke-primary' }]} limits={[{ label: 'Training target 95%', value: 95, tone: 'neutral' }]} min={0} max={100} />
                </SectionCard>
              </div>
              <SiteComparison metric="training" label="Training compliance" />
              <DrillDown title="Audit findings drill-down" description="Findings across sites for the selected range." caption="Audit findings" columns={findingColumns} rows={auditFindings} getRowId={(r) => r.id} />
            </RoleSection>
          </TabsContent>

          <TabsContent value="management" className="mt-6">
            <RoleSection
              title="Management dashboard"
              description="Compliance score, site performance, audit readiness and overall compliance health."
              kpis={[
                { label: 'Compliance score', value: `${last(managementTrends.compliance)}%`, icon: GaugeCircle, href: '/analytics?role=management', tone: 'success' },
                { label: 'Audit readiness', value: `${last(managementTrends.auditReadiness)}%`, icon: BookCheck, href: '/audits' },
                { label: 'Sites at risk', value: 1, icon: TriangleAlert, href: '/analytics?role=management', tone: 'warning' },
                { label: 'Critical findings', value: auditFindings.filter((f) => f.severity === 'Critical' && f.status !== 'Closed').length, icon: ShieldAlert, href: '/audits', tone: 'danger' },
              ]}
            >
              <div className="grid gap-6 lg:grid-cols-3">
                <SectionCard title="Compliance health" description="Composite score and audit readiness trend." className="lg:col-span-2">
                  <TrendChart title="Compliance score and audit readiness by month" labels={MONTHS} series={[{ label: 'Compliance score', values: managementTrends.compliance, className: 'stroke-primary' }, { label: 'Audit readiness', values: managementTrends.auditReadiness, className: 'stroke-ring' }]} limits={[{ label: 'Target 90%', value: 90, tone: 'warning' }]} min={70} max={100} />
                </SectionCard>
                <SiteComparison metric="compliance" label="Compliance score" />
              </div>
              <SectionCard title="Site performance" description="Illustrative performance summary per site.">
                <DataTable
                  caption="Site performance"
                  rows={siteMetrics}
                  getRowId={(r) => r.site}
                  columns={[
                    { id: 'site', header: 'Site', cell: (r) => <span className="font-medium">{r.site}</span> },
                    { id: 'compliance', header: 'Compliance', cell: (r) => <span className="tabular-nums">{`${r.compliance}%`}</span> },
                    { id: 'ready', header: 'Audit readiness', cell: (r) => <span className="tabular-nums">{`${r.auditReadiness}%`}</span> },
                    { id: 'training', header: 'Training', cell: (r) => <span className="tabular-nums">{`${r.training}%`}</span> },
                    { id: 'capa', header: 'Open CAPA', cell: (r) => <span className="tabular-nums">{r.openCapa}</span> },
                    { id: 'dev', header: 'Open deviations', cell: (r) => <span className="tabular-nums">{r.openDeviations}</span> },
                    { id: 'health', header: 'Health', cell: (r) => <StatusBadge tone={r.compliance >= 90 ? 'success' : r.compliance >= 85 ? 'info' : 'warning'}>{r.compliance >= 90 ? 'Healthy' : r.compliance >= 85 ? 'Stable' : 'Attention'}</StatusBadge> },
                  ]}
                />
              </SectionCard>
            </RoleSection>
          </TabsContent>

          <TabsContent value="it" className="mt-6">
            <RoleSection
              title="IT dashboard"
              description="System health, backup status and user activity."
              kpis={[
                { label: 'Systems operational', value: `${systems.filter((s) => s.status === 'Operational').length}/${systems.length}`, icon: HardDrive, href: '/analytics?role=it', tone: 'success' },
                { label: 'In maintenance', value: systems.filter((s) => s.status === 'Maintenance').length, icon: Wrench, href: '/analytics?role=it' },
                { label: 'Backup failures', value: systems.filter((s) => s.backup === 'Failed').length, icon: DatabaseBackup, href: '/analytics?role=it', tone: 'danger' },
                { label: 'Active users today', value: 312, icon: Users, href: '/settings/users' },
                { label: 'Failed logins (month)', value: last(userActivity.failedLogins), icon: Activity, href: '/settings/audit-trail', tone: 'warning' },
              ]}
            >
              <SectionCard title="User activity" description="Successful vs failed logins per month.">
                <TrendChart title="Logins and failed logins by month" labels={MONTHS} series={[{ label: 'Logins (÷10)', values: userActivity.logins.map((v) => Math.round(v / 10)), className: 'stroke-primary' }, { label: 'Failed logins', values: userActivity.failedLogins, className: 'stroke-destructive' }]} min={0} max={160} />
              </SectionCard>
              <DrillDown title="System health and backups" description="Status, uptime and most recent backup per system." caption="System health" columns={systemColumns} rows={systems} getRowId={(r) => r.system} />
            </RoleSection>
          </TabsContent>

          <TabsContent value="frs" className="mt-6">
            <RoleSection
              title="FRS key performance indicators"
              description="Pending SOP approvals, overdue training, sample turnaround time, column status and audit findings."
              kpis={[
                { label: 'Pending SOP approvals', value: pendingSops.length, icon: FileClock, href: '/documents', tone: 'warning' },
                { label: 'Overdue training', value: overdueTraining.length, icon: GraduationCap, href: '/training', tone: 'danger' },
                { label: 'Sample TAT (days)', value: last(sampleTat.values).toFixed(1), icon: Timer, href: '/samples', tone: 'success' },
                { label: 'Columns in use', value: columnStatus[0].count, icon: Columns3, href: '/columns' },
                { label: 'Open audit findings', value: auditFindings.filter((f) => f.status !== 'Closed').length, icon: ShieldAlert, href: '/audits' },
              ]}
            >
              <div className="grid gap-6 lg:grid-cols-3">
                <SectionCard title="Sample turnaround time" description="Average days from receipt to result release." className="lg:col-span-2">
                  <TrendChart title="Average sample turnaround time by month" labels={sampleTat.labels} series={[{ label: 'Average TAT', values: sampleTat.values, className: 'stroke-primary' }]} limits={[{ label: `Target ${sampleTat.target} d`, value: sampleTat.target, tone: 'warning' }]} unit="d" min={0} max={7} />
                </SectionCard>
                <SectionCard title="Column status" description="Inventory of chromatography columns.">
                  <ul className="flex flex-col gap-3">
                    {columnStatus.map((c) => {
                      const total = columnStatus.reduce((s, x) => s + x.count, 0)
                      return (
                        <li key={c.status} className="flex flex-col gap-1.5">
                          <span className="flex justify-between text-sm">
                            {c.status}
                            <span className="font-medium tabular-nums">{c.count}</span>
                          </span>
                          <span className="h-2 rounded-full bg-muted" aria-hidden>
                            <span className="block h-full rounded-full bg-primary" style={{ width: `${(c.count / total) * 100}%` }} />
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                </SectionCard>
              </div>
              <div className="grid gap-6 xl:grid-cols-2">
                <DrillDown title="Pending SOP approvals" description="SOPs awaiting review, approval or QA release." caption="Pending SOP approvals" columns={sopColumns} rows={pendingSops} getRowId={(r) => r.id} />
                <DrillDown title="Overdue training" description="Assignments past their due date." caption="Overdue training" columns={trainingColumns} rows={overdueTraining} getRowId={(r) => `${r.user}-${r.course}`} />
              </div>
            </RoleSection>
          </TabsContent>
        </Tabs>
      </div>
    </>
  )
}
