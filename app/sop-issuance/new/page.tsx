import type { Metadata } from 'next'
import { SopForm } from '@/components/ilcp/sop/sop-form'

export const metadata: Metadata = { title: 'Create SOP · SOP issuance' }

export default function Page() {
  return <SopForm />
}
