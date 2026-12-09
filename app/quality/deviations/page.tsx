import type { Metadata } from 'next'
import { DeviationList } from '@/components/ilcp/deviations/deviation-list'

export const metadata: Metadata = { title: 'Deviations' }

export default async function Page({ searchParams }: { searchParams: Promise<{ severity?: string }> }) {
  const { severity } = await searchParams
  return <DeviationList key={severity ?? 'all'} initialSeverity={severity} />
}
