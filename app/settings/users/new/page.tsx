import type { Metadata } from 'next'
import { UserForm } from '@/components/ilcp/admin/admin-users'

export const metadata: Metadata = { title: 'Add user · Administration' }

export default function Page() {
  return <UserForm />
}
