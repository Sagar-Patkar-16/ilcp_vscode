import type { Metadata } from 'next'
import { DiForm } from '@/components/ilcp/data-integrity/di-form'

export const metadata: Metadata = { title: 'Log data integrity review' }

export default function Page() {
  return <DiForm />
}
