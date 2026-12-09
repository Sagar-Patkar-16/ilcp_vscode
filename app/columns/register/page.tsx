import type { Metadata } from 'next'
import { ColumnRegister } from '@/components/ilcp/columns/column-register'

export const metadata: Metadata = { title: 'Column register' }

export default async function Page({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams
  return <ColumnRegister key={view ?? ''} initialView={view} />
}
