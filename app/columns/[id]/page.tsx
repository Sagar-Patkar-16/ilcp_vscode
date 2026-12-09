import type { Metadata } from 'next'
import { ColumnDetail } from '@/components/ilcp/columns/column-detail'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  return { title: `${decodeURIComponent(id)} · Column management` }
}

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }) {
  const { id } = await params
  const { tab } = await searchParams
  return <ColumnDetail key={`${id}-${tab ?? ''}`} id={decodeURIComponent(id)} initialTab={tab} />
}
