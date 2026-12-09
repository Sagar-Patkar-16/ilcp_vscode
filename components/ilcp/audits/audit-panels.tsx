'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Camera, CheckCircle2, Circle, FileText, ImageIcon, Link2, MessageSquare, Paperclip, Plus, Printer, Download, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import { SimpleSelect } from '@/components/ilcp/simple-select'
import { ConfirmDialog } from '@/components/ilcp/confirm-dialog'
import {
  AuditStatusBadge,
  ComplianceBadge,
  Detail,
  FindingStatusBadge,
  LinkedRecordLink,
  SectionCard,
  SeverityBadge,
  TargetDate,
  complianceDot,
  severityBar,
  staticNotice,
} from '@/components/ilcp/audits/audit-shared'
import { FindingDialog, LinkRecordDialog } from '@/components/ilcp/audits/finding-dialogs'
import { cn } from '@/lib/utils'
import { formatDate, formatDateTime, formatFileSize } from '@/lib/format'
import { AUDITORS, AUDIT_STAGES, COMPLIANCE, auditFindings, checklistProgress, severityCounts, type Audit, type ChecklistItem, type Compliance, type Evidence, type Finding } from '@/lib/audit-data'

const evidenceIcon = { Photo: Camera, Document: FileText, Record: FileText, Screenshot: ImageIcon }

function EvidenceList({ items }: { items: Evidence[] }) {
  if (!items.length) return <p className="text-xs text-muted-foreground">No evidence attached.</p>
  return (
    <ul className="flex flex-col gap-1.5">
      {items.map((e) => {
        const Icon = evidenceIcon[e.kind]
        return (
          <li key={e.name} className="flex items-center gap-2 rounded-md border bg-muted/30 px-2.5 py-1.5 text-sm">
            <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            <span className="min-w-0 flex-1 truncate">{e.name}</span>
            <span className="shrink-0 text-xs text-muted-foreground">
              {e.kind} · {formatFileSize(e.sizeKb)}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

function AttachmentDrop() {
  return (
    <button
      type="button"
      onClick={() => toast.info(staticNotice('Upload evidence'))}
      className="flex w-full flex-col items-center gap-1 rounded-lg border border-dashed px-4 py-4 text-center text-xs text-muted-foreground hover:border-primary/40 hover:bg-primary/5"
    >
      <Upload className="size-4" aria-hidden />
      <span className="font-medium text-foreground">Attach evidence</span>
      Photos, documents, records or screenshots (placeholder)
    </button>
  )
}

export function PlanPanel({ audit }: { audit: Audit }) {
  const prepDone = audit.preparation.filter((p) => p.done).length
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="flex min-w-0 flex-col gap-6">
        <SectionCard title="Scope and objectives">
          <p className="text-sm text-pretty">{audit.scope}</p>
          <ol className="flex list-decimal flex-col gap-1 pl-5 text-sm">
            {audit.objectives.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ol>
          {audit.notes && <p className="rounded-md bg-muted/50 px-3 py-2 text-xs text-muted-foreground">{audit.notes}</p>}
        </SectionCard>

        <SectionCard title="Schedule" description={`${formatDate(audit.plannedStart)} – ${formatDate(audit.plannedEnd)}`}>
          {audit.schedule.length ? (
            <ol className="flex flex-col divide-y text-sm">
              {audit.schedule.map((s) => (
                <li key={s.day + s.time} className="grid grid-cols-[6.5rem_3.5rem_1fr] gap-3 py-2 first:pt-0 last:pb-0">
                  <span className="text-muted-foreground">{formatDate(s.day)}</span>
                  <span className="font-mono text-xs leading-5 tabular-nums">{s.time}</span>
                  <span className="flex flex-col">
                    <span className="font-medium">{s.activity}</span>
                    <span className="text-xs text-muted-foreground">{s.area}</span>
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-muted-foreground">Schedule not yet agreed with the auditee.</p>
          )}
        </SectionCard>

        <SectionCard title="Documents to review">
          <ul className="flex flex-col divide-y text-sm">
            {audit.documents.map((d) => (
              <li key={d.ref} className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0">
                <span className="flex min-w-0 flex-col">
                  <span className="font-mono text-xs text-muted-foreground">{d.ref}</span>
                  <span className="truncate">{d.title}</span>
                </span>
                <span className={cn('text-xs font-medium', d.reviewed ? 'text-success' : 'text-muted-foreground')}>{d.reviewed ? 'Reviewed' : 'To review'}</span>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>

      <div className="flex flex-col gap-6">
        <SectionCard title="Team">
          <dl className="flex flex-col gap-3">
            <Detail label="Lead auditor">{audit.leadAuditor}</Detail>
            <Detail label="Audit team">{audit.team.filter((t) => t !== audit.leadAuditor).join(', ') || '—'}</Detail>
            <Detail label="Auditee">{audit.auditee}</Detail>
            {audit.auditeeTeam.length > 0 && <Detail label="Auditee participants">{audit.auditeeTeam.join(', ')}</Detail>}
            <Detail label="Checklist template">{audit.checklistTemplate}</Detail>
          </dl>
        </SectionCard>
        <SectionCard title="Preparation checklist" description={`${prepDone} of ${audit.preparation.length} complete`}>
          <ul className="flex flex-col gap-2 text-sm">
            {audit.preparation.map((p) => (
              <li key={p.item} className="flex items-start gap-2">
                {p.done ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-label="Done" /> : <Circle className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-label="Not done" />}
                <span className={cn(p.done && 'text-muted-foreground')}>{p.item}</span>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>
    </div>
  )
}

export function ChecklistPanel({ audit }: { audit: Audit }) {
  const [selectedId, setSelectedId] = useState(audit.checklist.find((c) => c.compliance === 'Non-compliant')?.id ?? audit.checklist[0]?.id)
  const [answers, setAnswers] = useState<Record<string, Compliance>>(() => Object.fromEntries(audit.checklist.map((c) => [c.id, c.compliance])))
  const [notes, setNotes] = useState<Record<string, string>>(() => Object.fromEntries(audit.checklist.map((c) => [c.id, c.notes ?? ''])))
  const [findingFor, setFindingFor] = useState<ChecklistItem | null>(null)
  const readOnly = audit.status === 'Closed'

  if (!audit.checklist.length) {
    return (
      <SectionCard title="Checklist" description={`Template: ${audit.checklistTemplate}`}>
        <div className="flex flex-col items-center gap-3 py-8 text-center">
          <p className="max-w-sm text-sm text-muted-foreground text-pretty">No checklist has been created for this audit yet. Generate one from the selected template, then edit the questions.</p>
          <Button onClick={() => toast.success(staticNotice(`Checklist generated from "${audit.checklistTemplate}"`))}>
            <Plus data-icon="inline-start" />
            Generate checklist
          </Button>
        </div>
      </SectionCard>
    )
  }

  const item = audit.checklist.find((c) => c.id === selectedId) ?? audit.checklist[0]
  const sections = [...new Set(audit.checklist.map((c) => c.section))]
  const assessed = Object.values(answers).filter((a) => a !== 'Not assessed').length

  return (
    <div className="grid gap-4 lg:grid-cols-[20rem_minmax(0,1fr)]">
      <nav aria-label="Checklist questions" className="flex flex-col gap-3 rounded-xl border bg-card p-3 lg:max-h-[42rem] lg:overflow-y-auto">
        <div className="flex flex-col gap-1.5 px-1">
          <span className="flex justify-between text-xs">
            <span className="text-muted-foreground">Assessed</span>
            <span className="font-medium tabular-nums">
              {assessed} / {audit.checklist.length}
            </span>
          </span>
          <span className="h-1.5 overflow-hidden rounded-full bg-muted">
            <span className="block h-full rounded-full bg-primary" style={{ width: `${(assessed / audit.checklist.length) * 100}%` }} />
          </span>
        </div>
        {sections.map((section) => (
          <div key={section} className="flex flex-col gap-0.5">
            <h3 className="px-1 py-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{section}</h3>
            {audit.checklist
              .filter((c) => c.section === section)
              .map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedId(c.id)}
                  aria-current={c.id === item.id ? 'true' : undefined}
                  className={cn('flex items-start gap-2 rounded-md px-2 py-2 text-left text-sm transition-colors hover:bg-accent', c.id === item.id && 'bg-primary/10 text-foreground ring-1 ring-primary/30')}
                >
                  <span aria-hidden className={cn('mt-1.5 size-2 shrink-0 rounded-full', complianceDot[answers[c.id]])} />
                  <span className="flex min-w-0 flex-col">
                    <span className="line-clamp-2 leading-snug">{c.question}</span>
                    <span className="font-mono text-[11px] text-muted-foreground">{c.reference}</span>
                  </span>
                  <span className="sr-only">{answers[c.id]}</span>
                </button>
              ))}
          </div>
        ))}
      </nav>

      <section aria-label="Selected checklist item" className="flex min-w-0 flex-col gap-4 rounded-xl border bg-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">
              {item.section} · <span className="font-mono">{item.id}</span>
            </span>
            <h2 className="text-base font-semibold text-balance">{item.question}</h2>
          </div>
          <ComplianceBadge compliance={answers[item.id]} />
        </div>
        <dl className="grid gap-4 sm:grid-cols-2">
          <Detail label="Requirement / reference">
            <span className="font-mono text-xs">{item.reference}</span>
          </Detail>
          <Detail label="Evidence expected">{item.evidenceExpected}</Detail>
        </dl>

        <fieldset className="flex flex-col gap-2" disabled={readOnly}>
          <legend className="mb-2 text-sm font-medium">Compliance status</legend>
          <div className="flex flex-wrap gap-1.5">
            {COMPLIANCE.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={answers[item.id] === c}
                onClick={() => setAnswers((a) => ({ ...a, [item.id]: c }))}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-50',
                  answers[item.id] === c ? 'border-primary bg-primary/10 text-foreground' : 'text-muted-foreground hover:bg-accent',
                )}
              >
                <span aria-hidden className={cn('size-2 rounded-full', complianceDot[c])} />
                {c}
              </button>
            ))}
          </div>
        </fieldset>

        <FieldGroup className="grid gap-4 xl:grid-cols-2">
          <Field>
            <FieldLabel htmlFor={`notes-${item.id}`}>Auditor notes</FieldLabel>
            <Textarea id={`notes-${item.id}`} rows={4} value={notes[item.id]} disabled={readOnly} onChange={(e) => setNotes((n) => ({ ...n, [item.id]: e.target.value }))} placeholder="What was observed, sampled and verified" />
          </Field>
          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium">Auditee comment</span>
            <p className="min-h-[5.5rem] rounded-md border bg-muted/30 px-3 py-2 text-sm text-pretty text-muted-foreground">{item.auditeeComment ?? 'No auditee comment.'}</p>
          </div>
        </FieldGroup>

        <div className="flex flex-col gap-2">
          <span className="flex items-center gap-1.5 text-sm font-medium">
            <Paperclip className="size-4 text-muted-foreground" aria-hidden />
            Evidence ({item.evidence.length})
          </span>
          <EvidenceList items={item.evidence} />
          {!readOnly && <AttachmentDrop />}
        </div>

        {!readOnly && (
          <div className="flex flex-wrap justify-end gap-2 border-t pt-4">
            {(answers[item.id] === 'Non-compliant' || answers[item.id] === 'Partially compliant') && (
              <Button variant="outline" onClick={() => setFindingFor({ ...item, compliance: answers[item.id], notes: notes[item.id] })}>
                <Plus data-icon="inline-start" />
                Raise finding
              </Button>
            )}
            <Button onClick={() => toast.success(staticNotice(`${item.id} saved as ${answers[item.id].toLowerCase()}`))}>Save response</Button>
          </div>
        )}
      </section>
      <FindingDialog key={findingFor?.id} open={Boolean(findingFor)} onOpenChange={(o) => !o && setFindingFor(null)} audit={audit} item={findingFor ?? undefined} />
    </div>
  )
}

export function ExecutionPanel({ audit, onRecordFinding }: { audit: Audit; onRecordFinding: () => void }) {
  const [observations, setObservations] = useState(audit.observations)
  const [draft, setDraft] = useState('')
  const sections = [...new Set(audit.checklist.map((c) => c.section))]
  const progress = checklistProgress(audit)
  const comments = audit.checklist.filter((c) => c.auditeeComment)
  const evidence = audit.checklist.flatMap((c) => c.evidence.map((e) => ({ ...e, item: c.id })))
  const list = auditFindings(audit.id)

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="flex min-w-0 flex-col gap-6">
        <SectionCard title="Checklist progress" description={`${progress.assessed} of ${progress.total} questions assessed (${progress.pct}%)`}>
          {sections.length ? (
            <ul className="flex flex-col gap-3">
              {sections.map((s) => {
                const items = audit.checklist.filter((c) => c.section === s)
                return (
                  <li key={s} className="grid grid-cols-[minmax(0,10rem)_1fr_3rem] items-center gap-3 text-sm">
                    <span className="truncate">{s}</span>
                    <span className="flex h-2 gap-0.5 overflow-hidden rounded-full" aria-hidden>
                      {items.map((c) => (
                        <span key={c.id} className={cn('flex-1', complianceDot[c.compliance], c.compliance === 'Not assessed' && 'border-0 bg-muted')} />
                      ))}
                    </span>
                    <span className="text-right text-xs tabular-nums text-muted-foreground">
                      {items.filter((c) => c.compliance !== 'Not assessed').length}/{items.length}
                    </span>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">Create the checklist before starting execution.</p>
          )}
        </SectionCard>

        <SectionCard title="Observations">
          <ol className="flex flex-col gap-3">
            {observations.map((o) => (
              <li key={o.at + o.text} className="flex gap-3 text-sm">
                <MessageSquare className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                <span className="flex flex-col gap-0.5">
                  <span className="text-pretty">{o.text}</span>
                  <span className="text-xs text-muted-foreground">
                    {o.author} · {formatDateTime(o.at)}
                  </span>
                </span>
              </li>
            ))}
            {!observations.length && <li className="text-sm text-muted-foreground">No observations recorded.</li>}
          </ol>
          {audit.status !== 'Closed' && (
            <form
              className="flex flex-col gap-2 border-t pt-4"
              onSubmit={(e) => {
                e.preventDefault()
                if (!draft.trim()) return
                setObservations((o) => [...o, { at: new Date().toISOString(), author: audit.leadAuditor, text: draft.trim() }])
                setDraft('')
                toast.success(staticNotice('Observation added'))
              }}
            >
              <label htmlFor="new-observation" className="text-sm font-medium">
                Add observation
              </label>
              <Textarea id="new-observation" rows={2} value={draft} onChange={(e) => setDraft(e.target.value)} />
              <div className="flex justify-end">
                <Button type="submit" size="sm" variant="outline" disabled={!draft.trim()}>
                  Add observation
                </Button>
              </div>
            </form>
          )}
        </SectionCard>

        <SectionCard title="Auditee comments">
          <ul className="flex flex-col gap-3 text-sm">
            {comments.map((c) => (
              <li key={c.id} className="flex flex-col gap-1 rounded-lg border-l-2 border-info/50 bg-muted/30 py-2 pl-3 pr-2">
                <span className="text-xs text-muted-foreground">
                  <span className="font-mono">{c.id}</span> · {c.reference}
                </span>
                <span className="text-pretty">{c.auditeeComment}</span>
              </li>
            ))}
            {!comments.length && <li className="text-muted-foreground">No auditee comments yet.</li>}
          </ul>
        </SectionCard>
      </div>

      <div className="flex flex-col gap-6">
        <SectionCard
          title="Findings"
          action={
            audit.status !== 'Closed' && (
              <Button size="sm" variant="outline" onClick={onRecordFinding}>
                <Plus data-icon="inline-start" />
                Record
              </Button>
            )
          }
        >
          <ul className="flex flex-col gap-2">
            {list.map((f) => (
              <li key={f.id} className="flex flex-col gap-1 rounded-lg border p-2.5 text-sm">
                <span className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs">{f.id}</span>
                  <SeverityBadge severity={f.severity} />
                </span>
                <span className="font-medium">{f.title}</span>
              </li>
            ))}
            {!list.length && <li className="text-sm text-muted-foreground">No findings recorded.</li>}
          </ul>
        </SectionCard>
        <SectionCard title={`Evidence collected (${evidence.length})`}>
          <EvidenceList items={evidence} />
          {audit.status !== 'Closed' && <AttachmentDrop />}
        </SectionCard>
      </div>
    </div>
  )
}

export function FindingsPanel({ audit, onRecordFinding }: { audit: Audit; onRecordFinding: () => void }) {
  const list = auditFindings(audit.id)
  const [linking, setLinking] = useState<Finding | null>(null)
  const counts = severityCounts(list)
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ul className="flex flex-wrap gap-2" aria-label="Findings by severity">
          {counts.map((c) => (
            <li key={c.severity} className="flex items-center gap-1.5 rounded-lg border bg-card px-2.5 py-1.5 text-sm">
              <SeverityBadge severity={c.severity} />
              <span className="font-semibold tabular-nums">{c.count}</span>
            </li>
          ))}
        </ul>
        {audit.status !== 'Closed' && (
          <Button onClick={onRecordFinding}>
            <Plus data-icon="inline-start" />
            Record finding
          </Button>
        )}
      </div>
      {list.length ? (
        <ul className="flex flex-col gap-3">
          {list.map((f) => (
            <li key={f.id} className={cn('flex flex-col gap-4 rounded-xl border border-l-4 bg-card p-5', f.severity === 'Critical' || f.severity === 'Major' ? 'border-l-destructive' : f.severity === 'Minor' ? 'border-l-warning' : 'border-l-info')}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-muted-foreground">{f.id}</span>
                    <SeverityBadge severity={f.severity} />
                    <FindingStatusBadge status={f.status} />
                  </span>
                  <h3 className="text-sm font-semibold">{f.title}</h3>
                </div>
                {!f.linked && f.status !== 'Closed' && (
                  <Button size="sm" variant="outline" onClick={() => setLinking(f)}>
                    <Link2 data-icon="inline-start" />
                    Link NC / CAPA
                  </Button>
                )}
              </div>
              <p className="text-sm text-pretty">{f.observation}</p>
              <dl className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
                <Detail label="Evidence" className="sm:col-span-2">{f.evidence}</Detail>
                <Detail label="Requirement">
                  <span className="font-mono text-xs">{f.reference}</span>
                </Detail>
                <Detail label="Department / owner">
                  {f.department}
                  <span className="text-xs text-muted-foreground">{f.owner}</span>
                </Detail>
                <Detail label="Target date">
                  <TargetDate finding={f} />
                </Detail>
                <Detail label="Linked CAPA / NC">
                  <LinkedRecordLink linked={f.linked} />
                </Detail>
              </dl>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border bg-card py-10 text-center text-sm text-muted-foreground">No findings recorded for this audit.</p>
      )}
      <LinkRecordDialog key={linking?.id} finding={linking} onOpenChange={(o) => !o && setLinking(null)} />
    </div>
  )
}

export function ReportPanel({ audit }: { audit: Audit }) {
  const list = auditFindings(audit.id)
  const progress = checklistProgress(audit)
  const counts = severityCounts(list)
  const max = Math.max(1, ...counts.map((c) => c.count))
  const evidence = audit.checklist.flatMap((c) => c.evidence)
  const breakdown = COMPLIANCE.map((c) => ({ c, n: audit.checklist.filter((i) => i.compliance === c).length })).filter((x) => x.n)
  const draft = audit.status !== 'Closed' && audit.status !== 'CAPA follow-up'
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">{draft ? 'Draft report — generated from current audit data.' : 'Issued report.'}</p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => toast.info(staticNotice('Print report'))}>
            <Printer data-icon="inline-start" />
            Print
          </Button>
          <Button variant="outline" size="sm" onClick={() => toast.info(staticNotice('Export PDF'))}>
            <Download data-icon="inline-start" />
            Export PDF
          </Button>
        </div>
      </div>
      <article aria-label={`Audit report ${audit.id}`} className="mx-auto flex w-full max-w-4xl flex-col gap-6 rounded-xl border bg-card p-6 shadow-sm md:p-10">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b pb-5">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Audit report · {audit.type}</span>
            <h2 className="text-xl font-semibold text-balance">{audit.title}</h2>
            <span className="font-mono text-xs text-muted-foreground">
              {audit.id} · {audit.standard}
            </span>
          </div>
          <div className="flex flex-col items-end gap-1 text-xs text-muted-foreground">
            {draft ? <span className="rounded border border-dashed px-2 py-0.5 font-semibold uppercase tracking-wide text-warning">Draft</span> : <AuditStatusBadge status={audit.status} />}
            <span>
              {formatDate(audit.plannedStart)} – {formatDate(audit.plannedEnd)}
            </span>
          </div>
        </header>

        <section className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold">1. Summary</h3>
          <p className="text-sm text-pretty">
            {audit.type} audit of {audit.department} at {audit.site} against {audit.standard}. {progress.assessed} of {progress.total} checklist questions were assessed and {list.length} findings were raised (
            {counts
              .filter((c) => c.count)
              .map((c) => `${c.count} ${c.severity.toLowerCase()}`)
              .join(', ') || 'none'}
            ).
          </p>
        </section>

        <section className="grid gap-6 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold">2. Scope</h3>
            <p className="text-sm text-pretty">{audit.scope}</p>
          </div>
          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold">3. Audit team</h3>
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
              <dt className="text-muted-foreground">Lead</dt>
              <dd>{audit.leadAuditor}</dd>
              <dt className="text-muted-foreground">Team</dt>
              <dd>{audit.team.filter((t) => t !== audit.leadAuditor).join(', ') || '—'}</dd>
              <dt className="text-muted-foreground">Auditee</dt>
              <dd>{audit.auditee}</dd>
            </dl>
          </div>
        </section>

        <section className="grid gap-6 sm:grid-cols-2">
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-semibold">4. Checklist completion</h3>
            <span className="text-2xl font-semibold tabular-nums">{progress.pct}%</span>
            <ul className="flex flex-col gap-1 text-sm">
              {breakdown.map((b) => (
                <li key={b.c} className="flex items-center gap-2">
                  <span aria-hidden className={cn('size-2 rounded-full', complianceDot[b.c])} />
                  <span className="flex-1">{b.c}</span>
                  <span className="tabular-nums">{b.n}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-semibold">5. Findings by severity</h3>
            <ul className="flex flex-col gap-2">
              {counts.map((c) => (
                <li key={c.severity} className="grid grid-cols-[6.5rem_1fr_1.5rem] items-center gap-2">
                  <SeverityBadge severity={c.severity} />
                  <span className="h-2 overflow-hidden rounded-full bg-muted">
                    <span className={cn('block h-full rounded-full', severityBar[c.severity])} style={{ width: `${(c.count / max) * 100}%` }} />
                  </span>
                  <span className="text-right text-sm tabular-nums">{c.count}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold">6. Findings</h3>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-medium">ID</th>
                  <th className="px-3 py-2 font-medium">Finding</th>
                  <th className="px-3 py-2 font-medium">Severity</th>
                  <th className="px-3 py-2 font-medium">Reference</th>
                  <th className="px-3 py-2 font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {list.map((f) => (
                  <tr key={f.id}>
                    <td className="px-3 py-2 font-mono text-xs">{f.id}</td>
                    <td className="px-3 py-2">{f.title}</td>
                    <td className="px-3 py-2">
                      <SeverityBadge severity={f.severity} />
                    </td>
                    <td className="px-3 py-2 font-mono text-xs">{f.reference}</td>
                    <td className="px-3 py-2 font-mono text-xs">{f.linked?.id ?? '—'}</td>
                  </tr>
                ))}
                {!list.length && (
                  <tr>
                    <td colSpan={5} className="px-3 py-4 text-center text-muted-foreground">
                      No findings.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold">7. Evidence</h3>
          <p className="text-sm text-muted-foreground">
            {evidence.length} items attached: {evidence.slice(0, 5).map((e) => e.name).join(', ')}
            {evidence.length > 5 ? ` and ${evidence.length - 5} more` : ''}.
          </p>
        </section>

        <section className="grid gap-6 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold">8. Conclusions</h3>
            <p className="text-sm text-pretty">{audit.conclusion ?? <span className="text-muted-foreground">To be written at the closing meeting.</span>}</p>
          </div>
          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold">9. Recommended actions</h3>
            {audit.recommendations.length ? (
              <ul className="flex list-disc flex-col gap-1 pl-5 text-sm">
                {audit.recommendations.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">None recorded.</p>
            )}
          </div>
        </section>

        <footer className="grid gap-4 border-t pt-5 text-xs text-muted-foreground sm:grid-cols-2">
          <span>Prepared by {audit.leadAuditor}</span>
          <span className="sm:text-right">{audit.closure ? `Reviewed by ${audit.closure.reviewer}` : 'Review signature pending'}</span>
        </footer>
      </article>
    </div>
  )
}

export function ClosurePanel({ audit }: { audit: Audit }) {
  const list = auditFindings(audit.id)
  const open = list.filter((f) => f.status !== 'Closed')
  const [reviewer, setReviewer] = useState('')
  const [comments, setComments] = useState('')
  const [summary, setSummary] = useState('')
  const [confirming, setConfirming] = useState(false)
  const progress = checklistProgress(audit)
  const checks = [
    { label: 'All checklist questions assessed', ok: progress.total > 0 && progress.assessed === progress.total },
    { label: 'Critical and major findings linked to NC/CAPA', ok: list.filter((f) => (f.severity === 'Critical' || f.severity === 'Major') && f.status !== 'Closed').every((f) => f.linked) },
    { label: 'Audit report issued', ok: audit.status === 'CAPA follow-up' || audit.status === 'Closed' },
    { label: 'All findings closed', ok: open.length === 0 },
  ]
  const ready = checks.every((c) => c.ok)

  if (audit.closure) {
    return (
      <SectionCard title="Closure record" description={audit.closure.closedAt ? `Closed ${formatDateTime(audit.closure.closedAt)}` : undefined}>
        <dl className="grid gap-4 sm:grid-cols-2">
          <Detail label="Reviewer">{audit.closure.reviewer}</Detail>
          <Detail label="Findings">{`${list.length} total · all closed`}</Detail>
          <Detail label="Closure comments" className="sm:col-span-2">{audit.closure.comments}</Detail>
          <Detail label="Final closure summary" className="sm:col-span-2">{audit.closure.summary}</Detail>
        </dl>
      </SectionCard>
    )
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="flex min-w-0 flex-col gap-6">
        <SectionCard title={`Open findings (${open.length})`} description="Linked CAPA and NC status">
          <ul className="flex flex-col divide-y">
            {open.map((f) => (
              <li key={f.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-sm first:pt-0 last:pb-0">
                <span className="flex min-w-0 flex-col">
                  <span className="font-medium">
                    <span className="font-mono text-xs">{f.id}</span> · {f.title}
                  </span>
                  <span className="text-xs text-muted-foreground">{f.owner}</span>
                </span>
                <span className="flex items-center gap-4">
                  <SeverityBadge severity={f.severity} />
                  <LinkedRecordLink linked={f.linked} />
                  <span className="text-xs">
                    <TargetDate finding={f} />
                  </span>
                </span>
              </li>
            ))}
            {!open.length && <li className="text-sm text-muted-foreground">All findings are closed.</li>}
          </ul>
        </SectionCard>

        <SectionCard title="Closure review">
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault()
              setConfirming(true)
            }}
          >
            <FieldGroup className="grid gap-4">
              <Field>
                <FieldLabel htmlFor="closure-reviewer">Reviewer</FieldLabel>
                <SimpleSelect id="closure-reviewer" value={reviewer} onChange={setReviewer} options={AUDITORS.filter((a) => a !== audit.leadAuditor)} placeholder="Select reviewer" />
              </Field>
              <Field>
                <FieldLabel htmlFor="closure-comments">Closure comments</FieldLabel>
                <Textarea id="closure-comments" rows={3} value={comments} onChange={(e) => setComments(e.target.value)} placeholder="CAPA effectiveness, residual risk, follow-up" />
              </Field>
              <Field>
                <FieldLabel htmlFor="closure-summary">Final closure summary</FieldLabel>
                <Textarea id="closure-summary" rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} />
              </Field>
            </FieldGroup>
            <div className="flex flex-wrap justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => toast.info(staticNotice('Closure review saved as draft'))}>
                Save draft
              </Button>
              <Button type="submit" disabled={!reviewer}>
                {ready ? 'Close audit' : 'Submit for closure review'}
              </Button>
            </div>
          </form>
        </SectionCard>
      </div>

      <SectionCard title="Closure readiness" description={ready ? 'Ready to close' : `${checks.filter((c) => !c.ok).length} items outstanding`}>
        <ul className="flex flex-col gap-2.5 text-sm">
          {checks.map((c) => (
            <li key={c.label} className="flex items-start gap-2">
              {c.ok ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-label="Met" /> : <Circle className="mt-0.5 size-4 shrink-0 text-warning" aria-label="Not met" />}
              <span className={cn(c.ok && 'text-muted-foreground')}>{c.label}</span>
            </li>
          ))}
        </ul>
      </SectionCard>

      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={ready ? `Close ${audit.id}?` : `Submit ${audit.id} for closure review?`}
        description={ready ? 'The audit will be closed and locked. Your electronic signature will be recorded.' : `${open.length} findings remain open. ${reviewer} will review the closure once linked actions are complete.`}
        confirmLabel={ready ? 'Sign and close' : 'Submit'}
        onConfirm={() => toast.success(staticNotice(ready ? `${audit.id} closed` : `${audit.id} submitted for closure review`))}
      />
    </div>
  )
}

export function TimelinePanel({ audit }: { audit: Audit }) {
  const entries = [...audit.timeline].sort((a, b) => a.at.localeCompare(b.at))
  return (
    <SectionCard title="Audit timeline" description={`${entries.length} events`}>
      <ol className="relative flex flex-col gap-5 border-l pl-6">
        {entries.map((t) => {
          const idx = t.stage ? AUDIT_STAGES.indexOf(t.stage) : -1
          return (
            <li key={t.at + t.action} className="relative flex flex-col gap-0.5">
              <span aria-hidden className={cn('absolute -left-[1.85rem] top-0.5 flex size-4 items-center justify-center rounded-full border-2 bg-card', idx >= 0 ? 'border-primary' : 'border-muted-foreground/50')}>
                {idx >= 0 && <span className="size-1.5 rounded-full bg-primary" />}
              </span>
              <span className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium">{t.action}</span>
                {t.stage && (
                  <span className="rounded border bg-muted/50 px-1.5 py-px text-[11px] text-muted-foreground">
                    {idx + 1}. {t.stage}
                  </span>
                )}
              </span>
              {t.detail && <span className="text-sm text-muted-foreground">{t.detail}</span>}
              <span className="text-xs text-muted-foreground">
                {t.actor} · {formatDateTime(t.at)}
              </span>
            </li>
          )
        })}
      </ol>
    </SectionCard>
  )
}
