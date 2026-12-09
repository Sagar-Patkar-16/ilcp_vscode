import type { Metadata } from 'next'
import { OverviewDashboard } from '@/components/ilcp/dashboard/overview-dashboard'

export const metadata: Metadata = { title: 'Overview dashboard' }

export default function Page() {
  return <OverviewDashboard />
}
