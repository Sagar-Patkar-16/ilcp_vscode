'use client'

import { Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export interface FilterDefinition {
  id: string
  label: string
  value: string
  options: string[]
  onChange: (value: string) => void
}

export const ALL = 'all'

export function FilterBar({
  query,
  onQueryChange,
  searchPlaceholder,
  filters,
  onReset,
  resultLabel,
}: {
  query: string
  onQueryChange: (value: string) => void
  searchPlaceholder: string
  filters: FilterDefinition[]
  onReset: () => void
  resultLabel: string
}) {
  const isFiltered = query.length > 0 || filters.some((f) => f.value !== ALL)
  return (
    <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        <InputGroup className="bg-card sm:w-72">
          <InputGroupAddon>
            <Search aria-hidden />
          </InputGroupAddon>
          <InputGroupInput value={query} onChange={(e) => onQueryChange(e.target.value)} placeholder={searchPlaceholder} aria-label={searchPlaceholder} type="search" />
        </InputGroup>
        {filters.map((filter) => {
          const items = [{ label: `All ${filter.label.toLowerCase()}`, value: ALL }, ...filter.options.map((o) => ({ label: o, value: o }))]
          return (
            <Select key={filter.id} items={items} value={filter.value} onValueChange={(v) => filter.onChange((v as string | null) ?? ALL)}>
              <SelectTrigger className="bg-card sm:w-48" aria-label={`Filter by ${filter.label.toLowerCase()}`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {items.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          )
        })}
        {isFiltered && (
          <Button variant="ghost" onClick={onReset}>
            <X data-icon="inline-start" />
            Reset filters
          </Button>
        )}
      </div>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {resultLabel}
      </p>
    </div>
  )
}
