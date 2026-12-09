import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { InventoryForm } from '@/components/ilcp/inventory/inventory-form'
import { getMaterial } from '@/lib/inventory-data'

export const metadata: Metadata = { title: 'Edit material' }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!getMaterial(decodeURIComponent(id))) notFound()
  return <InventoryForm id={decodeURIComponent(id)} />
}
