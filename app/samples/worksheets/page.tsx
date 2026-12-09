import type { Metadata } from 'next'
import { LimsWorksheets } from '@/components/ilcp/samples/lims-worksheets'

export const metadata: Metadata = { title: 'Worksheets and COA templates' }

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams
  return <LimsWorksheets initialTab={tab} />
}
