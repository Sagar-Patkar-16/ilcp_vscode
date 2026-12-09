import type { Metadata } from 'next'
import { AuditForm } from '@/components/ilcp/audits/audit-form'

export const metadata: Metadata = { title: 'Create audit' }

export default function Page() {
  return <AuditForm />
}
