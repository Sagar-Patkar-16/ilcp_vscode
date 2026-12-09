import type { Metadata } from 'next'
import { EventForm } from '@/components/ilcp/events/event-form'

export const metadata: Metadata = { title: 'New · Incidents' }

export default function Page() {
  return <EventForm kind="Incident" />
}
