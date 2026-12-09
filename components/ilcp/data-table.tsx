'use client'

import { useMemo, useState, type ReactNode } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'

export interface DataTableColumn<T> {
  id: string
  header: string
  cell: (row: T) => ReactNode
  sortValue?: (row: T) => string | number
  className?: string
}

type SortState = { id: string; direction: 'asc' | 'desc' } | null

export function useSortedRows<T>(rows: T[], columns: DataTableColumn<T>[], initial: SortState = null) {
  const [sort, setSort] = useState<SortState>(initial)
  const sorted = useMemo(() => {
    const column = sort && columns.find((c) => c.id === sort.id)
    if (!sort || !column?.sortValue) return rows
    const getValue = column.sortValue
    return [...rows].sort((a, b) => {
      const av = getValue(a)
      const bv = getValue(b)
      const result = av < bv ? -1 : av > bv ? 1 : 0
      return sort.direction === 'asc' ? result : -result
    })
  }, [rows, columns, sort])
  const toggle = (id: string) =>
    setSort((current) => (current?.id === id ? (current.direction === 'asc' ? { id, direction: 'desc' } : null) : { id, direction: 'asc' }))
  return { sorted, sort, toggle }
}

export function DataTable<T>({
  caption,
  columns,
  rows,
  getRowId,
  sort,
  onSortChange,
  empty,
}: {
  caption: string
  columns: DataTableColumn<T>[]
  rows: T[]
  getRowId: (row: T) => string
  sort?: SortState
  onSortChange?: (id: string) => void
  empty?: ReactNode
}) {
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <Table>
        <TableCaption className="sr-only">{caption}</TableCaption>
        <TableHeader className="bg-muted/60">
          <TableRow>
            {columns.map((column) => {
              const active = sort?.id === column.id
              const ariaSort = active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'
              return (
                <TableHead key={column.id} aria-sort={column.sortValue ? ariaSort : undefined} className={cn('h-10 text-xs font-semibold text-muted-foreground', column.className)}>
                  {column.sortValue && onSortChange ? (
                    <button
                      type="button"
                      onClick={() => onSortChange(column.id)}
                      className="inline-flex items-center gap-1 rounded-sm hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      {column.header}
                      {active ? sort.direction === 'asc' ? <ArrowUp className="size-3" aria-hidden /> : <ArrowDown className="size-3" aria-hidden /> : <ArrowUpDown className="size-3 opacity-50" aria-hidden />}
                      <span className="sr-only">, sort</span>
                    </button>
                  ) : (
                    column.header
                  )}
                </TableHead>
              )
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length} className="p-0">
                {empty}
              </TableCell>
            </TableRow>
          ) : (
            rows.map((row) => (
              <TableRow key={getRowId(row)}>
                {columns.map((column) => (
                  <TableCell key={column.id} className={cn('py-3', column.className)}>
                    {column.cell(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
