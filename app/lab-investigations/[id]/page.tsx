import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { LabDetail } from '@/components/ilcp/lab/lab-detail'
import { getInvestigation } from '@/lib/lab-data'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const inv = getInvestigation(id)
  return { title: inv ? `${inv.id} · ${inv.title}` : 'Investigation not found' }
}

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }) {
  const [{ id }, { tab }] = await Promise.all([params, searchParams])
  if (!getInvestigation(id)) notFound()
  return <LabDetail key={`${id}-${tab ?? ''}`} id={id} initialTab={tab} />
}
