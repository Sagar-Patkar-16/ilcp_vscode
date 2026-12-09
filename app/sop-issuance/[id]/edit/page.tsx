import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { SopForm } from '@/components/ilcp/sop/sop-form'
import { getSop } from '@/lib/sop-data'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  return { title: `Edit ${decodeURIComponent(id)} · SOP issuance` }
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const sop = getSop(decodeURIComponent(id))
  if (!sop) notFound()
  return <SopForm sop={sop} />
}
