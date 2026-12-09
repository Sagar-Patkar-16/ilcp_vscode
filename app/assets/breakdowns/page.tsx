import type { Metadata } from 'next'
import { AssetBreakdowns } from '@/components/ilcp/assets/asset-lists'

export const metadata: Metadata = { title: 'Equipment breakdowns' }

export default function Page() {
  return <AssetBreakdowns />
}
