import type { Metadata } from 'next'
import { VendorRequalification } from '@/components/ilcp/vendors/vendor-lists'

export const metadata: Metadata = { title: 'Requalification & vendor audits' }

export default function Page() {
  return <VendorRequalification />
}
