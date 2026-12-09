import type { Metadata } from 'next'
import { PermissionMatrix } from '@/components/ilcp/admin/admin-roles'

export const metadata: Metadata = { title: 'Permission matrix · Administration' }

export default async function Page({ searchParams }: { searchParams: Promise<{ role?: string }> }) {
  const { role } = await searchParams
  return <PermissionMatrix key={role ?? ''} initialRole={role} />
}
