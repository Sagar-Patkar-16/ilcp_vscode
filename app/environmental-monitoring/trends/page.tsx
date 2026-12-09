import type { Metadata } from 'next'
import { EmTrends } from '@/components/ilcp/em/em-trends'

export const metadata: Metadata = { title: 'EM trend reports' }

export default async function Page({ searchParams }: { searchParams: Promise<{ point?: string }> }) {
  const { point } = await searchParams
  return <EmTrends key={point ?? 'default'} initialPoint={point} />
}
