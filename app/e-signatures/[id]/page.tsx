import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { EsignDetail } from '@/components/ilcp/esign/esign-detail'
import { getRequest } from '@/lib/esign-data'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  return { title: getRequest(id) ? `${id} · E-signatures` : 'Request not found' }
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!getRequest(id)) notFound()
  return <EsignDetail key={id} id={id} />
}
