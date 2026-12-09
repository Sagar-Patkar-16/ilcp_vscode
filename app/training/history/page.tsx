import type { Metadata } from 'next'
import { TrainingHistory } from '@/components/ilcp/training/training-history'

export const metadata: Metadata = { title: 'Training history' }

export default function Page() {
  return <TrainingHistory />
}
