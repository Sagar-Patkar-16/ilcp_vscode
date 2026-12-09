import type { Metadata } from 'next'
import { AssetSchedule } from '@/components/ilcp/assets/asset-lists'

export const metadata: Metadata = { title: 'Calibration & maintenance' }

export default function Page() {
  return <AssetSchedule />
}
