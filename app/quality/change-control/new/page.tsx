import type { Metadata } from 'next'
import { ChangeForm } from '@/components/ilcp/change-control/change-form'

export const metadata: Metadata = { title: 'New change request' }

export default async function Page({ searchParams }: { searchParams: Promise<{ sample?: string }> }) {
  const { sample } = await searchParams
  return <ChangeForm key={sample ?? 'direct'} sampleId={sample} />
}
