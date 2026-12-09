import type { Metadata } from 'next'
import { NotificationCenter } from '@/components/ilcp/global/notification-center'

export const metadata: Metadata = { title: 'Notification center' }

export default function Page() {
  return <NotificationCenter />
}
