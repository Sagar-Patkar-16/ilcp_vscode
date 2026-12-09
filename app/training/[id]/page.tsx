import type { Metadata } from 'next'
import { TrainingDetail } from '@/components/ilcp/training/training-detail'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  return { title: `${decodeURIComponent(id)} · Training management` }
}

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string; employee?: string }> }) {
  const { id } = await params
  const { tab, employee } = await searchParams
  return <TrainingDetail key={`${id}-${tab ?? ''}-${employee ?? ''}`} id={decodeURIComponent(id)} initialTab={tab} initialEmployee={employee} />
}
