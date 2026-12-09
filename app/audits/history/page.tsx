import type { Metadata } from 'next'
import { AuditHistory } from '@/components/ilcp/audits/audit-history'

export const metadata: Metadata = { title: 'Audit history' }

export default function Page() {
  return <AuditHistory />
}
