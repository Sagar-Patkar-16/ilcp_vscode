import type { Metadata } from 'next'
import { EsignRequestRegister } from '@/components/ilcp/esign/esign-registers'

export const metadata: Metadata = { title: 'E-signatures' }

export default async function Page({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams
  return <EsignRequestRegister key={view ?? ''} initialView={view} />
}
