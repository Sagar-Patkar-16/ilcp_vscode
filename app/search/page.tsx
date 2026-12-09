import type { Metadata } from 'next'
import { SearchResults } from '@/components/ilcp/search/search-results'

export const metadata: Metadata = { title: 'Search' }

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = '' } = await searchParams
  return <SearchResults key={q} query={q} />
}
