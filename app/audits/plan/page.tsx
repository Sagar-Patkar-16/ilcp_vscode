import type { Metadata } from 'next'
import { AuditCalendar } from '@/components/ilcp/audits/audit-calendar'

export const metadata: Metadata = { title: 'Audit calendar and plan' }

export default function Page() {
  return <AuditCalendar />
}
