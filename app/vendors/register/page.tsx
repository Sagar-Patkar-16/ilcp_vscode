import type { Metadata } from 'next'
import { VendorRegister } from '@/components/ilcp/vendors/vendor-register'

export const metadata: Metadata = { title: 'Vendor register' }

export default async function Page({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams
  return <VendorRegister key={view ?? ''} initialView={view} />
}
