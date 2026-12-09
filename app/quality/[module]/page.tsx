import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PlannedModule } from '@/components/ilcp/planned-module'
import { qualityGroup } from '@/lib/navigation'

const plannedQuality = qualityGroup.children.filter((m) => m.status === 'planned')
const find = (slug: string) => plannedQuality.find((m) => m.slug === slug)

export const dynamicParams = false

export function generateStaticParams() {
  return plannedQuality.map((m) => ({ module: m.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ module: string }> }): Promise<Metadata> {
  const { module: slug } = await params
  return { title: find(slug)?.label ?? 'Not found' }
}

export default async function Page({ params }: { params: Promise<{ module: string }> }) {
  const { module: slug } = await params
  const mod = find(slug)
  if (!mod) notFound()
  return <PlannedModule module={mod} breadcrumbs={[{ label: 'Quality management', href: '/quality' }, { label: mod.label }]} />
}
