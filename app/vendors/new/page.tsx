import type { Metadata } from 'next'
import { VendorForm } from '@/components/ilcp/vendors/vendor-form'

export const metadata: Metadata = { title: 'Vendor request' }

export default function Page() {
  return <VendorForm />
}
