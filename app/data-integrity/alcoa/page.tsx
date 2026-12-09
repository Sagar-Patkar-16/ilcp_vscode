import type { Metadata } from 'next'
import { DiAlcoa } from '@/components/ilcp/data-integrity/di-alcoa'

export const metadata: Metadata = { title: 'ALCOA+ monitoring' }

export default function Page() {
  return <DiAlcoa />
}
