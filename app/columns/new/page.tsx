import type { Metadata } from 'next'
import { ColumnForm } from '@/components/ilcp/columns/column-form'

export const metadata: Metadata = { title: 'Register column' }

export default function Page() {
  return <ColumnForm />
}
