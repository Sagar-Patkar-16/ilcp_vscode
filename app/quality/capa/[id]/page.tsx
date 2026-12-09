import type { Metadata } from 'next'
import { CapaDetail } from '@/components/ilcp/capa/capa-detail'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  return { title: `${decodeURIComponent(id)} · CAPA` }
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <CapaDetail id={decodeURIComponent(id)} />
}
