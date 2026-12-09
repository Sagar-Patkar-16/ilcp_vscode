import type { Metadata } from 'next'
import { Suspense } from 'react'
import { RiskForm } from '@/components/ilcp/risk/risk-form'

export const metadata: Metadata = { title: 'New risk assessment' }

export default function Page() {
  return (
    <Suspense>
      <RiskForm />
    </Suspense>
  )
}
