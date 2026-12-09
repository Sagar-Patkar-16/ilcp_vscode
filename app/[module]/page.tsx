import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PlannedModule } from '@/components/ilcp/planned-module'
import { plannedRootModules } from '@/lib/navigation'

const find = (slug: string) => plannedRootModules.find((m) => m.slug === slug)

export const dynamicParams = false

export function generateStaticParams() {
  return plannedRootModules.map((m) => ({ module: m.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ module: string }> }): Promise<Metadata> {
  const { module: slug } = await params
  return { title: find(slug)?.label ?? 'Not found' }
}

export default async function Page({ params }: { params: Promise<{ module: string }> }) {
  const { module: slug } = await params
  const mod = find(slug)
  if (!mod) notFound()
  return <PlannedModule module={mod} breadcrumbs={[{ label: mod.label }]} />
}
