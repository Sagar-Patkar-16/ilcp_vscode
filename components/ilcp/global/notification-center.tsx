'use client'

import { useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { AlarmClock, BellRing, CalendarClock, CheckCheck, ClipboardCheck, GraduationCap, SearchCheck, Server, Settings2 } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { StatusBadge } from '@/components/ilcp/status-badge'
import { SectionCard, staticNotice } from '@/components/ilcp/ops/ops-shared'
import { centerNotifications, type NotificationCategory } from '@/lib/global-data'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'

const icons: Record<NotificationCategory, LucideIcon> = { Approval: ClipboardCheck, Overdue: AlarmClock, 'Due date': CalendarClock, Finding: SearchCheck, Training: GraduationCap, System: Server }
const CATEGORIES = ['All', 'Approval', 'Overdue', 'Due date', 'Finding', 'Training', 'System'] as const

export function NotificationCenter() {
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>('All')
  const [unreadOnly, setUnreadOnly] = useState(false)
  const [readIds, setReadIds] = useState<Set<string>>(() => new Set(centerNotifications.filter((n) => n.read).map((n) => n.id)))
  const items = centerNotifications.filter((n) => (filter === 'All' || n.category === filter) && (!unreadOnly || !readIds.has(n.id)))
  const unread = centerNotifications.filter((n) => !readIds.has(n.id)).length

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Notification center' }]}
        eyebrow="Workspace"
        title="Notification center"
        description={`${unread} unread · approvals, overdue items, due dates, findings and training reminders across your sites.`}
        actions={
          <>
            <Button variant="outline" render={<Link href="/profile#notifications" />} nativeButton={false}>
              <Settings2 data-icon="inline-start" />
              Preferences
            </Button>
            <Button onClick={() => { setReadIds(new Set(centerNotifications.map((n) => n.id))); toast.success(staticNotice('All notifications marked as read')) }} disabled={!unread}>
              <CheckCheck data-icon="inline-start" />
              Mark all as read
            </Button>
          </>
        }
      />
      <div className="flex flex-col gap-6">
        <DemoNotice>Notifications are illustrative examples. No alerts are generated or delivered by email.</DemoNotice>
        <div className="grid gap-6 lg:grid-cols-[14rem_1fr]">
          <nav aria-label="Notification categories" className="flex gap-2 overflow-x-auto lg:flex-col">
            {CATEGORIES.map((c) => {
              const count = centerNotifications.filter((n) => (c === 'All' || n.category === c) && !readIds.has(n.id)).length
              return (
                <button key={c} type="button" aria-pressed={filter === c} onClick={() => setFilter(c)} className={cn('flex shrink-0 items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring', filter === c ? 'bg-primary/10 font-medium text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground')}>
                  {c}
                  {count > 0 && <span className="rounded-full bg-primary px-1.5 text-[11px] font-semibold tabular-nums text-primary-foreground">{count}</span>}
                </button>
              )
            })}
          </nav>
          <SectionCard
            title={filter === 'All' ? 'All notifications' : filter}
            description={`${items.length} shown`}
            action={
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" className="size-4 accent-primary" checked={unreadOnly} onChange={(e) => setUnreadOnly(e.target.checked)} />
                Unread only
              </label>
            }
          >
            {items.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-10 text-center text-sm text-muted-foreground">
                <BellRing className="size-6" aria-hidden />
                You&apos;re all caught up.
              </div>
            ) : (
              <ul className="-mx-1 flex flex-col divide-y">
                {items.map((n) => {
                  const Icon = icons[n.category]
                  const isRead = readIds.has(n.id)
                  return (
                    <li key={n.id} className={cn('flex gap-3 px-1 py-4', !isRead && 'bg-primary/[0.03]')}>
                      <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-lg', n.priority === 'High' ? 'bg-destructive/10 text-destructive' : n.priority === 'Medium' ? 'bg-warning/15 text-warning' : 'bg-muted text-muted-foreground')}>
                        <Icon className="size-4" aria-hidden />
                      </span>
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {!isRead && <span className="size-2 rounded-full bg-primary" aria-label="Unread" />}
                          <span className="font-medium">{n.title}</span>
                          <StatusBadge tone={n.priority === 'High' ? 'danger' : n.priority === 'Medium' ? 'warning' : 'neutral'}>{n.priority}</StatusBadge>
                          <span className="text-xs text-muted-foreground">{n.category}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">{n.body}</p>
                        <div className="flex flex-wrap items-center gap-3 text-xs">
                          <span className="tabular-nums text-muted-foreground">{formatDateTime(n.at)}</span>
                          <Link href={n.href} className="font-medium text-primary hover:underline">{`Open ${n.recordId}`}</Link>
                          {!isRead && (
                            <button type="button" className="text-muted-foreground hover:text-foreground hover:underline" onClick={() => setReadIds((s) => new Set(s).add(n.id))}>
                              Mark as read
                            </button>
                          )}
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </SectionCard>
        </div>
      </div>
    </>
  )
}
