import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { UserForm } from '@/components/ilcp/admin/admin-users'
import { getUser } from '@/lib/admin-data'

export const metadata: Metadata = { title: 'Edit user · Administration' }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!getUser(id)) notFound()
  return <UserForm key={id} id={id} />
}
