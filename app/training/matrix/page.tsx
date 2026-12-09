import type { Metadata } from 'next'
import { CompetencyMatrix } from '@/components/ilcp/training/competency-matrix'

export const metadata: Metadata = { title: 'Competency matrix' }

export default function Page() {
  return <CompetencyMatrix />
}
