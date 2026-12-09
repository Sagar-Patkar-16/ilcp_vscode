import type { Metadata } from 'next'
import { MyWork } from '@/components/ilcp/my-work/my-work'

export const metadata: Metadata = { title: 'My work' }

export default function Page() {
  return <MyWork />
}
