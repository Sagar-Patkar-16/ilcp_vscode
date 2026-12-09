import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { StabilityDetail } from '@/components/ilcp/stability/stability-detail'
import { getStudy } from '@/lib/stability-data'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const study = getStudy(id)
  return { title: study ? `${study.id} · ${study.title}` : 'Study not found' }
}

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }) {
  const [{ id }, { tab }] = await Promise.all([params, searchParams])
  if (!getStudy(id)) notFound()
  return <StabilityDetail key={`${id}-${tab ?? ''}`} id={id} initialTab={tab} />
}
