'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { canRecordReview, formatRevision } from '@/lib/document-workflow'
import { formatDate, formatDateTime } from '@/lib/format'
import type { ControlledDocument, ReviewDecision } from '@/lib/types'
import { EsignModal, type EsignRequest } from '../qms/esign-modal'
import { SimpleSelect } from '../simple-select'
import { StatusBadge, type StatusTone } from '../status-badge'
import { useWorkspace } from '../workspace-store'

const DECISIONS: ReviewDecision[] = ['Accepted', 'Accepted with comments', 'Changes requested']
const decisionTone: Record<ReviewDecision, StatusTone> = { Accepted: 'success', 'Accepted with comments': 'info', 'Changes requested': 'warning' }

function ReviewForm({ documentId, reviewer, onDone }: { documentId: string; reviewer: string; onDone: () => void }) {
  const { recordDocumentReview } = useWorkspace()
  const [decision, setDecision] = useState('')
  const [comment, setComment] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [esign, setEsign] = useState<EsignRequest | null>(null)
  const base = `review-${reviewer.replace(/\W/g, '')}`
  const needsComment = decision !== '' && decision !== 'Accepted'

  return (
    <form
      noValidate
      className="mt-3 flex flex-col gap-3 rounded-lg border bg-muted/40 p-3"
      onSubmit={(e) => {
        e.preventDefault()
        if (!decision) return setError('Select a decision.')
        if (needsComment && comment.trim().length < 10) return setError('Explain the decision in at least 10 characters.')
        setError(null)
        setEsign({
          recordId: documentId,
          module: 'Document management',
          activity: `Document review (${decision}) – ${documentId} · ${reviewer}`,
          reasons: [decision === 'Changes requested' ? 'Modification requested' : 'Review completed'],
          confirmLabel: 'Sign review',
          onSigned: (sig) => {
            recordDocumentReview(documentId, reviewer, decision as ReviewDecision, `${comment.trim()}${comment.trim() ? ' ' : ''}(e-signature ${sig.id})`)
            toast.success(`Review recorded for ${reviewer}`, { description: `Signed ${sig.id}` })
            onDone()
          },
        })
      }}
    >
      <EsignModal request={esign} onClose={() => setEsign(null)} />
      <Field>
        <FieldLabel htmlFor={`${base}-decision`}>Decision</FieldLabel>
        <SimpleSelect id={`${base}-decision`} value={decision} onChange={setDecision} options={DECISIONS} placeholder="Select decision" invalid={Boolean(error && !decision)} />
      </Field>
      <Field data-invalid={error && decision ? true : undefined}>
        <FieldLabel htmlFor={`${base}-comment`}>
          Comment {!needsComment && <span className="font-normal text-muted-foreground">(optional)</span>}
        </FieldLabel>
        <Textarea id={`${base}-comment`} rows={2} value={comment} onChange={(e) => setComment(e.target.value)} />
      </Field>
      {error && <FieldError>{error}</FieldError>}
      <div className="flex gap-2">
        <Button type="submit" size="sm">
          Record review
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={onDone}>
          Cancel
        </Button>
      </div>
    </form>
  )
}

export function DocumentReviews({ doc }: { doc: ControlledDocument }) {
  const [active, setActive] = useState<string | null>(null)
  const open = canRecordReview(doc)
  const done = doc.reviews.filter((r) => r.decision).length

  return (
    <Card>
      <CardHeader>
        <CardTitle>Review</CardTitle>
        <CardDescription>
          {doc.status === 'Draft'
            ? 'Reviewers assigned for this revision. Decisions are collected once the draft is submitted.'
            : `${done} of ${doc.reviews.length} reviewers have recorded a decision for ${formatRevision(doc.revision)}.`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col divide-y">
          {doc.reviews.map((r) => (
            <li key={r.reviewer} className="py-3 first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium">{r.reviewer}</span>
                  <span className="text-xs text-muted-foreground">{r.role}</span>
                </div>
                <div className="flex items-center gap-2">
                  {r.decision ? <StatusBadge tone={decisionTone[r.decision]}>{r.decision}</StatusBadge> : <StatusBadge>Pending</StatusBadge>}
                  {open && !r.decision && active !== r.reviewer && (
                    <Button size="sm" variant="outline" onClick={() => setActive(r.reviewer)}>
                      Record decision
                    </Button>
                  )}
                </div>
              </div>
              {r.comment && <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{r.comment}</p>}
              {r.date && <p className="mt-1 text-[11px] text-muted-foreground">{formatDateTime(r.date)}</p>}
              {active === r.reviewer && <ReviewForm documentId={doc.id} reviewer={r.reviewer} onDone={() => setActive(null)} />}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

export function RevisionHistory({ doc }: { doc: ControlledDocument }) {
  const rows = [...doc.history].reverse()
  const drafting = doc.revision !== doc.effectiveRevision && doc.status !== 'Cancelled'
  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Revision</TableHead>
            <TableHead>Change summary</TableHead>
            <TableHead>Approved by</TableHead>
            <TableHead>Effective</TableHead>
            <TableHead>Superseded</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {drafting && (
            <TableRow>
              <TableCell className="font-mono text-xs">{formatRevision(doc.revision)}</TableCell>
              <TableCell className="min-w-56 whitespace-normal">{doc.changeSummary}</TableCell>
              <TableCell colSpan={3} className="text-muted-foreground">
                In progress · {doc.status}
              </TableCell>
            </TableRow>
          )}
          {rows.map((h) => (
            <TableRow key={h.revision}>
              <TableCell className="font-mono text-xs">
                {formatRevision(h.revision)}
                {!h.supersededOn && doc.status !== 'Obsolete' && <StatusBadge tone="success" className="ml-2">In force</StatusBadge>}
              </TableCell>
              <TableCell className="min-w-56 whitespace-normal">{h.changeSummary}</TableCell>
              <TableCell>{h.approvedBy}</TableCell>
              <TableCell className="text-muted-foreground">{formatDate(h.effectiveOn)}</TableCell>
              <TableCell className="text-muted-foreground">{h.supersededOn ? formatDate(h.supersededOn) : '—'}</TableCell>
            </TableRow>
          ))}
          {rows.length === 0 && !drafting && (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
                No released revisions.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
