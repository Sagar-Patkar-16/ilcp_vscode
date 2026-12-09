import type { Metadata } from 'next'
import { MasterSampleRecord } from '@/components/ilcp/samples/master-sample-record'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  return { title: `${decodeURIComponent(id)} · Master sample` }
}

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }) {
  const { id } = await params
  const { tab } = await searchParams
  return <MasterSampleRecord key={id} id={decodeURIComponent(id)} initialTab={tab} />
}
