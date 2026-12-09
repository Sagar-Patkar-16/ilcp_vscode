'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader, type Crumb } from '@/components/ilcp/page-header'
import { DataTable, useSortedRows, type DataTableColumn } from '@/components/ilcp/data-table'
import { ALL, FilterBar } from '@/components/ilcp/filter-bar'

export type RegisterView<T> = { label: string; match: (row: T) => boolean }
export type RegisterFilter<T> = { id: string; label: string; options: readonly string[]; get: (row: T) => string }

export function OpsRegister<T>({
  breadcrumbs,
  eyebrow,
  title,
  description,
  subnav,
  newHref,
  newLabel,
  rows: all,
  columns,
  getRowId,
  searchText,
  searchPlaceholder,
  filters,
  views = {},
  initialView,
  defaultSort,
  noun,
}: {
  breadcrumbs: Crumb[]
  eyebrow: string
  title: string
  description: string
  subnav: React.ReactNode
  newHref: string
  newLabel: string
  rows: T[]
  columns: DataTableColumn<T>[]
  getRowId: (row: T) => string
  searchText: (row: T) => string[]
  searchPlaceholder: string
  filters: RegisterFilter<T>[]
  views?: Record<string, RegisterView<T>>
  initialView?: string
  defaultSort?: { id: string; direction: 'asc' | 'desc' }
  noun: string
}) {
  const [query, setQuery] = useState('')
  const [view, setView] = useState(initialView && views[initialView] ? views[initialView].label : ALL)
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(filters.map((f) => [f.id, ALL])))

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const viewDef = Object.values(views).find((v) => v.label === view)
    return all.filter(
      (r) =>
        (!q || searchText(r).some((s) => s.toLowerCase().includes(q))) &&
        filters.every((f) => values[f.id] === ALL || f.get(r) === values[f.id]) &&
        (!viewDef || viewDef.match(r)),
    )
  }, [all, query, values, view, views, filters, searchText])
  const { sorted, sort, toggle } = useSortedRows(filtered, columns, defaultSort ?? null)
  const viewOptions = Object.values(views).map((v) => v.label)

  return (
    <>
      <PageHeader
        breadcrumbs={breadcrumbs}
        eyebrow={eyebrow}
        title={title}
        description={description}
        actions={
          <Button render={<Link href={newHref} />} nativeButton={false}>
            <Plus data-icon="inline-start" />
            {newLabel}
          </Button>
        }
      />
      {subnav}
      <div className="flex flex-col gap-4">
        <FilterBar
          query={query}
          onQueryChange={setQuery}
          searchPlaceholder={searchPlaceholder}
          filters={[
            ...(viewOptions.length ? [{ id: 'view', label: 'Views', value: view, options: viewOptions, onChange: setView }] : []),
            ...filters.map((f) => ({ id: f.id, label: f.label, value: values[f.id], options: [...f.options], onChange: (v: string) => setValues((s) => ({ ...s, [f.id]: v })) })),
          ]}
          onReset={() => {
            setQuery('')
            setView(ALL)
            setValues(Object.fromEntries(filters.map((f) => [f.id, ALL])))
          }}
          resultLabel={`${sorted.length} of ${all.length} ${noun}`}
        />
        <DataTable caption={title} columns={columns} rows={sorted} getRowId={getRowId} sort={sort} onSortChange={toggle} empty={`No ${noun} match these filters.`} />
      </div>
    </>
  )
}
