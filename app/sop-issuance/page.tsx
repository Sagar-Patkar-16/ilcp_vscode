import type { Metadata } from 'next'
import { SopDashboard } from '@/components/ilcp/sop/sop-dashboard'

export const metadata: Metadata = { title: 'SOP issuance' }

export default function Page() {
  return <SopDashboard />
}
