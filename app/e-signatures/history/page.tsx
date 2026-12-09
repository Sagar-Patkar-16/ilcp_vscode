import type { Metadata } from 'next'
import { EsignHistoryRegister } from '@/components/ilcp/esign/esign-registers'

export const metadata: Metadata = { title: 'Signature history · E-signatures' }

export default function Page() {
  return <EsignHistoryRegister />
}
