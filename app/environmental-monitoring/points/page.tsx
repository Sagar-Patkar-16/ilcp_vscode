import type { Metadata } from 'next'
import { PointRegister } from '@/components/ilcp/em/em-registers'

export const metadata: Metadata = { title: 'Monitoring points' }

export default function Page() {
  return <PointRegister />
}
