import type { Metadata } from 'next'
import { LimsPlanning } from '@/components/ilcp/samples/lims-planning'

export const metadata: Metadata = { title: 'Test planning' }

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams
  return <LimsPlanning initialTab={tab} />
}
