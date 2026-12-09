import type { ReactNode } from 'react'
import { FieldGroup } from '@/components/ui/field'

export function FormSection({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  const id = `section-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
  return (
    <section aria-labelledby={id} className="grid gap-6 border-b py-8 first:pt-0 last:border-b-0 md:grid-cols-[minmax(0,16rem)_1fr]">
      <div className="flex flex-col gap-1">
        <h2 id={id} className="text-sm font-semibold text-foreground">
          {title}
        </h2>
        {description && <p className="text-xs leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      <FieldGroup>{children}</FieldGroup>
    </section>
  )
}
