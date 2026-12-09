import type { Metadata } from 'next'
import { DiDashboard } from '@/components/ilcp/data-integrity/di-dashboard'

export const metadata: Metadata = { title: 'Data integrity' }

export default function Page() {
  return <DiDashboard />
}
