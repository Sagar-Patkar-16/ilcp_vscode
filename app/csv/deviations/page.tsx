import type { Metadata } from 'next'
import { CsvDeviationList } from '@/components/ilcp/csv/csv-registers'

export const metadata: Metadata = { title: 'Validation deviations' }

export default function Page() {
  return <CsvDeviationList />
}
