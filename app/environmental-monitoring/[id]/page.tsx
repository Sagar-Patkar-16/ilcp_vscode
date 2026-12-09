import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { EmDetail } from '@/components/ilcp/em/em-detail'
import { getRecord } from '@/lib/em-data'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  return { title: getRecord(id) ? `${id} · Environmental monitoring` : 'Record not found' }
}

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }) {
  const [{ id }, { tab }] = await Promise.all([params, searchParams])
  if (!getRecord(id)) notFound()
  return <EmDetail key={`${id}-${tab ?? ''}`} id={id} initialTab={tab} />
}
