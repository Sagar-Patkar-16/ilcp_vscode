import type { Metadata } from 'next'
import { AuditDashboard } from '@/components/ilcp/audits/audit-dashboard'

export const metadata: Metadata = { title: 'Audit management' }

export default function Page() {
  return <AuditDashboard />
}
