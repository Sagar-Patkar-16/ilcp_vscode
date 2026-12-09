import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { MyWork } from '@/components/ilcp/my-work/my-work'
import { findSuite, suites } from '@/lib/navigation'

export const dynamicParams = false

export function generateStaticParams() {
  return suites.map((s) => ({ suite: s.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ suite: string }> }): Promise<Metadata> {
  const { suite } = await params
  return { title: `${findSuite(suite)?.label ?? 'Module'} · My work` }
}

export default async function Page({ params }: { params: Promise<{ suite: string }> }) {
  const { suite } = await params
  if (!findSuite(suite)) notFound()
  return <MyWork suiteSlug={suite} />
}
