import type { Metadata } from 'next'
import { TaskInbox } from '@/components/ilcp/tasks/task-inbox'

export const metadata: Metadata = { title: 'Notifications and tasks' }

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams
  return <TaskInbox key={tab ?? 'open'} initialTab={tab ?? 'open'} />
}
