import type { Metadata } from 'next'
import { TrainingDashboard } from '@/components/ilcp/training/training-dashboard'

export const metadata: Metadata = { title: 'Training management' }

export default function Page() {
  return <TrainingDashboard />
}
