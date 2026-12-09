import { formatDateTime } from '@/lib/format'
import type { AuditEntry } from '@/lib/types'

export function AuditHistory({ entries }: { entries: AuditEntry[] }) {
  return (
    <ol aria-label="Audit trail, newest first" className="flex flex-col">
      {entries.map((entry, index) => (
        <li key={entry.id} className="relative flex gap-3 pb-5 last:pb-0">
          {index < entries.length - 1 && <span aria-hidden className="absolute left-[5px] top-4 h-full w-px bg-border" />}
          <span aria-hidden className="relative mt-1.5 size-2.5 shrink-0 rounded-full border-2 border-ring bg-card" />
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="text-sm">
              <span className="font-medium">{entry.action}</span>
              <span className="text-muted-foreground"> by {entry.user}</span>
            </p>
            <time dateTime={entry.timestamp} className="text-xs text-muted-foreground">
              {formatDateTime(entry.timestamp)}
            </time>
            {entry.detail && <p className="mt-1 rounded-md bg-muted px-3 py-2 text-sm leading-relaxed text-muted-foreground">{entry.detail}</p>}
          </div>
        </li>
      ))}
    </ol>
  )
}
