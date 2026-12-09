import type { Metadata } from 'next'
import { CapaForm } from '@/components/ilcp/capa/capa-form'

export const metadata: Metadata = { title: 'New CAPA' }

export default async function Page({ searchParams }: { searchParams: Promise<{ deviation?: string }> }) {
  const { deviation } = await searchParams
  return <CapaForm key={deviation ?? 'blank'} sourceDeviationId={deviation} />
}
