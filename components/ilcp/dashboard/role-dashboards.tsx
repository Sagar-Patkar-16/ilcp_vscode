'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { isCapaOpen } from '@/lib/capa-workflow'
import { daysUntil, formatDate } from '@/lib/format'
import { getPlan, useQmsFlow } from '@/lib/qms-flow'
import { PERSONAS, ROLE_NAMES } from '@/lib/roles'
import { CapaStatusBadge, DeviationStatusBadge, PriorityBadge } from '../status-badge'
import { fmtDateTime } from '../qms/qms-ui'
import { useRole } from '../role-store'
import { useWorkspace } from '../workspace-store'
import { useMyTasks } from './role-workspace'

const isOpen = (s: string) => s !== 'Closed' && s !== 'Cancelled'

/** Demo people lists use "R. Chen" while personas use "Rachel Chen"; treat both as the same person. */
export function useIsMine() {
  const { persona } = useRole()
  const [first, ...rest] = persona.name.split(' ')
  const short = `${first[0]}. ${rest.join(' ')}`
  return (name?: string) => Boolean(name) && (name === persona.name || name === short)
}

type Row = { id: string; title: string; href: string; badge?: ReactNode; due?: string; note?: string }

function Queue({ title, description, rows, href, empty }: { title: string; description: string; rows: Row[]; href?: string; empty: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {title}
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">{rows.length}</span>
        </CardTitle>
        <CardDescription>{description}</CardDescription>
        {href && (
          <CardAction>
            <Button variant="ghost" size="sm" render={<Link href={href} />} nativeButton={false}>
              View all
              <ArrowRight data-icon="inline-end" />
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <p className="rounded-lg border border-dashed px-3 py-6 text-center text-sm text-muted-foreground">{empty}</p>
        ) : (
          <ul className="flex flex-col divide-y">
            {rows.slice(0, 6).map((r) => {
              const days = r.due ? daysUntil(r.due) : undefined
              return (
                <li key={`${r.id}-${r.title}`}>
                  <Link href={r.href} className="flex flex-col gap-1 rounded-md py-2.5 outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring">
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-muted-foreground">{r.id}</span>
                      {r.badge}
                    </span>
                    <span className="truncate text-sm font-medium">{r.title}</span>
                    {(r.note || r.due) && (
                      <span className="flex flex-wrap gap-x-3 text-xs text-muted-foreground">
                        {r.note && <span>{r.note}</span>}
                        {r.due && days !== undefined && <span className={days < 0 ? 'text-destructive' : undefined}>{days < 0 ? `Overdue · ${formatDate(r.due)}` : `Due ${formatDate(r.due)}`}</span>}
                      </span>
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

function Grid({ children }: { children: ReactNode }) {
  return <div className="grid gap-6 lg:grid-cols-2">{children}</div>
}

function useRecords() {
  const { deviations, capas } = useWorkspace()
  const flow = useQmsFlow()
  const devRow = (d: (typeof deviations)[number], note?: string): Row => ({ id: d.id, title: d.title, href: `/quality/deviations/${d.id}`, badge: <DeviationStatusBadge status={d.status} />, due: isOpen(d.status) ? d.dueOn : undefined, note })
  const capaRow = (c: (typeof capas)[number], note?: string): Row => ({ id: c.id, title: c.title, href: `/quality/capa/${c.id}`, badge: <CapaStatusBadge status={c.status} />, due: isCapaOpen(c.status) ? c.dueOn : undefined, note })
  const investigatorOf = (id: string) => flow.investigations[id]?.assignment?.assignee
  const reviewerOf = (c: (typeof capas)[number]) => {
    const p = getPlan(flow, c.id)
    if (!p || c.status !== 'Plan approval') return undefined
    return p.reviewStep < p.ownership.reviewers.length ? p.ownership.reviewers[p.reviewStep] : p.ownership.qaApprover
  }
  return { deviations, capas, flow, devRow, capaRow, investigatorOf, reviewerOf }
}

function AnalystDashboard() {
  const mine = useIsMine()
  const tasks = useMyTasks().filter((t) => !t.completed)
  const { deviations, devRow, investigatorOf } = useRecords()
  const assigned = deviations.filter((d) => isOpen(d.status) && (mine(d.owner) || mine(investigatorOf(d.id))))
  const investigations = deviations.filter((d) => d.status === 'Under investigation' && (mine(d.owner) || mine(investigatorOf(d.id))))
  const drafts = deviations.filter((d) => d.status === 'Draft' && (mine(d.owner) || mine(d.reportedBy)))
  const dueSoon = assigned.filter((d) => daysUntil(d.dueOn) <= 7)
  return (
    <Grid>
      <Queue title="Deviations assigned to me" description="Open records where you are owner or investigator." rows={assigned.map((d) => devRow(d))} href="/quality/deviations" empty="No deviations are assigned to you." />
      <Queue title="Investigations pending with me" description="Investigations you must complete and send to QA." rows={investigations.map((d) => devRow(d))} empty="No investigations are waiting on you." />
      <Queue title="Draft deviations" description="Saved drafts that have not been submitted." rows={drafts.map((d) => devRow(d))} empty="You have no draft deviations." />
      <Queue
        title="Tasks awaiting my action"
        description="Workflow tasks routed to you."
        rows={tasks.map((t) => ({ id: t.module, title: t.title, href: t.href, badge: <PriorityBadge priority={t.priority} />, due: t.dueOn }))}
        href="/my-work"
        empty="No tasks are waiting on you."
      />
      <Queue title="Due soon or overdue" description="Your open records due within 7 days." rows={dueSoon.map((d) => devRow(d))} empty="Nothing is due in the next 7 days." />
    </Grid>
  )
}

function QaDashboard() {
  const { deviations, capas, devRow, capaRow, reviewerOf } = useRecords()
  const tasks = useMyTasks().filter((t) => !t.completed)
  const overdue = [
    ...deviations.filter((d) => isOpen(d.status) && daysUntil(d.dueOn) < 0).map((d) => devRow(d)),
    ...capas.filter((c) => isCapaOpen(c.status) && daysUntil(c.dueOn) < 0).map((c) => capaRow(c)),
  ]
  return (
    <Grid>
      <Queue title="Deviations pending QA review" description="Submitted deviations awaiting QA triage and investigation start." rows={deviations.filter((d) => d.status === 'Submitted').map((d) => devRow(d))} href="/quality/deviations" empty="No deviations are waiting for triage." />
      <Queue title="Investigations awaiting QA approval" description="Investigations sent to QA for approval and closure." rows={deviations.filter((d) => d.status === 'QA review').map((d) => devRow(d))} empty="No investigations are awaiting approval." />
      <Queue
        title="CAPA plans pending review"
        description="Plans in reviewer or final QA approval."
        rows={capas.filter((c) => c.status === 'Plan approval').map((c) => capaRow(c, reviewerOf(c) ? `With ${reviewerOf(c)}` : undefined))}
        href="/quality/capa"
        empty="No CAPA plans are in review."
      />
      <Queue title="CAPA effectiveness reviews" description="CAPAs awaiting effectiveness verification." rows={capas.filter((c) => c.status === 'Effectiveness check').map((c) => capaRow(c))} empty="No effectiveness reviews are open." />
      <Queue title="Pending approvals" description="Approval tasks routed to QA." rows={tasks.map((t) => ({ id: t.module, title: t.title, href: t.href, badge: <PriorityBadge priority={t.priority} />, due: t.dueOn }))} href="/my-work" empty="No approvals are pending." />
      <Queue title="Overdue quality actions" description="Open deviations and CAPAs past their due date." rows={overdue} empty="No quality actions are overdue." />
    </Grid>
  )
}

function AuditorDashboard() {
  const { deviations, capas, flow, devRow, capaRow } = useRecords()
  const approvals = [...deviations, ...capas]
    .flatMap((r) => r.approvals.map((a) => ({ r, a })))
    .sort((x, y) => (y.a.date ?? '').localeCompare(x.a.date ?? ''))
  const investigated = deviations.filter((d) => d.audit.some((a) => a.toStatus === 'Under investigation'))
  const auditRows: Row[] = [
    ...flow.audit.map((a) => ({ id: a.recordId, title: a.action, href: a.recordId.startsWith('CAPA') ? `/quality/capa/${a.recordId}` : `/quality/deviations/${a.recordId}`, note: `${a.user} · ${fmtDateTime(a.at)}`, at: a.at })),
    ...deviations.flatMap((d) => d.audit.map((a) => ({ id: d.id, title: a.action, href: `/quality/deviations/${d.id}`, note: `${a.user} · ${fmtDateTime(a.timestamp)}`, at: a.timestamp }))),
  ].sort((a, b) => b.at.localeCompare(a.at))
  return (
    <Grid>
      <Queue title="Deviation records" description="Read-only. Open a record to see its full history." rows={deviations.map((d) => devRow(d))} href="/quality/deviations" empty="No deviation records." />
      <Queue title="CAPA records" description="Read-only CAPA records." rows={capas.map((c) => capaRow(c))} href="/quality/capa" empty="No CAPA records." />
      <Queue title="Investigation history" description="Deviations that have entered investigation." rows={investigated.map((d) => devRow(d))} empty="No investigations recorded." />
      <Queue
        title="Approval history"
        description="Most recent approval decisions."
        rows={approvals.map(({ r, a }) => ({ id: r.id, title: `${a.decision} · ${a.role}`, href: r.id.startsWith('CAPA') ? `/quality/capa/${r.id}` : `/quality/deviations/${r.id}`, note: `${a.approver}${a.date ? ` · ${formatDate(a.date)}` : ''}` }))}
        empty="No approvals recorded."
      />
      <Queue title="Audit trail" description="Latest audit-trail events across deviations and CAPAs." rows={auditRows} href="/settings/audit-trail" empty="No audit events." />
    </Grid>
  )
}

function AdminDashboard() {
  const { deviations, capas, flow, investigatorOf, reviewerOf } = useRecords()
  const users: Row[] = ROLE_NAMES.map((r) => ({ id: PERSONAS[r].userId, title: `${PERSONAS[r].name} · ${r}`, href: '/settings/users', note: PERSONAS[r].site }))
  const config: Row[] = [
    { id: 'WF-DEV', title: 'Deviation: Draft → Submit → Investigation → QA → Closed', href: '/workflows', note: 'E-signature on submit, send to QA, approve' },
    { id: 'WF-CAPA', title: 'CAPA: Plan → Reviewers (1–3) → QA → Implementation → Effectiveness → Closure', href: '/workflows', note: 'Reviewer count is set per CAPA' },
    { id: 'ROLES', title: 'Role permissions matrix', href: '/settings/roles' },
  ]
  const assignments: Row[] = [
    ...deviations.filter((d) => investigatorOf(d.id)).map((d) => ({ id: d.id, title: d.title, href: `/quality/deviations/${d.id}`, note: `Investigator: ${investigatorOf(d.id)} · ${flow.investigations[d.id]?.assignment?.status}` })),
    ...capas.filter((c) => reviewerOf(c)).map((c) => ({ id: c.id, title: c.title, href: `/quality/capa/${c.id}`, note: `With ${reviewerOf(c)}` })),
  ]
  const activity: Row[] = flow.audit.map((a) => ({ id: a.recordId, title: a.action, href: a.recordId.startsWith('CAPA') ? `/quality/capa/${a.recordId}` : `/quality/deviations/${a.recordId}`, note: `${a.user} (${a.role}) · ${fmtDateTime(a.at)}` }))
  return (
    <Grid>
      <Queue title="Users and roles" description="Demo identities, one per role." rows={users} href="/settings/users" empty="No users." />
      <Queue title="Workflow configuration" description="Configured approval routes." rows={config} href="/workflows" empty="No workflows configured." />
      <Queue title="User activity" description="Workflow actions taken in this session." rows={activity} href="/settings/audit-trail" empty="No user activity in this session yet." />
      <Queue title="Assignment overview" description="Who currently holds each investigation and CAPA review." rows={assignments} empty="No active assignments." />
    </Grid>
  )
}

function ReviewerDashboard() {
  const mine = useIsMine()
  const { capas, flow, capaRow, reviewerOf } = useRecords()
  const pending = capas.filter((c) => mine(reviewerOf(c)))
  const assignedToMe = capas.filter((c) => getPlan(flow, c.id)?.ownership.reviewers.some(mine))
  const reviewed = capas.flatMap((c) => (getPlan(flow, c.id)?.decisions ?? []).filter((d) => mine(d.reviewer)).map((d) => ({ c, d })))
  const history: Row[] = flow.audit.filter((a) => mine(a.user)).map((a) => ({ id: a.recordId, title: a.action, href: `/quality/capa/${a.recordId}`, note: fmtDateTime(a.at) }))
  return (
    <Grid>
      <Queue title="Records assigned for review" description="CAPA plans that name you as a reviewer." rows={assignedToMe.map((c) => capaRow(c))} empty="No records name you as a reviewer." />
      <Queue title="Pending review tasks" description="Plans currently at your review stage." rows={pending.map((c) => capaRow(c, 'Your review'))} empty="Nothing is waiting for your review." />
      <Queue title="Previously reviewed" description="Your recorded review decisions." rows={reviewed.map(({ c, d }) => ({ id: c.id, title: `${d.decision} · ${c.title}`, href: `/quality/capa/${c.id}`, note: fmtDateTime(d.at) }))} empty="You have not reviewed any records yet." />
      <Queue title="Review history" description="All of your workflow actions in this session." rows={history} empty="No review activity yet." />
    </Grid>
  )
}

export function RoleDashboard() {
  const { role } = useRole()
  if (role === 'Analyst') return <AnalystDashboard />
  if (role === 'QA Manager') return <QaDashboard />
  if (role === 'Auditor') return <AuditorDashboard />
  if (role === 'Super Admin') return <AdminDashboard />
  return <ReviewerDashboard />
}

export const DASHBOARD_LABEL: Record<string, string> = {
  Analyst: 'Analyst dashboard',
  'QA Manager': 'QA dashboard',
  Auditor: 'Auditor dashboard · read-only',
  'Super Admin': 'Admin dashboard',
  Viewer: 'Viewer / reviewer dashboard',
}
