import type { Metadata } from 'next'
import { LabDashboard } from '@/components/ilcp/lab/lab-dashboard'

export const metadata: Metadata = { title: 'Laboratory investigations' }

export default function Page() {
  return <LabDashboard />
}
