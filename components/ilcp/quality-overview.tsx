import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { qualityGroup } from '@/lib/navigation'
import { PageHeader } from './page-header'
import { ModuleStatusBadge } from './status-badge'

export function QualityOverview() {
  return (
    <>
      <PageHeader breadcrumbs={[{ label: 'Quality management' }]} eyebrow="Module group" title={qualityGroup.label} description={qualityGroup.description} />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {qualityGroup.children.map((m) => {
          const Icon = m.icon
          return (
            <li key={m.href}>
              <Link href={m.href} className="group flex h-full flex-col gap-3 rounded-xl border bg-card p-5 outline-none transition-colors hover:border-ring/50 focus-visible:ring-3 focus-visible:ring-ring/40">
                <div className="flex items-center justify-between">
                  <span className="grid size-9 place-items-center rounded-lg bg-secondary text-secondary-foreground">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <ModuleStatusBadge status={m.status} />
                </div>
                <div className="flex flex-col gap-1">
                  <h2 className="font-semibold text-primary">{m.label}</h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">{m.description}</p>
                </div>
                <span className="mt-auto flex items-center gap-1 text-sm font-medium text-ring">
                  {m.status === 'available' ? 'Open module' : 'View planned scope'}
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </>
  )
}
