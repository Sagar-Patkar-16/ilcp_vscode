import type { Metadata } from 'next'
import { RecordRegister } from '@/components/ilcp/em/em-registers'

export const metadata: Metadata = { title: 'Monitoring register' }

export default async function Page({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams
  return <RecordRegister key={view ?? 'all'} initialView={view} />
}
