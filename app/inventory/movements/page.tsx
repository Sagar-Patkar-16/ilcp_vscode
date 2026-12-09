import type { Metadata } from 'next'
import { InventoryMovements } from '@/components/ilcp/inventory/inventory-lists'

export const metadata: Metadata = { title: 'Stock movements' }

export default function Page() {
  return <InventoryMovements />
}
