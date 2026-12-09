import type { Metadata } from 'next'
import { AuditTrailViewer } from '@/components/ilcp/global/audit-settings'

export const metadata: Metadata = { title: 'Audit trail · Administration' }

export default function Page() {
  return <AuditTrailViewer />
}
