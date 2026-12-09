import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { AssetDetail } from '@/components/ilcp/assets/asset-detail'
import { getAsset } from '@/lib/asset-data'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const a = getAsset(id)
  return { title: a ? `${a.id} · ${a.name}` : 'Equipment not found' }
}

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }) {
  const [{ id }, { tab }] = await Promise.all([params, searchParams])
  if (!getAsset(id)) notFound()
  return <AssetDetail key={`${id}-${tab ?? ''}`} id={id} initialTab={tab} />
}
