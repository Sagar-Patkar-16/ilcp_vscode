import type { Metadata } from 'next'
import { LabForm } from '@/components/ilcp/lab/lab-form'

export const metadata: Metadata = { title: 'New investigation' }

export default function Page() {
  return <LabForm />
}
