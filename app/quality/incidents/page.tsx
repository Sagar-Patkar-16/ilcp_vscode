import type { Metadata } from 'next'
import { EventList } from '@/components/ilcp/events/event-list'

export const metadata: Metadata = { title: 'Incidents' }

export default function Page() {
  return <EventList kind="Incident" />
}
