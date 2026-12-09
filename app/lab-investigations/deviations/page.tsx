import type { Metadata } from 'next'
import { LabRegister } from '@/components/ilcp/lab/lab-registers'

export const metadata: Metadata = { title: 'Lab deviation register' }

export default async function Page({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams
  return <LabRegister key={view ?? 'all'} type="Lab deviation" initialView={view} />
}
