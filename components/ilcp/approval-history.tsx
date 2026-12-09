import { BadgeCheck } from 'lucide-react'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { formatDateTime } from '@/lib/format'
import type { ApprovalRecord } from '@/lib/types'
import { StatusBadge } from './status-badge'

export function ApprovalHistory({ approvals }: { approvals: ApprovalRecord[] }) {
  if (approvals.length === 0) {
    return (
      <Empty className="border border-dashed py-8">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <BadgeCheck />
          </EmptyMedia>
          <EmptyTitle>No approval decisions yet</EmptyTitle>
          <EmptyDescription>QA decisions are recorded here when the record reaches QA review.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }
  return (
    <ul className="flex flex-col gap-3">
      {[...approvals].reverse().map((a) => (
        <li key={a.id} className="flex flex-col gap-2 rounded-lg border p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-col">
              <span className="text-sm font-medium">{a.approver}</span>
              <span className="text-xs text-muted-foreground">
                {a.role} · {formatDateTime(a.date)}
              </span>
            </div>
            <StatusBadge tone={a.decision === 'Approved' ? 'success' : 'danger'}>{a.decision}</StatusBadge>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">{a.comment}</p>
          <p className="text-[11px] text-muted-foreground">Electronic signature: not captured (E-signatures module planned)</p>
        </li>
      ))}
    </ul>
  )
}
