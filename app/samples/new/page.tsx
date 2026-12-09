import type { Metadata } from 'next'
import { SampleForm } from '@/components/ilcp/samples/sample-form'

export const metadata: Metadata = { title: 'Register sample' }

export default async function Page({ searchParams }: { searchParams: Promise<{ master?: string }> }) {
  const { master } = await searchParams
  return <SampleForm initialMaster={master} />
}
