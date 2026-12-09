import type { Metadata } from 'next'
import { VendorRiskSummary } from '@/components/ilcp/vendors/vendor-lists'

export const metadata: Metadata = { title: 'Vendor risk summary' }

export default function Page() {
  return <VendorRiskSummary />
}
