'use client'

import Link from 'next/link'
import { ArrowRight, Inbox, ListChecks } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { daysUntil, formatDate } from '@/lib/format'
import { findSuite, pathInModules } from '@/lib/navigation'
import { canView } from '@/lib/roles'
import { cn } from '@/lib/utils'
import { useMyTasks } from '../dashboard/role-workspace'
import { PageHeader } from '../page-header'
import { PriorityBadge, StatusBadge } from '../status-badge'
import { useRole } from '../role-store'

export function SuiteDashboard({ suiteSlug }: { suiteSlug: string }) {
  const suite = findSuite(suiteSlug)
  const { role, persona } = useRole()
  const tasks = useMyTasks()
  if (!suite) return null

  const modules = suite.modules.filter((m) => canView(role, m.href))
  const suiteTasks = tasks.filter((t) => pathInModules(t.href, modules))
  const pending = suiteTasks.filter((t) => !t.completed)
  const overdue = pending.filter((t) => daysUntil(t.dueOn) < 0)
  const dueSoon = pending.filter((t) => daysUntil(t.dueOn) >= 0 && daysUntil(t.dueOn) <= 3)
  const nextUp = [...pending].sort((a, b) => a.dueOn.localeCompare(b.dueOn)).slice(0, 6)

  const kpis = [
    { label: 'Assigned to me', value: suiteTasks.length, tone: 'text-primary' },
    { label: 'Pending', value: pending.length, tone: 'text-primary' },
    { label: 'Due in 3 days', value: dueSoon.length, tone: 'text-primary' },
    { label: 'Overdue', value: overdue.length, tone: overdue.length ? 'text-destructive' : 'text-primary' },
  ]

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: suite.label }]}
        eyebrow={`${role} · ${persona.name}`}
        title={`${suite.fullLabel} dashboard`}
        description={suite.description}
        actions={
          <Button render={<Link href={`${suite.href}/my-work`} />} nativeButton={false} size="sm">
            <ListChecks data-icon="inline-start" />
            My work
          </Button>
        }
      />

      <section aria-label={`${suite.label} summary`} className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-xl border bg-card p-4">
            <p className="text-xs font-medium text-muted-foreground">{k.label}</p>
            <p className={cn('mt-2 text-3xl font-semibold tabular-nums', k.tone)}>{k.value}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-5">
        <section aria-labelledby="suite-pending" className="flex flex-col rounded-xl border bg-card lg:col-span-3">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <h2 id="suite-pending" className="text-sm font-semibold text-primary">
              Pending work
            </h2>
            <Link href={`${suite.href}/my-work`} className="text-xs font-medium text-ring hover:underline">
              View all
            </Link>
          </div>
          {nextUp.length === 0 ? (
            <Empty className="py-10">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Inbox />
                </EmptyMedia>
                <EmptyTitle>No pending work</EmptyTitle>
                <EmptyDescription>Nothing is assigned to {role} in {suite.label} right now.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <ul className="flex flex-col divide-y">
              {nextUp.map((t) => {
                const days = daysUntil(t.dueOn)
                return (
                  <li key={t.id}>
                    <Link href={t.href} className="flex items-start gap-3 px-4 py-3 outline-none hover:bg-muted/50 focus-visible:bg-muted">
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="truncate text-sm font-medium">{t.title}</span>
                        <span className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <StatusBadge tone="neutral">{t.module}</StatusBadge>
                          <PriorityBadge priority={t.priority} />
                          <span className={days < 0 ? 'font-medium text-destructive' : undefined}>
                            {days < 0 ? `Overdue · ${formatDate(t.dueOn)}` : `Due ${formatDate(t.dueOn)}`}
                          </span>
                        </span>
                      </div>
                      <ArrowRight className="mt-1 size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section aria-labelledby="suite-modules" className="flex flex-col gap-3 lg:col-span-2">
          <h2 id="suite-modules" className="text-sm font-semibold text-primary">
            Modules
          </h2>
          <ul className="flex flex-col gap-2">
            {modules.map((m) => {
              const Icon = m.icon
              const open = pending.filter((t) => pathInModules(t.href, [m])).length
              return (
                <li key={m.href}>
                  <Link href={m.href} className="group flex items-center gap-3 rounded-xl border bg-card p-3 outline-none transition-colors hover:border-ring/50 focus-visible:ring-2 focus-visible:ring-ring">
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-secondary text-secondary-foreground">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-sm font-medium">{m.label}</span>
                      <span className="truncate text-xs text-muted-foreground">{m.description}</span>
                    </span>
                    {open > 0 && <StatusBadge tone="warning">{open} pending</StatusBadge>}
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </>
  )
}
