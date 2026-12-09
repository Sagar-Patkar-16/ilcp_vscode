import type { Metadata } from 'next'
import { TrainingForm } from '@/components/ilcp/training/training-form'

export const metadata: Metadata = { title: 'Assign training' }

export default function Page() {
  return <TrainingForm />
}
