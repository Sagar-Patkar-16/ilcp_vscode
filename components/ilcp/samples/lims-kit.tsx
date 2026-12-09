'use client'

import { useId, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { ChevronsUpDown, Download, Eye, FileText, Paperclip, Plus, Search, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { DataTable, type DataTableColumn } from '@/components/ilcp/data-table'
import { SimpleSelect } from '@/components/ilcp/simple-select'
import { StatusBadge, type StatusTone } from '@/components/ilcp/status-badge'
import { SampleSubnav, SectionCard, staticNotice } from '@/components/ilcp/samples/sample-shared'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Attachment } from '@/lib/lims-data'

const TONES: Record<string, StatusTone> = {
  Active: 'success',
  Inactive: 'neutral',
  Draft: 'neutral',
  Submitted: 'success',
  Attached: 'success',
  'Not attached': 'neutral',
  Approved: 'info',
  'In execution': 'warning',
  Completed: 'success',
  Assigned: 'info',
  'In Progress': 'warning',
  'Pending Review': 'warning',
  'Under review': 'warning',
  Effective: 'success',
  Superseded: 'neutral',
  Sent: 'info',
  Accepted: 'success',
  Expired: 'danger',
  Rejected: 'danger',
  Received: 'info',
  Acknowledged: 'info',
  Invoiced: 'warning',
  Closed: 'neutral',
  Delivered: 'success',
  Opened: 'success',
  Failed: 'danger',
  Queued: 'neutral',
  Verified: 'success',
  'Pending verification': 'warning',
  Bounced: 'danger',
  'Opted out': 'neutral',
}

export function Pill({ value }: { value: string }) {
  return <StatusBadge tone={TONES[value] ?? 'neutral'}>{value}</StatusBadge>
}

export function Chips({ items, mono }: { items: string[]; mono?: boolean }) {
  if (!items.length) return <span className="text-muted-foreground">—</span>
  return (
    <ul className="flex flex-wrap gap-1">
      {items.map((t) => (
        <li key={t} className={cn('rounded-md border bg-muted/50 px-1.5 py-px text-xs', mono && 'font-mono')}>
          {t}
        </li>
      ))}
    </ul>
  )
}

export function Mono({ children }: { children: React.ReactNode }) {
  return <span className="font-mono text-xs">{children}</span>
}

export function LimsHeader({ title, description, crumb }: { title: string; description: string; crumb: string }) {
  return (
    <>
      <PageHeader breadcrumbs={[{ label: 'Sample management', href: '/samples' }, { label: crumb }]} eyebrow="Sample management · LIMS" title={title} description={description} />
      <SampleSubnav />
      <DemoNotice>Static preview with mock master and commercial records. Create, edit and upload actions show a confirmation only; nothing is saved.</DemoNotice>
    </>
  )
}

export type SectionTab = { value: string; label: React.ReactNode; count?: number; content: React.ReactNode }

export function SectionTabs({ tabs, initial }: { tabs: SectionTab[]; initial?: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const [tab, setTab] = useState(tabs.some((t) => t.value === initial) ? initial! : tabs[0].value)
  return (
    <Tabs
      value={tab}
      onValueChange={(v) => {
        setTab(v as string)
        router.replace(`${pathname}?tab=${v}`, { scroll: false })
      }}
      className="min-w-0"
    >
      <TabsList className="max-w-full overflow-x-auto">
        {tabs.map((t) => (
          <TabsTrigger key={t.value} value={t.value}>
            {t.label}
            {t.count !== undefined && <span className="ml-1 text-xs text-muted-foreground tabular-nums">{t.count}</span>}
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map((t) => (
        <TabsContent key={t.value} value={t.value} className="mt-4 flex flex-col gap-6">
          {t.content}
        </TabsContent>
      ))}
    </Tabs>
  )
}

export function SearchSelect({ id, value, onChange, options, placeholder, invalid }: { id: string; value: string; onChange: (v: string) => void; options: { value: string; label: string; hint?: string }[]; placeholder: string; invalid?: boolean }) {
  const [open, setOpen] = useState(false)
  const selected = options.find((o) => o.value === value)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button id={id} type="button" variant="outline" role="combobox" aria-expanded={open} aria-invalid={invalid || undefined} className="w-full justify-between font-normal" />
        }
      >
        <span className={cn('truncate', !selected && 'text-muted-foreground')}>{selected?.label ?? placeholder}</span>
        <ChevronsUpDown className="size-4 shrink-0 opacity-50" aria-hidden />
      </PopoverTrigger>
      <PopoverContent className="w-(--anchor-width) min-w-64 p-0" align="start">
        <Command>
          <CommandInput placeholder="Search…" />
          <CommandList>
            <CommandEmpty>No matching records.</CommandEmpty>
            <CommandGroup>
              {options.map((o) => (
                <CommandItem
                  key={o.value}
                  value={`${o.label} ${o.hint ?? ''}`}
                  data-checked={o.value === value || undefined}
                  onSelect={() => {
                    onChange(o.value)
                    setOpen(false)
                  }}
                >
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate">{o.label}</span>
                    {o.hint && <span className="truncate text-xs text-muted-foreground">{o.hint}</span>}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

export type FormFieldDef = {
  key: string
  label: string
  type?: 'text' | 'number' | 'date' | 'email' | 'textarea' | 'select' | 'search'
  options?: readonly string[] | { value: string; label: string; hint?: string }[]
  required?: boolean
  wide?: boolean
  placeholder?: string
}

export function RecordFormDialog({ open, onOpenChange, title, description, fields, initial, submitLabel = 'Save' }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; description?: string; fields: FormFieldDef[]; initial?: Record<string, string>; submitLabel?: string }) {
  const uid = useId()
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(fields.map((f) => [f.key, initial?.[f.key] ?? ''])))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const set = (key: string, v: string) => {
    setValues((s) => ({ ...s, [key]: v }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: '' }))
  }
  const submit = () => {
    const next: Record<string, string> = {}
    for (const f of fields) if (f.required && !values[f.key]?.trim()) next[f.key] = `${f.label} is required`
    setErrors(next)
    if (Object.values(next).some(Boolean)) return
    toast.success(staticNotice(`${title.replace(/^(New|Edit) /, '')} saved`))
    onOpenChange(false)
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <form
          noValidate
          id={`${uid}-form`}
          onSubmit={(e) => {
            e.preventDefault()
            submit()
          }}
        >
          <FieldGroup className="grid gap-4 sm:grid-cols-2">
            {fields.map((f) => {
              const id = `${uid}-${f.key}`
              const err = errors[f.key]
              const opts = (f.options ?? []) as readonly (string | { value: string; label: string; hint?: string })[]
              return (
                <Field key={f.key} data-invalid={Boolean(err) || undefined} className={cn((f.wide || f.type === 'textarea') && 'sm:col-span-2')}>
                  <FieldLabel htmlFor={id}>
                    {f.label}
                    {f.required && (
                      <span aria-hidden className="text-destructive">
                        *
                      </span>
                    )}
                  </FieldLabel>
                  {f.type === 'textarea' ? (
                    <Textarea id={id} rows={3} value={values[f.key]} onChange={(e) => set(f.key, e.target.value)} />
                  ) : f.type === 'select' ? (
                    <SimpleSelect id={id} value={values[f.key]} onChange={(v) => set(f.key, v)} options={opts.map((o) => (typeof o === 'string' ? o : o.value))} placeholder={f.placeholder ?? 'Select'} invalid={Boolean(err)} />
                  ) : f.type === 'search' ? (
                    <SearchSelect id={id} value={values[f.key]} onChange={(v) => set(f.key, v)} options={opts.map((o) => (typeof o === 'string' ? { value: o, label: o } : o))} placeholder={f.placeholder ?? 'Search and select'} invalid={Boolean(err)} />
                  ) : (
                    <Input id={id} type={f.type ?? 'text'} value={values[f.key]} placeholder={f.placeholder} onChange={(e) => set(f.key, e.target.value)} aria-invalid={Boolean(err) || undefined} />
                  )}
                  {err && <FieldError>{err}</FieldError>}
                </Field>
              )
            })}
          </FieldGroup>
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form={`${uid}-form`}>
            {submitLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function MasterTable<T>({ title, description, caption, rows, columns, getRowId, searchText, addLabel, fields, toRecord }: { title: string; description?: string; caption: string; rows: T[]; columns: DataTableColumn<T>[]; getRowId: (row: T) => string; searchText: (row: T) => string; addLabel?: string; fields?: FormFieldDef[]; toRecord?: (row: T) => Record<string, string> }) {
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<{ row?: T } | null>(null)
  const q = query.trim().toLowerCase()
  const visible = q ? rows.filter((r) => searchText(r).toLowerCase().includes(q)) : rows
  const cols: DataTableColumn<T>[] =
    fields && toRecord
      ? [
          ...columns,
          {
            id: 'actions',
            header: 'Actions',
            className: 'w-px text-right',
            cell: (row) => (
              <Button variant="ghost" size="sm" onClick={() => setEditing({ row })}>
                Edit
              </Button>
            ),
          },
        ]
      : columns
  return (
    <SectionCard
      title={title}
      description={description}
      action={
        addLabel && fields ? (
          <Button size="sm" onClick={() => setEditing({})}>
            <Plus data-icon="inline-start" />
            {addLabel}
          </Button>
        ) : undefined
      }
    >
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" aria-label={`Search ${caption.toLowerCase()}`} className="pl-8" />
        </div>
        <p className="text-xs text-muted-foreground tabular-nums" aria-live="polite">
          {visible.length} of {rows.length}
        </p>
      </div>
      <div className="overflow-x-auto">
        <DataTable caption={caption} columns={cols} rows={visible} getRowId={getRowId} empty="No records match your search." />
      </div>
      {fields && editing && (
        <RecordFormDialog
          key={editing.row ? getRowId(editing.row) : 'new'}
          open
          onOpenChange={(o) => !o && setEditing(null)}
          title={editing.row ? `Edit ${addLabel?.replace(/^(New|Add) /, '').toLowerCase()}` : addLabel ?? 'New record'}
          fields={fields}
          initial={editing.row && toRecord ? toRecord(editing.row) : undefined}
        />
      )}
    </SectionCard>
  )
}

export function AttachmentPanel({ items, label }: { items: Attachment[]; label: string }) {
  const uid = useId()
  return (
    <div className="flex flex-col gap-3">
      <label htmlFor={uid} className="flex cursor-pointer flex-col items-center gap-1 rounded-lg border border-dashed bg-muted/30 px-4 py-5 text-center text-sm transition-colors hover:bg-muted/60 focus-within:ring-2 focus-within:ring-ring">
        <Upload className="size-4 text-muted-foreground" aria-hidden />
        <span className="font-medium text-foreground">Upload {label} attachment</span>
        <span className="text-xs text-muted-foreground">PDF, XLSX or DOCX up to 10 MB · static preview, files are not stored</span>
        <input
          id={uid}
          type="file"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) toast.success(staticNotice(`${file.name} attached`))
            e.target.value = ''
          }}
        />
      </label>
      {items.length ? (
        <ul className="flex flex-col divide-y rounded-lg border">
          {items.map((a) => (
            <li key={a.name} className="flex flex-wrap items-center gap-3 px-3 py-2.5 text-sm">
              <FileText className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-medium text-foreground">{a.name}</span>
                <span className="text-xs text-muted-foreground">
                  {a.type} · {a.sizeKb} KB · {a.uploadedBy} · {formatDateTime(a.uploadedAt)}
                </span>
              </span>
              <span className="flex gap-1">
                <Button variant="ghost" size="sm" onClick={() => toast.info(staticNotice(`Preview of ${a.name}`))}>
                  <Eye data-icon="inline-start" />
                  Preview
                </Button>
                <Button variant="ghost" size="sm" onClick={() => toast.info(staticNotice(`Download of ${a.name}`))}>
                  <Download data-icon="inline-start" />
                  Download
                </Button>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Paperclip className="size-4" aria-hidden />
          No attachments yet.
        </p>
      )}
    </div>
  )
}

export function Progress({ value }: { value: number }) {
  return (
    <span className="flex items-center gap-2">
      <span className="h-1.5 w-16 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label="Progress">
        <span className={cn('block h-full rounded-full', value === 100 ? 'bg-success' : 'bg-primary')} style={{ width: `${value}%` }} />
      </span>
      <span className="text-xs text-muted-foreground tabular-nums">{value}%</span>
    </span>
  )
}
