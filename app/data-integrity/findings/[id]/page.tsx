import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { DiFindingDetail } from '@/components/ilcp/data-integrity/di-detail'
import { getFinding } from '@/lib/di-data'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const f = getFinding(id)
  return { title: f ? `${f.id} · ${f.title}` : 'Finding not found' }
}

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }) {
  const [{ id }, { tab }] = await Promise.all([params, searchParams])
  if (!getFinding(id)) notFound()
  return <DiFindingDetail key={`${id}-${tab ?? ''}`} id={id} initialTab={tab} />
}
