import type { Metadata } from 'next'
import { DiSummary } from '@/components/ilcp/data-integrity/di-summary'

export const metadata: Metadata = { title: 'Data integrity review summary' }

export default function Page() {
  return <DiSummary />
}
