import type { Metadata } from 'next'
import { CsvDashboard } from '@/components/ilcp/csv/csv-dashboard'

export const metadata: Metadata = { title: 'Computer system validation' }

export default function Page() {
  return <CsvDashboard />
}
