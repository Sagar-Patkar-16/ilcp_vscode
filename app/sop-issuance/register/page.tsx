import type { Metadata } from 'next'
import { SopRegister } from '@/components/ilcp/sop/sop-register'

export const metadata: Metadata = { title: 'SOP register · SOP issuance' }

export default async function Page({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams
  return <SopRegister key={view ?? 'all'} initialView={view} />
}
