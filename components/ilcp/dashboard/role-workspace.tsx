'use client'

import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { canView, canWrite } from '@/lib/roles'
import { ROLE_TASKS, ROLE_WORKSPACE, type RoleTask } from '@/lib/role-work'
import { StatusBadge } from '../status-badge'
import { useRole } from '../role-store'
import { useWorkspace } from '../workspace-store'

/** QA Manager work comes from the live workspace store; other roles use their simulated queues. */
export function useMyTasks(): RoleTask[] {
  const { role } = useRole()
  const { tasks } = useWorkspace()
  if (role !== 'QA Manager') return ROLE_TASKS[role]
  return tasks.map((t) => ({ ...t, module: moduleFromHref(t.href), source: 'Documented' as const }))
}

function moduleFromHref(href: string) {
  const seg = href.split('?')[0].split('/').filter(Boolean)
  const key = seg[0] === 'quality' ? seg[1] : seg[0]
  return (key ?? 'workspace').replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase())
}

export function RoleWorkspacePanel() {
  const { role, persona } = useRole()
  const ws = ROLE_WORKSPACE[role]
  const links = ws.links.filter((l) => (l.href.endsWith('/new') ? canWrite(role, l.href) : canView(role, l.href)))

  return (
    <Card className="mb-6">
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle>{role} workspace</CardTitle>
          <StatusBadge tone="neutral">Simulated role</StatusBadge>
        </div>
        <CardDescription>
          {persona.name} · {persona.title} · {persona.site}. {ws.focus}
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div>
          <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Responsibilities</h3>
          <ul className="flex flex-col gap-2">
            {ws.responsibilities.map((r) => (
              <li key={r} className="flex items-start gap-2 text-sm">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                {r}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Quick access</h3>
          <ul className="grid gap-2 sm:grid-cols-2">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="group flex h-full items-start justify-between gap-3 rounded-lg border p-3 outline-none hover:border-ring/50 focus-visible:ring-2 focus-visible:ring-ring">
                  <span className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium">{l.label}</span>
                    <span className="text-xs text-muted-foreground">{l.description}</span>
                  </span>
                  <ArrowRight className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}
