import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CsvDetail } from '@/components/ilcp/csv/csv-detail'
import { getProject } from '@/lib/csv-data'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const p = getProject(id)
  return { title: p ? `${p.id} · ${p.systemName}` : 'Validation project not found' }
}

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string; doc?: string }> }) {
  const [{ id }, { tab, doc }] = await Promise.all([params, searchParams])
  if (!getProject(id)) notFound()
  return <CsvDetail key={`${id}-${tab ?? ''}-${doc ?? ''}`} id={id} initialTab={tab} initialDoc={doc} />
}
