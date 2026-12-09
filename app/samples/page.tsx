import type { Metadata } from 'next'
import { SampleDashboard } from '@/components/ilcp/samples/sample-dashboard'

export const metadata: Metadata = { title: 'Sample management' }

export default function Page() {
  return <SampleDashboard />
}
