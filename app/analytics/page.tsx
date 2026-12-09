import type { Metadata } from 'next'
import { AnalyticsDashboard } from '@/components/ilcp/analytics/analytics-dashboard'

export const metadata: Metadata = { title: 'Analytics and reports' }

export default async function Page({ searchParams }: { searchParams: Promise<{ role?: string }> }) {
  const { role } = await searchParams
  return <AnalyticsDashboard key={role ?? ''} initialRole={role} />
}
