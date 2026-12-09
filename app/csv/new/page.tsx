import type { Metadata } from 'next'
import { CsvForm } from '@/components/ilcp/csv/csv-form'

export const metadata: Metadata = { title: 'Create validation project' }

export default function Page() {
  return <CsvForm />
}
