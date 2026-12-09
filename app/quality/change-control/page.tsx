import type { Metadata } from 'next'
import { ChangeList } from '@/components/ilcp/change-control/change-list'

export const metadata: Metadata = { title: 'Change control' }

export default function Page() {
  return <ChangeList />
}
