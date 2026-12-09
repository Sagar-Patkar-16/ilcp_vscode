import type { Metadata } from 'next'
import { EventForm } from '@/components/ilcp/events/event-form'

export const metadata: Metadata = { title: 'New · Non-conformance' }

export default function Page() {
  return <EventForm kind="Non-conformance" />
}
