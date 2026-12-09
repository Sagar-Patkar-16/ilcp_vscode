import type { Metadata } from 'next'
import { SampleRegister } from '@/components/ilcp/stability/stability-registers'

export const metadata: Metadata = { title: 'Sample tracking' }

export default async function Page({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams
  return <SampleRegister key={view ?? 'all'} initialView={view} />
}
