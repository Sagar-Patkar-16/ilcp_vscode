import type { Metadata } from 'next'
import { QualityOverview } from '@/components/ilcp/quality-overview'

export const metadata: Metadata = { title: 'Quality management' }

export default function Page() {
  return <QualityOverview />
}
