import type { Metadata } from 'next'
import { VendorDetail } from '@/components/ilcp/vendors/vendor-detail'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  return { title: `${decodeURIComponent(id)} · Vendor management` }
}

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }) {
  const { id } = await params
  const { tab } = await searchParams
  return <VendorDetail key={`${id}-${tab ?? ''}`} id={decodeURIComponent(id)} initialTab={tab} />
}
