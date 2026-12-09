import type { Metadata } from 'next'
import { RiskList } from '@/components/ilcp/risk/risk-list'

export const metadata: Metadata = { title: 'Risk management' }

export default function Page() {
  return <RiskList />
}
