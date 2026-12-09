import type { Metadata } from 'next'
import { SampleDetail } from '@/components/ilcp/samples/sample-detail'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  return { title: `${decodeURIComponent(id)} · Sample management` }
}

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }) {
  const { id } = await params
  const { tab } = await searchParams
  return <SampleDetail key={`${id}-${tab ?? ''}`} id={decodeURIComponent(id)} initialTab={tab} />
}
