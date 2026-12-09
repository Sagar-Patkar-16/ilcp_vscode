import type { Metadata } from 'next'
import { TrainingRegister } from '@/components/ilcp/training/training-register'

export const metadata: Metadata = { title: 'Training register' }

export default async function Page({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams
  return <TrainingRegister key={view ?? ''} initialView={view} />
}
