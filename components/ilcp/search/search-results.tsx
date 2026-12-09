'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Search, SearchX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { documentHref } from '@/lib/document-workflow'
import { eventHref } from '@/lib/event-workflow'
import { searchWorkspace } from '@/lib/search'
import { PageHeader } from '../page-header'
import { CapaStatusBadge, ChangeStatusBadge, DeviationStatusBadge, DocumentStatusBadge, EventStatusBadge, ModuleStatusBadge, RiskStatusBadge } from '../status-badge'
import { useWorkspace } from '../workspace-store'

function Section({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  if (count === 0) return null
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {title} ({count})
      </h2>
      <ul className="flex flex-col divide-y rounded-xl border bg-card">{children}</ul>
    </section>
  )
}

const rowLink = 'flex items-center gap-3 px-4 py-3 text-sm outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring'

export function SearchResults({ query }: { query: string }) {
  const router = useRouter()
  const { deviations, capas, changes, risks, tasks, events, documents } = useWorkspace()
  const [draft, setDraft] = useState(query)
  const results = searchWorkspace(query, deviations, capas, changes, risks, tasks, events, documents)
  const total =
    results.modules.length + results.deviations.length + results.capas.length + results.changes.length + results.risks.length + results.tasks.length + results.events.length + results.documents.length

  return (
    <>
      <PageHeader breadcrumbs={[{ label: 'Search' }]} title="Search" description="Searches module names, all demo quality records and tasks." />
      <form
        role="search"
        className="mb-6 max-w-xl"
        onSubmit={(e) => {
          e.preventDefault()
          router.push(`/search?q=${encodeURIComponent(draft.trim())}`)
        }}
      >
        <InputGroup className="bg-card">
          <InputGroupAddon>
            <Search aria-hidden />
          </InputGroupAddon>
          <InputGroupInput type="search" value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="Search query" placeholder="Record ID, title, module…" />
          <InputGroupAddon align="inline-end">
            <InputGroupButton type="submit" variant="secondary" disabled={!draft.trim()}>
              Search
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </form>

      {!query.trim() ? (
        <p className="text-sm text-muted-foreground">Enter a search term above, or press ⌘K anywhere.</p>
      ) : total === 0 ? (
        <Empty className="border border-dashed bg-card py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchX />
            </EmptyMedia>
            <EmptyTitle>No results for &ldquo;{query}&rdquo;</EmptyTitle>
            <EmptyDescription>Only modules, demo quality records and tasks are searchable in this build.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="flex flex-col gap-6">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {total} result{total === 1 ? '' : 's'} for &ldquo;{query}&rdquo;
          </p>
          <Section title="Deviations" count={results.deviations.length}>
            {results.deviations.map((d) => (
              <li key={d.id}>
                <Link href={`/quality/deviations/${d.id}`} className={rowLink}>
                  <span className="font-mono text-xs text-muted-foreground">{d.id}</span>
                  <span className="min-w-0 flex-1 truncate font-medium">{d.title}</span>
                  <DeviationStatusBadge status={d.status} />
                </Link>
              </li>
            ))}
          </Section>
          <Section title="CAPAs" count={results.capas.length}>
            {results.capas.map((c) => (
              <li key={c.id}>
                <Link href={`/quality/capa/${c.id}`} className={rowLink}>
                  <span className="font-mono text-xs text-muted-foreground">{c.id}</span>
                  <span className="min-w-0 flex-1 truncate font-medium">{c.title}</span>
                  <CapaStatusBadge status={c.status} />
                </Link>
              </li>
            ))}
          </Section>
          <Section title="Change requests" count={results.changes.length}>
            {results.changes.map((c) => (
              <li key={c.id}>
                <Link href={`/quality/change-control/${c.id}`} className={rowLink}>
                  <span className="font-mono text-xs text-muted-foreground">{c.id}</span>
                  <span className="min-w-0 flex-1 truncate font-medium">{c.title}</span>
                  <ChangeStatusBadge status={c.status} />
                </Link>
              </li>
            ))}
          </Section>
          <Section title="Risk assessments" count={results.risks.length}>
            {results.risks.map((r) => (
              <li key={r.id}>
                <Link href={`/quality/risk-management/${r.id}`} className={rowLink}>
                  <span className="font-mono text-xs text-muted-foreground">{r.id}</span>
                  <span className="min-w-0 flex-1 truncate font-medium">{r.title}</span>
                  <RiskStatusBadge status={r.status} />
                </Link>
              </li>
            ))}
          </Section>
          <Section title="Incidents, complaints and non-conformances" count={results.events.length}>
            {results.events.map((e) => (
              <li key={e.id}>
                <Link href={eventHref(e)} className={rowLink}>
                  <span className="font-mono text-xs text-muted-foreground">{e.id}</span>
                  <span className="min-w-0 flex-1 truncate font-medium">{e.title}</span>
                  <EventStatusBadge status={e.status} />
                </Link>
              </li>
            ))}
          </Section>
          <Section title="Controlled documents" count={results.documents.length}>
            {results.documents.map((d) => (
              <li key={d.id}>
                <Link href={documentHref(d.id)} className={rowLink}>
                  <span className="font-mono text-xs text-muted-foreground">{d.id}</span>
                  <span className="min-w-0 flex-1 truncate font-medium">{d.title}</span>
                  <DocumentStatusBadge status={d.status} />
                </Link>
              </li>
            ))}
          </Section>
          <Section title="Tasks" count={results.tasks.length}>
            {results.tasks.map((t) => (
              <li key={t.id}>
                <Link href={t.href} className={rowLink}>
                  <span className="min-w-0 flex-1 truncate">{t.title}</span>
                  <span className="font-mono text-xs text-muted-foreground">{t.recordId}</span>
                </Link>
              </li>
            ))}
          </Section>
          <Section title="Modules" count={results.modules.length}>
            {results.modules.map((m) => {
              const Icon = m.icon
              return (
                <li key={m.href}>
                  <Link href={m.href} className={rowLink}>
                    <Icon className="size-4 text-muted-foreground" aria-hidden />
                    <span className="min-w-0 flex-1 truncate">{m.label}</span>
                    <ModuleStatusBadge status={m.status} />
                  </Link>
                </li>
              )
            })}
          </Section>
        </div>
      )}
      {query.trim() && (
        <Button variant="link" className="mt-6 px-0" render={<Link href="/" />} nativeButton={false}>
          Back to overview
        </Button>
      )}
    </>
  )
}
