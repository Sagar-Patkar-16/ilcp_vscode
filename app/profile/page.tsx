import type { Metadata } from 'next'
import { UserProfile } from '@/components/ilcp/global/profile-sites'

export const metadata: Metadata = { title: 'My profile' }

export default function Page() {
  return <UserProfile />
}
