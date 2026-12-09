import type { Metadata } from 'next'
import { StabilityForm } from '@/components/ilcp/stability/stability-form'

export const metadata: Metadata = { title: 'Create stability protocol' }

export default function Page() {
  return <StabilityForm />
}
