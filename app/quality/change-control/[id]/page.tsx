import type { Metadata } from 'next'
import { ChangeDetail } from '@/components/ilcp/change-control/change-detail'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  return { title: `${decodeURIComponent(id)} · Change control` }
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <ChangeDetail id={decodeURIComponent(id)} />
}
