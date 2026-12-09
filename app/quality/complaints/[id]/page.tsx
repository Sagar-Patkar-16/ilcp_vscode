import type { Metadata } from 'next'
import { EventDetail } from '@/components/ilcp/events/event-detail'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  return { title: `${decodeURIComponent(id)} · Complaints` }
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <EventDetail kind="Complaint" id={decodeURIComponent(id)} />
}
