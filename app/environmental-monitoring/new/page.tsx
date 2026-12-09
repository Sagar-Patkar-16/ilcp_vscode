import type { Metadata } from 'next'
import { EmForm } from '@/components/ilcp/em/em-form'

export const metadata: Metadata = { title: 'Create monitoring record' }

export default function Page() {
  return <EmForm />
}
