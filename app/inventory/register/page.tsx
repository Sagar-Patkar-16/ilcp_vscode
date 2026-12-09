import type { Metadata } from 'next'
import { InventoryRegister } from '@/components/ilcp/inventory/inventory-register'

export const metadata: Metadata = { title: 'Stock register' }

export default async function Page({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams
  return <InventoryRegister key={view ?? ''} initialView={view} />
}
