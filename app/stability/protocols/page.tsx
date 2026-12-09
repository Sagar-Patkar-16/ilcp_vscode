import type { Metadata } from 'next'
import { ProtocolRegister } from '@/components/ilcp/stability/stability-registers'

export const metadata: Metadata = { title: 'Protocol register' }

export default async function Page({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams
  return <ProtocolRegister key={view ?? 'all'} initialView={view} />
}
