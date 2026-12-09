import type { Metadata } from 'next'
import { EventList } from '@/components/ilcp/events/event-list'

export const metadata: Metadata = { title: 'Non-conformance' }

export default function Page() {
  return <EventList kind="Non-conformance" />
}
