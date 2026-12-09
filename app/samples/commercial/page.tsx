import type { Metadata } from 'next'
import { LimsCommercial } from '@/components/ilcp/samples/lims-commercial'

export const metadata: Metadata = { title: 'Test costing and commercial' }

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams
  return <LimsCommercial initialTab={tab} />
}
