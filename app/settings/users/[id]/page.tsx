import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { UserDetail } from '@/components/ilcp/admin/admin-users'
import { getUser } from '@/lib/admin-data'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  return { title: getUser(id) ? `${getUser(id)?.name} · Users` : 'User not found' }
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!getUser(id)) notFound()
  return <UserDetail id={id} />
}
