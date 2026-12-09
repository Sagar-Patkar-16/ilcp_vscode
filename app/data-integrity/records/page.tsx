import type { Metadata } from 'next'
import { DiReviewRegister } from '@/components/ilcp/data-integrity/di-registers'

export const metadata: Metadata = { title: 'Electronic records monitoring' }

export default async function Page({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams
  return <DiReviewRegister key={view ?? 'all'} type="Electronic record" initialView={view} />
}
