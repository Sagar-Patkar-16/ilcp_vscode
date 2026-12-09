import type { Metadata } from 'next'
import { ColumnAlerts } from '@/components/ilcp/columns/column-alerts'

export const metadata: Metadata = { title: 'Column expiry & alerts' }

export default function Page() {
  return <ColumnAlerts />
}
