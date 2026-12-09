import type { Metadata } from 'next'
import { DeviationDetail } from '@/components/ilcp/deviations/deviation-detail'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  return { title: `${decodeURIComponent(id)} · Deviation` }
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <DeviationDetail id={decodeURIComponent(id)} />
}
