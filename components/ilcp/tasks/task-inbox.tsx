'use client'

import Link from 'next/link'
import { useState } from 'react'
import { BellOff, CheckCheck, Inbox } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { daysUntil, formatDate, formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import { DemoNotice } from '../demo-notice'
import { PageHeader } from '../page-header'
import { PriorityBadge, StatusBadge } from '../status-badge'
import { useWorkspace } from '../workspace-store'

function TaskList({ showCompleted }: { showCompleted: boolean }) {
  const { tasks, setTaskCompleted } = useWorkspace()
  const rows = tasks.filter((t) => t.completed === showCompleted)
  if (rows.length === 0) {
    return (
      <Empty className="border border-dashed bg-card py-12">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Inbox />
          </EmptyMedia>
          <EmptyTitle>{showCompleted ? 'No completed tasks' : 'Inbox zero'}</EmptyTitle>
          <EmptyDescription>{showCompleted ? 'Tasks you mark complete appear here.' : 'You have no open tasks.'}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }
  return (
    <ul className="flex flex-col divide-y rounded-xl border bg-card">
      {rows.map((t) => {
        const days = daysUntil(t.dueOn)
        const checkboxId = `task-${t.id}`
        return (
          <li key={t.id} className="flex items-start gap-3 p-4">
            <Checkbox id={checkboxId} checked={t.completed} onCheckedChange={(c) => setTaskCompleted(t.id, Boolean(c))} className="mt-0.5" aria-label={`Mark "${t.title}" as ${t.completed ? 'open' : 'complete'}`} />
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <Link href={t.href} className={cn('w-fit rounded-sm text-sm font-medium outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring', t.completed && 'text-muted-foreground line-through')}>
                {t.title}
              </Link>
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <StatusBadge>{t.type}</StatusBadge>
                <PriorityBadge priority={t.priority} />
                <span className="font-mono">{t.recordId}</span>
                <span aria-hidden>·</span>
                <span className={!t.completed && days < 0 ? 'font-medium text-destructive' : undefined}>
                  {!t.completed && days < 0 ? 'Overdue, was due ' : 'Due '}
                  {formatDate(t.dueOn)}
                </span>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

function NotificationList() {
  const { notifications, markNotificationRead } = useWorkspace()
  if (notifications.length === 0) {
    return (
      <Empty className="border border-dashed bg-card py-12">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <BellOff />
          </EmptyMedia>
          <EmptyTitle>No notifications</EmptyTitle>
        </EmptyHeader>
      </Empty>
    )
  }
  return (
    <ul className="flex flex-col divide-y rounded-xl border bg-card">
      {notifications.map((n) => (
        <li key={n.id} className="flex items-start gap-3 p-4">
          <span aria-hidden className={cn('mt-1.5 size-2 shrink-0 rounded-full', n.read ? 'bg-border' : 'bg-ring')} />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <Link href={n.href} onClick={() => markNotificationRead(n.id)} className={cn('w-fit rounded-sm text-sm outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring', !n.read && 'font-medium')}>
              {n.title}
              {!n.read && <span className="sr-only"> (unread)</span>}
            </Link>
            <p className="text-sm text-muted-foreground">{n.body}</p>
            <p className="text-xs text-muted-foreground">{formatDateTime(n.createdAt)}</p>
          </div>
          {!n.read && (
            <Button variant="ghost" size="sm" onClick={() => markNotificationRead(n.id)}>
              Mark read
            </Button>
          )}
        </li>
      ))}
    </ul>
  )
}

export function TaskInbox({ initialTab }: { initialTab: string }) {
  const { tasks, unreadCount, markAllNotificationsRead } = useWorkspace()
  const [tab, setTab] = useState(['open', 'completed', 'notifications'].includes(initialTab) ? initialTab : 'open')
  const openCount = tasks.filter((t) => !t.completed).length

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Notifications and tasks' }]}
        eyebrow="Inbox"
        title="Notifications and tasks"
        description="Work assigned to you and updates on records you follow."
        actions={
          tab === 'notifications' && (
            <Button variant="outline" onClick={markAllNotificationsRead} disabled={unreadCount === 0}>
              <CheckCheck data-icon="inline-start" />
              Mark all read
            </Button>
          )
        }
      />
      <DemoNotice>Tasks and notifications are demo items. Completion and read state apply to this session only.</DemoNotice>
      <Tabs value={tab} onValueChange={(v) => setTab(String(v))}>
        <TabsList>
          <TabsTrigger value="open">Open tasks ({openCount})</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
          <TabsTrigger value="notifications">Notifications{unreadCount > 0 ? ` (${unreadCount})` : ''}</TabsTrigger>
        </TabsList>
        <TabsContent value="open" className="mt-4">
          <TaskList showCompleted={false} />
        </TabsContent>
        <TabsContent value="completed" className="mt-4">
          <TaskList showCompleted />
        </TabsContent>
        <TabsContent value="notifications" className="mt-4">
          <NotificationList />
        </TabsContent>
      </Tabs>
    </>
  )
}
