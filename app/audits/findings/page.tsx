import type { Metadata } from 'next'
import { FindingsRegister } from '@/components/ilcp/audits/findings-register'

export const metadata: Metadata = { title: 'Audit findings' }

export default async function Page({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams
  return <FindingsRegister key={view ?? ''} initialView={view} />
}
