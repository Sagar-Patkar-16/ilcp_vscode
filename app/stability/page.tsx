import type { Metadata } from 'next'
import { StabilityDashboard } from '@/components/ilcp/stability/stability-dashboard'

export const metadata: Metadata = { title: 'Stability study management' }

export default function Page() {
  return <StabilityDashboard />
}
