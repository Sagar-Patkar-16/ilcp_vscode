'use client'

import { Suspense, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { FilePlus2, Info } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { CP_MODULES, currentVersion, isOpen, PROCESS_ORDER, useCp, type CpModule, type CpRequest, type ProcessKey } from '@/lib/controlled-process'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import { fmtDateTime } from '../qms/qms-ui'
import { SimpleSelect } from '../simple-select'
import { StatusBadge } from '../status-badge'
import { CpCreateDialog, type CreateTarget } from './cp-create-dialog'
import { useCpAccess, type CpRecordContext } from './cp-fields'
import { CpRequestSheet, CpStatusBadge } from './cp-request-sheet'

const ALL = 'All processes'

/**
 * The seven controlled processes for a module. Without `record` it is the module-level register
 * (process 1 starts here); with `record` it scopes to one existing record (processes 3, 5 and 7 start here).
 */
export function ControlledProcessHub(props: { module: CpModule; record?: CpRecordContext }) {
  return (
    <Suspense fallback={null}>
      <Hub {...props} />
    </Suspense>
  )
}

function Hub({ module, record }: { module: CpModule; record?: CpRecordContext }) {
  const cfg = CP_MODULES[module]
  const cp = useCp()
  const { canAct } = useCpAccess(module)
  const params = useSearchParams()
  const [openId, setOpenId] = useState<string | null>(() => params.get('cp'))
  const [create, setCreate] = useState<CreateTarget | null>(null)
  const [filter, setFilter] = useState<string>(ALL)

  const scoped = cp.requests.filter((r) => r.module === module && (!record || r.recordId === record.id))
  const rows = filter === ALL ? scoped : scoped.filter((r) => cfg.processShort[r.process] === filter)
  const version = record ? currentVersion(cp, record.id, record.version) : undefined
  const recordCtx = record && version !== undefined ? { ...record, version } : record
  const versions = record ? (cp.versions[record.id] ?? []) : []
  const controlled = record ? cp.controlledStatus[record.id] : undefined
  const openFor = (p: ProcessKey[]) => scoped.some((r) => p.includes(r.process) && isOpen(r))

  const tile = (p: ProcessKey): { hint: string; action?: () => void; actionLabel?: string; blocked?: string } => {
    switch (p) {
      case 'new':
        return record ? { hint: 'Raised from the module register for new records.' } : { hint: `Request approval to create a new ${cfg.noun}.`, action: () => setCreate({ process: 'new' }), actionLabel: 'Raise request' }
      case 'prep':
        return { hint: 'Starts from an approved new request.' }
      case 'revReq':
        if (!record) return { hint: `Open an existing ${cfg.noun} to request a revision.` }
        return openFor(['revReq', 'revPrep'])
          ? { hint: 'A revision is already in progress for this record.', blocked: 'In progress' }
          : { hint: `Prefills the current ${cfg.noun} details.`, action: () => setCreate({ process: 'revReq' }), actionLabel: 'Raise revision request' }
      case 'revPrep':
        return { hint: 'Starts from an approved revision request.' }
      case 'print':
        return record ? { hint: 'Request controlled printed copies.', action: () => setCreate({ process: 'print' }), actionLabel: 'Raise print request' } : { hint: `Open an existing ${cfg.noun} to request a print.` }
      case 'reprint':
        return { hint: 'Starts from an issued print request.' }
      case 'status':
        if (!record) return { hint: `Open an existing ${cfg.noun} to change its status.` }
        return openFor(['status']) ? { hint: 'A status change is already pending for this record.', blocked: 'Pending' } : { hint: `Current status: ${controlled?.status ?? record.status}.`, action: () => setCreate({ process: 'status' }), actionLabel: 'Request status change' }
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Controlled workflow processes</CardTitle>
        <CardDescription>
          {record
            ? `Revision, print, re-print and status change requests for ${record.id}. Each request goes through review, approval and e-signature before it takes effect.`
            : `Requests to create new ${cfg.noun} records, routed through review, approval, training and ${cfg.publishVerb.toLowerCase()} with e-signatures at each step.`}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        {controlled && (
          <Alert>
            <Info />
            <AlertTitle>
              Controlled status: {controlled.status} from {formatDate(controlled.effectiveDate)}
            </AlertTitle>
            <AlertDescription>
              Approved by {controlled.approvedBy} under {controlled.requestId} (previously {controlled.previous}).
            </AlertDescription>
          </Alert>
        )}

        <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {PROCESS_ORDER.map((p, i) => {
            const t = tile(p)
            const count = scoped.filter((r) => r.process === p)
            const open = count.filter(isOpen).length
            return (
              <li key={p} className={cn('flex flex-col gap-2 rounded-lg border p-3', filter === cfg.processShort[p] && 'border-primary')}>
                <div className="flex items-start gap-2">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold tabular-nums" aria-hidden>
                    {i + 1}
                  </span>
                  <button type="button" className="text-left text-sm leading-snug font-medium hover:underline" onClick={() => setFilter(filter === cfg.processShort[p] ? ALL : cfg.processShort[p])}>
                    {cfg.processShort[p]}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground">{t.hint}</p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {open} open · {count.length} total
                  </span>
                  {t.blocked && <StatusBadge tone="warning">{t.blocked}</StatusBadge>}
                  {t.action && canAct && (
                    <Button size="sm" variant="outline" onClick={t.action}>
                      <FilePlus2 data-icon="inline-start" />
                      {t.actionLabel}
                    </Button>
                  )}
                </div>
              </li>
            )
          })}
        </ol>

        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">Requests</h3>
            <div className="w-56">
              <SimpleSelect id={`cp-filter-${module}`} value={filter} onChange={setFilter} placeholder="Filter by process" options={[ALL, ...PROCESS_ORDER.map((p) => cfg.processShort[p])]} />
            </div>
          </div>
          {rows.length ? (
            <div className="overflow-x-auto rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Request</TableHead>
                    <TableHead>Process</TableHead>
                    <TableHead className="hidden md:table-cell">Record</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="hidden md:table-cell">Assigned to</TableHead>
                    <TableHead className="hidden md:table-cell">Target</TableHead>
                    <TableHead>
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((r) => (
                    <RequestRow key={r.id} r={r} label={cfg.processShort[r.process]} onOpen={() => setOpenId(r.id)} />
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <Empty className="rounded-lg border py-8">
              <EmptyHeader>
                <EmptyTitle>No requests</EmptyTitle>
                <EmptyDescription>{filter === ALL ? 'No controlled process requests have been raised yet.' : `No ${filter.toLowerCase()} requests.`}</EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
        </div>

        {record && (
          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold">Version history</h3>
            <ol className="flex flex-col gap-2 border-l pl-4 text-sm">
              {[...versions].reverse().map((v, i) => (
                <li key={v.requestId}>
                  <span className="font-medium">Version {v.version}</span>
                  {i === 0 && (
                    <StatusBadge tone="success" className="ml-2">
                      Active
                    </StatusBadge>
                  )}
                  <span className="block text-xs text-muted-foreground">
                    {v.publishedBy} · {fmtDateTime(v.publishedAt)} · {v.requestId}
                  </span>
                  <span className="block text-xs text-muted-foreground">{v.summary}</span>
                </li>
              ))}
              <li>
                <span className="font-medium">Version {record.version}</span>
                {versions.length === 0 ? (
                  <StatusBadge tone="success" className="ml-2">
                    Active
                  </StatusBadge>
                ) : (
                  <StatusBadge tone="neutral" className="ml-2">
                    Superseded
                  </StatusBadge>
                )}
                <span className="block text-xs text-muted-foreground">Baseline version from the {cfg.noun} record.</span>
              </li>
            </ol>
          </div>
        )}
      </CardContent>

      <CpCreateDialog module={module} target={create} record={recordCtx} onClose={() => setCreate(null)} onCreated={(id) => {
        setCreate(null)
        setOpenId(id)
      }} />
      <CpRequestSheet
        requestId={openId}
        onClose={() => setOpenId(null)}
        onOpen={setOpenId}
        onReprint={(parent) => {
          setOpenId(null)
          setCreate({ process: 'reprint', parent })
        }}
      />
    </Card>
  )
}

function RequestRow({ r, label, onOpen }: { r: CpRequest; label: string; onOpen: () => void }) {
  return (
    <TableRow>
      <TableCell className="max-w-72">
        <span className="block font-mono text-xs text-muted-foreground">{r.id}</span>
        <span className="block truncate text-sm font-medium">{r.title}</span>
      </TableCell>
      <TableCell className="text-sm whitespace-nowrap">{label}</TableCell>
      <TableCell className="hidden font-mono text-xs md:table-cell">{r.recordId ?? '—'}</TableCell>
      <TableCell>
        <CpStatusBadge request={r} />
      </TableCell>
      <TableCell className="hidden text-sm md:table-cell">{r.assignee}</TableCell>
      <TableCell className="hidden text-sm whitespace-nowrap tabular-nums md:table-cell">{formatDate(r.dueOn)}</TableCell>
      <TableCell className="text-right">
        <Button size="sm" variant="ghost" onClick={onOpen}>
          Open<span className="sr-only"> {r.id}</span>
        </Button>
      </TableCell>
    </TableRow>
  )
}
