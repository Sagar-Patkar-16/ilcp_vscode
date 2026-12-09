import type { Metadata } from 'next'
import { RiskDetail } from '@/components/ilcp/risk/risk-detail'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  return { title: `${decodeURIComponent(id)} · Risk management` }
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <RiskDetail id={decodeURIComponent(id)} />
}
