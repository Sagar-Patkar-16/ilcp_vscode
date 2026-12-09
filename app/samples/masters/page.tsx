import type { Metadata } from 'next'
import { LimsMasters } from '@/components/ilcp/samples/lims-masters'

export const metadata: Metadata = { title: 'LIMS masters' }

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams
  return <LimsMasters initialTab={tab} />
}
