'use client'

import { useId, useRef, type ReactNode } from 'react'
import { Paperclip, ShieldCheck, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { auditFor, signatureById, useQmsFlow, type AssignmentEvent } from '@/lib/qms-flow'
import type { AuditEntry } from '@/lib/types'

export const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

/** Records file names only. Files are not uploaded in this prototype. */
export function AttachmentPicker({ value, onChange, disabled, label = 'Attach files' }: { value: string[]; onChange: (next: string[]) => void; disabled?: boolean; label?: string }) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  return (
    <div className="flex flex-col gap-2">
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {value.map((name) => (
            <li key={name} className="flex items-center gap-1.5 rounded-md border bg-muted/40 py-1 pr-1 pl-2 text-xs">
              <Paperclip className="size-3 text-muted-foreground" aria-hidden />
              <span className="max-w-48 truncate">{name}</span>
              {!disabled && (
                <button type="button" className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground" onClick={() => onChange(value.filter((n) => n !== name))} aria-label={`Remove ${name}`}>
                  <X className="size-3" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {!disabled && (
        <div>
          <input
            ref={input}
            id={id}
            type="file"
            multiple
            className="sr-only"
            onChange={(e) => {
              const names = Array.from(e.target.files ?? []).map((f) => f.name)
              onChange([...value, ...names.filter((n) => !value.includes(n))])
              e.target.value = ''
            }}
          />
          <Button type="button" variant="outline" size="sm" onClick={() => input.current?.click()}>
            <Paperclip data-icon="inline-start" />
            {label}
          </Button>
        </div>
      )}
      {disabled && value.length === 0 && <p className="text-xs text-muted-foreground">No attachments.</p>}
    </div>
  )
}

export function Section({ step, title, description, status, children, action }: { step?: number; title: string; description?: string; status?: ReactNode; children: ReactNode; action?: ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            {step !== undefined && (
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground" aria-hidden>
                {step}
              </span>
            )}
            <div className="flex min-w-0 flex-col gap-1">
              <CardTitle className="flex flex-wrap items-center gap-2">
                {title}
                {status}
              </CardTitle>
              {description && <CardDescription>{description}</CardDescription>}
            </div>
          </div>
          {action}
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">{children}</CardContent>
    </Card>
  )
}

export function ReadValue({ label, value }: { label: string; value?: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <div className="text-sm whitespace-pre-wrap">{value || <span className="text-muted-foreground">Not entered</span>}</div>
    </div>
  )
}

/** Merges the record's own audit trail with workflow events and their e-signature references. */
export function CombinedAuditTrail({ recordId, base }: { recordId: string; base: AuditEntry[] }) {
  const flow = useQmsFlow()
  const rows = [
    ...auditFor(flow, recordId).map((a) => ({ id: a.id, at: a.at, user: a.user, role: a.role as string, action: a.action, detail: a.detail, from: a.fromStatus, to: a.toStatus, sig: signatureById(flow, a.signatureId) })),
    ...base.map((a) => ({ id: a.id, at: a.timestamp, user: a.user, role: '', action: a.action, detail: a.detail, from: undefined, to: a.toStatus, sig: undefined })),
  ].sort((a, b) => b.at.localeCompare(a.at))

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date and time</TableHead>
            <TableHead>User</TableHead>
            <TableHead>Activity</TableHead>
            <TableHead>Status change</TableHead>
            <TableHead>E-signature</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r) => (
            <TableRow key={r.id}>
              <TableCell className="whitespace-nowrap text-xs tabular-nums">{fmtDateTime(r.at)}</TableCell>
              <TableCell className="text-xs">
                <span className="font-medium">{r.user}</span>
                {r.role && <span className="block text-muted-foreground">{r.role}</span>}
              </TableCell>
              <TableCell className="max-w-80 text-xs whitespace-normal">
                <span className="font-medium">{r.action}</span>
                {r.detail && <span className="block text-muted-foreground">{r.detail}</span>}
              </TableCell>
              <TableCell className="text-xs whitespace-nowrap">{r.from || r.to ? `${r.from ?? '—'} → ${r.to ?? '—'}` : '—'}</TableCell>
              <TableCell className="text-xs">
                {r.sig ? (
                  <span className="flex items-start gap-1.5">
                    <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden />
                    <span>
                      <span className="font-mono">{r.sig.id.slice(0, 14)}</span>
                      <span className="block text-muted-foreground">{r.sig.reason}</span>
                    </span>
                  </span>
                ) : (
                  '—'
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export function AssignmentHistory({ history }: { history: AssignmentEvent[] }) {
  if (!history.length) return null
  return (
    <ol className="flex flex-col gap-2 border-l pl-4">
      {[...history].reverse().map((h) => (
        <li key={h.id} className="text-xs">
          <span className="font-medium">{h.action}</span>
          {h.action === 'Transferred' ? ` from ${h.from} to ${h.to}` : h.action === 'Assigned' ? ` to ${h.to}` : ` by ${h.to}`}
          <span className="text-muted-foreground">
            {' '}
            · {h.by} · {fmtDateTime(h.at)}
          </span>
          {h.reason && <span className="block text-muted-foreground">Reason: {h.reason}</span>}
        </li>
      ))}
    </ol>
  )
}
