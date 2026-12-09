import type { Metadata } from 'next'
import { AssetForm } from '@/components/ilcp/assets/asset-form'

export const metadata: Metadata = { title: 'Register equipment' }

export default function Page() {
  return <AssetForm />
}
