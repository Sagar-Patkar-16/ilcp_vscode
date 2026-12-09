import type { Metadata } from 'next'
import { CapaList } from '@/components/ilcp/capa/capa-list'

export const metadata: Metadata = { title: 'CAPA' }

export default function Page() {
  return <CapaList />
}
