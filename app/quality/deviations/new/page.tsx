import type { Metadata } from 'next'
import { DeviationForm } from '@/components/ilcp/deviations/deviation-form'

export const metadata: Metadata = { title: 'Report deviation' }

export default function Page() {
  return <DeviationForm />
}
