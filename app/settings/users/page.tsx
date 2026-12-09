import type { Metadata } from 'next'
import { UserRegister } from '@/components/ilcp/admin/admin-users'

export const metadata: Metadata = { title: 'Users · Administration' }

export default async function Page({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams
  return <UserRegister key={view ?? ''} initialView={view} />
}
