import type { Metadata } from 'next'
import { AssetDashboard } from '@/components/ilcp/assets/asset-dashboard'

export const metadata: Metadata = { title: 'Asset management' }

export default function Page() {
  return <AssetDashboard />
}
