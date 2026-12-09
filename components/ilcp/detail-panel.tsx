import type { ReactNode } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export interface DetailItem {
  label: string
  value: ReactNode
}

export function DetailPanel({ title, description, items }: { title: string; description?: string; items: DetailItem[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <dl className="flex flex-col divide-y">
          {items.map((item) => (
            <div key={item.label} className="flex items-start justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
              <dt className="text-xs text-muted-foreground">{item.label}</dt>
              <dd className="text-right text-sm font-medium text-foreground">{item.value ?? <span className="text-muted-foreground">—</span>}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  )
}
