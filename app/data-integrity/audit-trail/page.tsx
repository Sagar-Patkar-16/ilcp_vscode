import type { Metadata } from 'next'
import { DiReviewRegister } from '@/components/ilcp/data-integrity/di-registers'

export const metadata: Metadata = { title: 'Audit trail review' }

export default async function Page({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams
  return <DiReviewRegister key={view ?? 'all'} type="Audit trail" initialView={view} />
}
