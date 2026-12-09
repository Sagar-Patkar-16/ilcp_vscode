'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { AlertTriangle, ArrowLeftRight, CheckSquare, ClipboardCheck, FileText, Gauge, Search, Siren } from 'lucide-react'
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from '@/components/ui/command'
import { documentHref } from '@/lib/document-workflow'
import { eventHref } from '@/lib/event-workflow'
import { allModules } from '@/lib/navigation'
import { useWorkspace } from './workspace-store'
import { CapaStatusBadge, ChangeStatusBadge, DeviationStatusBadge, DocumentStatusBadge, EventStatusBadge, ModuleStatusBadge, RiskStatusBadge } from './status-badge'

export function CommandSearch({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const router = useRouter()
  const { deviations, capas, changes, risks, tasks, events, documents } = useWorkspace()
  const [query, setQuery] = useState('')

  const go = (href: string) => {
    onOpenChange(false)
    setQuery('')
    router.push(href)
  }

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title="Search ILCP" description="Search modules, demo records and tasks">
      <Command>
        <CommandInput placeholder="Search modules, record IDs, tasks…" value={query} onValueChange={setQuery} />
        <CommandList>
          <CommandEmpty>No matching modules, records or tasks.</CommandEmpty>
          {query.trim() && (
            <CommandGroup heading="Full search">
              <CommandItem value={`__all ${query}`} onSelect={() => go(`/search?q=${encodeURIComponent(query.trim())}`)}>
                <Search />
                View all results for &ldquo;{query.trim()}&rdquo;
              </CommandItem>
            </CommandGroup>
          )}
          <CommandGroup heading="Modules">
            {allModules.map((m) => {
              const Icon = m.icon
              return (
                <CommandItem key={m.href} value={`${m.label} ${m.description}`} onSelect={() => go(m.href)}>
                  <Icon />
                  <span className="truncate">{m.label}</span>
                  <ModuleStatusBadge status={m.status} className="ml-auto" />
                </CommandItem>
              )
            })}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Deviations (demo records)">
            {deviations.map((d) => (
              <CommandItem key={d.id} value={`${d.id} ${d.title} ${d.area}`} onSelect={() => go(`/quality/deviations/${d.id}`)}>
                <AlertTriangle />
                <span className="font-mono text-xs text-muted-foreground">{d.id}</span>
                <span className="truncate">{d.title}</span>
                <span className="ml-auto">
                  <DeviationStatusBadge status={d.status} />
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="CAPAs (demo records)">
            {capas.map((c) => (
              <CommandItem key={c.id} value={`${c.id} ${c.title} ${c.sourceRef}`} onSelect={() => go(`/quality/capa/${c.id}`)}>
                <ClipboardCheck />
                <span className="font-mono text-xs text-muted-foreground">{c.id}</span>
                <span className="truncate">{c.title}</span>
                <span className="ml-auto">
                  <CapaStatusBadge status={c.status} />
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Change requests (demo records)">
            {changes.map((c) => (
              <CommandItem key={c.id} value={`${c.id} ${c.title} ${c.area}`} onSelect={() => go(`/quality/change-control/${c.id}`)}>
                <ArrowLeftRight />
                <span className="font-mono text-xs text-muted-foreground">{c.id}</span>
                <span className="truncate">{c.title}</span>
                <span className="ml-auto">
                  <ChangeStatusBadge status={c.status} />
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Risk assessments (demo records)">
            {risks.map((r) => (
              <CommandItem key={r.id} value={`${r.id} ${r.title} ${r.area}`} onSelect={() => go(`/quality/risk-management/${r.id}`)}>
                <Gauge />
                <span className="font-mono text-xs text-muted-foreground">{r.id}</span>
                <span className="truncate">{r.title}</span>
                <span className="ml-auto">
                  <RiskStatusBadge status={r.status} />
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Incidents, complaints, non-conformances (demo records)">
            {events.map((e) => (
              <CommandItem key={e.id} value={`${e.id} ${e.title} ${e.kind} ${e.area}`} onSelect={() => go(eventHref(e))}>
                <Siren />
                <span className="font-mono text-xs text-muted-foreground">{e.id}</span>
                <span className="truncate">{e.title}</span>
                <span className="ml-auto">
                  <EventStatusBadge status={e.status} />
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Controlled documents (demo records)">
            {documents.map((d) => (
              <CommandItem key={d.id} value={`${d.id} ${d.title} ${d.type}`} onSelect={() => go(documentHref(d.id))}>
                <FileText />
                <span className="font-mono text-xs text-muted-foreground">{d.id}</span>
                <span className="truncate">{d.title}</span>
                <span className="ml-auto">
                  <DocumentStatusBadge status={d.status} />
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Tasks">
            {tasks
              .filter((t) => !t.completed)
              .map((t) => (
                <CommandItem key={t.id} value={`${t.title} ${t.recordId} task`} onSelect={() => go(t.href)}>
                  <CheckSquare />
                  <span className="truncate">{t.title}</span>
                </CommandItem>
              ))}
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  )
}
