'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ArrowRight, Inbox } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { daysUntil, formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import { findSuite, pathInModules } from '@/lib/navigation'
import type { RoleTask } from '@/lib/role-work'
import { useMyTasks } from '../dashboard/role-workspace'
import { PageHeader } from '../page-header'
import { PriorityBadge, StatusBadge } from '../status-badge'
import { useRole } from '../role-store'
import { useWorkspace } from '../workspace-store'

type Bucket = 'overdue' | 'soon' | 'later'
const bucketOf = (t: RoleTask): Bucket => {
  const d = daysUntil(t.dueOn)
  return d < 0 ? 'overdue' : d <= 3 ? 'soon' : 'later'
}
const BUCKET_LABEL: Record<Bucket, string> = { overdue: 'Overdue', soon: 'Due in 3 days', later: 'Later' }

function TaskRow({ task, done, onToggle }: { task: RoleTask; done: boolean; onToggle: (v: boolean) => void }) {
  const days = daysUntil(task.dueOn)
  const id = `mw-${task.id}`
  return (
    <li className="flex items-start gap-3 p-4">
      <Checkbox id={id} checked={done} onCheckedChange={(c) => onToggle(Boolean(c))} className="mt-0.5" aria-label={`Mark "${task.title}" as ${done ? 'open' : 'complete'}`} />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <label htmlFor={id} className={cn('text-sm font-medium', done && 'text-muted-foreground line-through')}>
          {task.title}
        </label>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <StatusBadge tone="neutral">{task.module}</StatusBadge>
          <span>{task.type}</span>
          <PriorityBadge priority={task.priority} />
          <span className={days < 0 && !done ? 'font-medium text-destructive' : undefined}>
            {days < 0 ? `Overdue · ${formatDate(task.dueOn)}` : `Due ${formatDate(task.dueOn)}`}
          </span>
          {task.source === 'Proposed' && <StatusBadge tone="warning">Proposed task</StatusBadge>}
        </div>
      </div>
      <Link href={task.href} className="flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-primary outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
        Open
        <ArrowRight className="size-3.5" aria-hidden />
        <span className="sr-only">{task.title}</span>
      </Link>
    </li>
  )
}

export function MyWork({ suiteSlug }: { suiteSlug?: string } = {}) {
  const { role, persona } = useRole()
  const { setTaskCompleted } = useWorkspace()
  const allTasks = useMyTasks()
  const suite = suiteSlug ? findSuite(suiteSlug) : undefined
  const tasks = useMemo(() => (suite ? allTasks.filter((t) => pathInModules(t.href, suite.modules)) : allTasks), [allTasks, suite])
  const [localDone, setLocalDone] = useState<Record<string, boolean>>({})
  const [module, setModule] = useState('all')

  const isDone = (t: RoleTask) => (role === 'QA Manager' ? t.completed : Boolean(localDone[t.id]))
  const toggle = (t: RoleTask, v: boolean) => (role === 'QA Manager' ? setTaskCompleted(t.id, v) : setLocalDone((s) => ({ ...s, [t.id]: v })))

  const modules = useMemo(() => [...new Set(tasks.map((t) => t.module))].sort(), [tasks])
  const filtered = tasks.filter((t) => module === 'all' || t.module === module)
  const open = filtered.filter((t) => !isDone(t))
  const done = filtered.filter(isDone)

  return (
    <>
      <PageHeader
        breadcrumbs={suite ? [{ label: suite.label, href: suite.href }, { label: 'My work' }] : [{ label: 'My work' }]}
        eyebrow={suite ? `${suite.fullLabel} · ${role}` : role}
        title={suite ? `${suite.label} · My work` : 'My work'}
        description={
          suite
            ? `Work assigned to ${persona.name} as ${role} in ${suite.fullLabel}, with pending items first.`
            : `Tasks assigned to ${persona.name} as ${role}, across every module this role can access.`
        }
      />

      <section aria-label="Task summary" className="mb-6 grid grid-cols-3 gap-4">
        {(['overdue', 'soon', 'later'] as Bucket[]).map((b) => (
          <div key={b} className="rounded-xl border bg-card p-4">
            <p className="text-xs font-medium text-muted-foreground">{BUCKET_LABEL[b]}</p>
            <p className={cn('mt-2 text-3xl font-semibold tabular-nums', b === 'overdue' ? 'text-destructive' : 'text-primary')}>
              {tasks.filter((t) => !isDone(t) && bucketOf(t) === b).length}
            </p>
          </div>
        ))}
      </section>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <label htmlFor="mw-module" className="text-sm text-muted-foreground">
          Module
        </label>
        <select id="mw-module" value={module} onChange={(e) => setModule(e.target.value)} className="h-8 rounded-md border bg-background px-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <option value="all">All modules</option>
          {modules.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      <Tabs defaultValue="open">
        <TabsList>
          <TabsTrigger value="open">Pending ({open.length})</TabsTrigger>
          <TabsTrigger value="assigned">All assigned ({filtered.length})</TabsTrigger>
          <TabsTrigger value="done">Completed ({done.length})</TabsTrigger>
        </TabsList>
        {(['open', 'assigned', 'done'] as const).map((tab) => {
          const byDue = (a: RoleTask, b: RoleTask) => a.dueOn.localeCompare(b.dueOn)
          const rows = tab === 'open' ? [...open].sort(byDue) : tab === 'assigned' ? [...filtered].sort(byDue) : done
          return (
            <TabsContent key={tab} value={tab} className="mt-4">
              {rows.length === 0 ? (
                <Empty className="border border-dashed bg-card py-12">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <Inbox />
                    </EmptyMedia>
                    <EmptyTitle>{tab === 'open' ? 'Nothing assigned' : 'No completed tasks'}</EmptyTitle>
                    <EmptyDescription>{tab === 'open' ? 'There are no open tasks for this role and filter.' : 'Tasks you mark complete appear here.'}</EmptyDescription>
                  </EmptyHeader>
                </Empty>
              ) : (
                <ul className="flex flex-col divide-y rounded-xl border bg-card">
                  {rows.map((t) => (
                    <TaskRow key={t.id} task={t} done={isDone(t)} onToggle={(v) => toggle(t, v)} />
                  ))}
                </ul>
              )}
            </TabsContent>
          )
        })}
      </Tabs>
    </>
  )
}
