import type { Metadata } from 'next'
import { SampleRegister } from '@/components/ilcp/samples/sample-register'

export const metadata: Metadata = { title: 'Sample register' }

export default async function Page({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams
  return <SampleRegister key={view ?? ''} initialView={view} />
}
