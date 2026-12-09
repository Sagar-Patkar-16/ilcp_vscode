import type { Metadata } from 'next'
import { AssetRegister } from '@/components/ilcp/assets/asset-register'

export const metadata: Metadata = { title: 'Equipment register' }

export default async function Page({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams
  return <AssetRegister initialView={view} />
}
