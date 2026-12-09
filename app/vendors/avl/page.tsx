import type { Metadata } from 'next'
import { VendorAvl } from '@/components/ilcp/vendors/vendor-lists'

export const metadata: Metadata = { title: 'Approved vendor list' }

export default function Page() {
  return <VendorAvl />
}
