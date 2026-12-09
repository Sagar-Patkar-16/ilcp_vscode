import type { Metadata } from 'next'
import { DiReviewRegister } from '@/components/ilcp/data-integrity/di-registers'

export const metadata: Metadata = { title: 'User access review' }

export default async function Page({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams
  return <DiReviewRegister key={view ?? 'all'} type="User access" initialView={view} />
}
