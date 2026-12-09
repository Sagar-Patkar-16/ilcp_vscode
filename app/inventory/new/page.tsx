import type { Metadata } from 'next'
import { InventoryForm } from '@/components/ilcp/inventory/inventory-form'

export const metadata: Metadata = { title: 'Add material' }

export default function Page() {
  return <InventoryForm />
}
