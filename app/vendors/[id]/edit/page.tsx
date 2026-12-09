import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { VendorForm } from '@/components/ilcp/vendors/vendor-form'
import { getVendor } from '@/lib/vendor-data'

export const metadata: Metadata = { title: 'Edit vendor' }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!getVendor(decodeURIComponent(id))) notFound()
  return <VendorForm id={decodeURIComponent(id)} />
}
