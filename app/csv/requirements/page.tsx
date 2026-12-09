import type { Metadata } from 'next'
import { CsvRequirementsRegister } from '@/components/ilcp/csv/csv-registers'

export const metadata: Metadata = { title: 'Requirements register' }

export default function Page() {
  return <CsvRequirementsRegister />
}
