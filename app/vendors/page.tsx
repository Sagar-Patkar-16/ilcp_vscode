import type { Metadata } from 'next'
import { VendorDashboard } from '@/components/ilcp/vendors/vendor-dashboard'

export const metadata: Metadata = { title: 'Vendor management' }

export default function Page() {
  return <VendorDashboard />
}
