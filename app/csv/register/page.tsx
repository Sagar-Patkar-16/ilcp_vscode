import type { Metadata } from 'next'
import { CsvProjectRegister } from '@/components/ilcp/csv/csv-registers'

export const metadata: Metadata = { title: 'Validation project register' }

export default async function Page({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams
  return <CsvProjectRegister key={view ?? 'all'} initialView={view} />
}
