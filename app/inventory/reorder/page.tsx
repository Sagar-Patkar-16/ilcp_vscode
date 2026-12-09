import type { Metadata } from 'next'
import { InventoryReorder } from '@/components/ilcp/inventory/inventory-lists'

export const metadata: Metadata = { title: 'Reorder & expiry' }

export default function Page() {
  return <InventoryReorder />
}
