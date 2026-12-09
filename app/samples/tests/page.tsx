import type { Metadata } from 'next'
import { LimsTests } from '@/components/ilcp/samples/lims-tests'

export const metadata: Metadata = { title: 'Test master' }

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams
  return <LimsTests initialTab={tab} />
}
