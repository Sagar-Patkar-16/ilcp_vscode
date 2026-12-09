import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ColumnForm } from '@/components/ilcp/columns/column-form'
import { getColumn } from '@/lib/column-data'

export const metadata: Metadata = { title: 'Edit column' }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!getColumn(decodeURIComponent(id))) notFound()
  return <ColumnForm id={decodeURIComponent(id)} />
}
