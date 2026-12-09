import type { Metadata } from 'next'
import { EventForm } from '@/components/ilcp/events/event-form'

export const metadata: Metadata = { title: 'New · Complaints' }

export default function Page() {
  return <EventForm kind="Complaint" />
}
