import type { Metadata } from 'next'
import { SystemSettings } from '@/components/ilcp/global/audit-settings'

export const metadata: Metadata = { title: 'System settings · Administration' }

export default function Page() {
  return <SystemSettings />
}
