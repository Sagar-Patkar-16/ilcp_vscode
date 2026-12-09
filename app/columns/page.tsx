import type { Metadata } from 'next'
import { ColumnDashboard } from '@/components/ilcp/columns/column-dashboard'

export const metadata: Metadata = { title: 'Column management' }

export default function Page() {
  return <ColumnDashboard />
}
