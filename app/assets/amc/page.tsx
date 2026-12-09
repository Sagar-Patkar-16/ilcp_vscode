import type { Metadata } from 'next'
import { AssetAmc } from '@/components/ilcp/assets/asset-lists'

export const metadata: Metadata = { title: 'AMC tracking' }

export default function Page() {
  return <AssetAmc />
}
