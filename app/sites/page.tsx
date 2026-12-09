import type { Metadata } from 'next'
import { SiteSelector } from '@/components/ilcp/global/profile-sites'

export const metadata: Metadata = { title: 'Select site' }

export default function Page() {
  return <SiteSelector />
}
