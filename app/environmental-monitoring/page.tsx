import type { Metadata } from 'next'
import { EmDashboard } from '@/components/ilcp/em/em-dashboard'

export const metadata: Metadata = { title: 'Environmental monitoring' }

export default function Page() {
  return <EmDashboard />
}
