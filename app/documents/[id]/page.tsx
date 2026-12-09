import type { Metadata } from 'next'
import { DocumentDetail } from '@/components/ilcp/documents/document-detail'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  return { title: `${decodeURIComponent(id)} · Document management` }
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <DocumentDetail id={decodeURIComponent(id)} />
}
