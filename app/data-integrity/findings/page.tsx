import type { Metadata } from 'next'
import { DiFindingRegister } from '@/components/ilcp/data-integrity/di-registers'

export const metadata: Metadata = { title: 'Data integrity findings' }

export default async function Page({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams
  return <DiFindingRegister key={view ?? 'all'} initialView={view} />
}
