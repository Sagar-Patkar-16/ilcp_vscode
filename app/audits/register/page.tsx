import type { Metadata } from 'next'
import { AuditRegister } from '@/components/ilcp/audits/audit-register'

export const metadata: Metadata = { title: 'Audit register' }

export default async function Page({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams
  return <AuditRegister key={view ?? ''} initialView={view} />
}
