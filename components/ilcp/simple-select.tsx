'use client'

import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export function SimpleSelect({
  id,
  value,
  onChange,
  options,
  placeholder,
  invalid,
  disabled,
}: {
  id: string
  value: string
  onChange: (value: string) => void
  options: readonly string[]
  placeholder: string
  invalid?: boolean
  disabled?: boolean
}) {
  const items = options.map((o) => ({ label: o, value: o }))
  return (
    <Select items={items} value={value || null} onValueChange={(v) => onChange((v as string | null) ?? '')} disabled={disabled}>
      <SelectTrigger id={id} className="w-full" aria-invalid={invalid || undefined}>
        <SelectValue placeholder={placeholder} />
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
}
