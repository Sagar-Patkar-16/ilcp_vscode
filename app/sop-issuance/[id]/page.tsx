import type { Metadata } from 'next'
import { SopDetail } from '@/components/ilcp/sop/sop-detail'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  return { title: `${decodeURIComponent(id)} · SOP issuance` }
}

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }) {
  const { id } = await params
  const { tab } = await searchParams
  return <SopDetail key={`${id}-${tab ?? ''}`} id={decodeURIComponent(id)} initialTab={tab} />
}
