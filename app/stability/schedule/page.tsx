import type { Metadata } from 'next'
import { ScheduleRegister } from '@/components/ilcp/stability/stability-registers'

export const metadata: Metadata = { title: 'Pull schedule' }

export default async function Page({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams
  return <ScheduleRegister key={view ?? 'all'} initialView={view} />
}
