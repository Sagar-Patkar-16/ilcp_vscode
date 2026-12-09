import type { Metadata } from 'next'
import { InventoryDashboard } from '@/components/ilcp/inventory/inventory-dashboard'

export const metadata: Metadata = { title: 'Inventory management' }

export default function Page() {
  return <InventoryDashboard />
}
