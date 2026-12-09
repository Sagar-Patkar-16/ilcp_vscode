import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { AssetForm } from '@/components/ilcp/assets/asset-form'
import { getAsset } from '@/lib/asset-data'

export const metadata: Metadata = { title: 'Edit equipment' }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const a = getAsset(id)
  if (!a || a.lifecycleStatus === 'Retired') notFound()
  return <AssetForm id={id} />
}
