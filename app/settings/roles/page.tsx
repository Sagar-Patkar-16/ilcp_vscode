import type { Metadata } from 'next'
import { RoleRegister } from '@/components/ilcp/admin/admin-roles'

export const metadata: Metadata = { title: 'Roles · Administration' }

export default function Page() {
  return <RoleRegister />
}
