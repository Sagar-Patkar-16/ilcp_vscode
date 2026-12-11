// 'use client'

// import Link from 'next/link'
// import { useState } from 'react'
// import { CalendarClock, FileQuestion, Info, Lock } from 'lucide-react'
// import { toast } from 'sonner'
// import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
// import { Button } from '@/components/ui/button'
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
// import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
// import { Field, FieldLabel } from '@/components/ui/field'
// import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
// import { Textarea } from '@/components/ui/textarea'
// import { DOCUMENT_STAGES, documentTransitions, formatRevision, isDocumentLocked, isDocumentReviewDue, isDocumentReviewOverdue, type DocumentTransition } from '@/lib/document-workflow'
// import { formatDate } from '@/lib/format'
// import { linkedRecordHref } from '@/lib/risk-workflow'
// import type { ControlledDocument } from '@/lib/types'
// import { ApprovalHistory } from '../approval-history'
// import { AuditHistory } from '../audit-history'
// import { EsignModal } from '../qms/esign-modal'
// import { ControlledProcessHub } from '../controlled/cp-hub'
// import { documentContext } from '../controlled/cp-record-context'
// import { DemoNotice } from '../demo-notice'
// import { DetailPanel } from '../detail-panel'
// import { PageHeader } from '../page-header'
// import { DocumentStatusBadge, StatusBadge } from '../status-badge'
// import { WorkflowTimeline, type TimelineStep } from '../workflow-timeline'
// import { useWorkspace } from '../workspace-store'
// import { DocumentReviews, RevisionHistory } from './document-panels'

// const crumbs = [{ label: 'Document management', href: '/documents' }]

// function buildSteps(d: ControlledDocument): TimelineStep[] {
//   // Audit is newest-first; only entries since the current revision started describe this cycle.
//   const cycleStart = d.audit.findIndex((a) => /^(Revision \d+ started|Document created)$/.test(a.action))
//   const cycle = cycleStart === -1 ? d.audit : d.audit.slice(0, cycleStart + 1)
//   const reached = (stage: string) => (stage === 'Draft' ? d.audit[cycleStart] : cycle.find((a) => a.toStatus === stage))

//   if (d.status === 'Obsolete' || d.status === 'Cancelled') {
//     const end = d.audit.find((a) => a.toStatus === d.status)
//     const prior = d.status === 'Obsolete' ? DOCUMENT_STAGES : DOCUMENT_STAGES.filter((s) => reached(s))
//     return [
//       ...prior.map((s) => ({ label: s, state: 'complete' as const, date: reached(s)?.timestamp, actor: reached(s)?.user })),
//       { label: d.status, state: 'terminated' as const, date: end?.timestamp, actor: end?.user },
//     ]
//   }
//   const currentIndex = DOCUMENT_STAGES.indexOf(d.status)
//   return DOCUMENT_STAGES.map((stage, i) => {
//     const entry = reached(stage)
//     const state = d.status === 'Effective' || i < currentIndex ? 'complete' : i === currentIndex ? 'current' : 'upcoming'
//     return { label: stage, state, date: state === 'upcoming' ? undefined : entry?.timestamp, actor: entry?.user }
//   })
// }

// function CommentForm({ onSubmit }: { onSubmit: (comment: string) => void }) {
//   const [value, setValue] = useState('')
//   return (
//     <form
//       className="flex flex-col gap-3"
//       onSubmit={(e) => {
//         e.preventDefault()
//         if (!value.trim()) return
//         onSubmit(value.trim())
//         setValue('')
//       }}
//     >
//       <Field>
//         <FieldLabel htmlFor="document-audit-comment">Add a comment to the audit trail</FieldLabel>
//         <Textarea id="document-audit-comment" rows={2} value={value} onChange={(e) => setValue(e.target.value)} />
//       </Field>
//       <div>
//         <Button type="submit" variant="outline" size="sm" disabled={!value.trim()}>
//           Add comment
//         </Button>
//       </div>
//     </form>
//   )
// }

// function Section({ title, children }: { title: string; children: React.ReactNode }) {
//   return (
//     <div className="flex flex-col gap-1.5">
//       <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</h3>
//       <p className="whitespace-pre-line text-sm leading-relaxed">{children}</p>
//     </div>
//   )
// }

// export function DocumentDetail({ id }: { id: string }) {
//   const { documents, transitionDocument, recordPeriodicReview, addDocumentComment } = useWorkspace()
//   const [pending, setPending] = useState<DocumentTransition | null>(null)
//   const [periodicOpen, setPeriodicOpen] = useState(false)
//   const [pendingComment, setPendingComment] = useState<string | null>(null)
//   const doc = documents.find((d) => d.id === id)

//   if (!doc) {
//     return (
//       <>
//         <PageHeader breadcrumbs={[...crumbs, { label: id }]} title="Document not found" />
//         <Empty className="border border-dashed bg-card py-14">
//           <EmptyHeader>
//             <EmptyMedia variant="icon">
//               <FileQuestion />
//             </EmptyMedia>
//             <EmptyTitle>No document with number {id}</EmptyTitle>
//             <EmptyDescription>Documents created in an earlier session are not persisted and reset on reload.</EmptyDescription>
//           </EmptyHeader>
//           <EmptyContent>
//             <Button render={<Link href="/documents" />} nativeButton={false}>
//               Back to document management
//             </Button>
//           </EmptyContent>
//         </Empty>
//       </>
//     )
//   }

//   const transitions = documentTransitions(doc)
//   const locked = isDocumentLocked(doc.status)
//   const blocked = [...new Set(transitions.map((t) => t.blockedReason?.(doc)).filter(Boolean) as string[])]
//   const revising = doc.effectiveRevision !== undefined && doc.effectiveRevision !== doc.revision && !locked
//   const reviewOverdue = doc.status !== 'Obsolete' && isDocumentReviewOverdue(doc)
//   const reviewDue = !reviewOverdue && doc.status !== 'Obsolete' && isDocumentReviewDue(doc)

//   return (
//     <>
//       <PageHeader
//         breadcrumbs={[...crumbs, { label: doc.id }]}
//         eyebrow={`${doc.id} · ${doc.type}`}
//         title={doc.title}
//         meta={
//           <>
//             <DocumentStatusBadge status={doc.status} />
//             <StatusBadge>{formatRevision(doc.revision)}</StatusBadge>
//             {revising && <StatusBadge tone="success">{formatRevision(doc.effectiveRevision!)} in force</StatusBadge>}
//             {reviewOverdue && <StatusBadge tone="danger">Periodic review overdue</StatusBadge>}
//             {reviewDue && <StatusBadge tone="warning">Periodic review due</StatusBadge>}
//           </>
//         }
//         actions={
//           locked ? (
//             <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
//               <Lock className="size-3.5" aria-hidden />
//               Document is {doc.status.toLowerCase()} and locked
//             </p>
//           ) : (
//             [...transitions].reverse().map((t) => (
//               <Button key={t.key} variant={t.tone} disabled={Boolean(t.blockedReason?.(doc))} onClick={() => setPending(t)}>
//                 {t.label}
//               </Button>
//             ))
//           )
//         }
//       />
//       <DemoNotice />

//       {!locked && blocked.length > 0 && (
//         <Alert className="mb-6">
//           <Info />
//           <AlertDescription>{blocked.join(' ')}</AlertDescription>
//         </Alert>
//       )}

//       {doc.status === 'Approved' && doc.plannedEffectiveOn && (
//         <Alert className="mb-6">
//           <CalendarClock />
//           <AlertTitle>Planned effective date: {formatDate(doc.plannedEffectiveOn)}</AlertTitle>
//           <AlertDescription>
//             {doc.trainingRequired
//               ? 'Affected staff complete read-and-understood training before this date. Training assignment and tracking are planned in Training management.'
//               : 'No training is required for this revision.'}
//           </AlertDescription>
//         </Alert>
//       )}

//       <Card className="mb-6">
//         <CardHeader>
//           <CardTitle>Workflow</CardTitle>
//           <CardDescription>Lifecycle of {formatRevision(doc.revision)}.</CardDescription>
//         </CardHeader>
//         <CardContent>
//           <WorkflowTimeline steps={buildSteps(doc)} label="Document workflow progress" />
//         </CardContent>
//       </Card>

//       <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
//         <Tabs defaultValue="overview" className="min-w-0">
//           <TabsList className="max-w-full overflow-x-auto">
//             <TabsTrigger value="overview">Overview</TabsTrigger>
//             <TabsTrigger value="revisions">Revisions ({doc.history.length})</TabsTrigger>
//             <TabsTrigger value="approvals">Approvals ({doc.approvals.length})</TabsTrigger>
//             <TabsTrigger value="audit">Audit trail</TabsTrigger>
//             <TabsTrigger value="requests">Workflow requests</TabsTrigger>
//           </TabsList>
//           <TabsContent value="requests" className="mt-4">
//             <ControlledProcessHub module="DMS" record={documentContext(doc)} />
//           </TabsContent>
//           <TabsContent value="overview" className="mt-4 flex flex-col gap-6">
//             <Card>
//               <CardContent className="flex flex-col gap-5">
//                 <Section title="Purpose">{doc.purpose}</Section>
//                 <Section title="Scope">{doc.scope}</Section>
//                 <Section title={`Change summary · ${formatRevision(doc.revision)}`}>{doc.changeSummary}</Section>
//               </CardContent>
//             </Card>
//             {doc.status !== 'Cancelled' && <DocumentReviews doc={doc} />}
//             {doc.status === 'Effective' && (
//               <Card>
//                 <CardHeader>
//                   <CardTitle>Periodic review</CardTitle>
//                   <CardDescription>
//                     Reviewed every {doc.reviewIntervalMonths} months to confirm it is still accurate. Next review {doc.nextReviewOn ? formatDate(doc.nextReviewOn) : 'not scheduled'}.
//                   </CardDescription>
//                 </CardHeader>
//                 <CardContent className="flex flex-wrap gap-2">
//                   <Button variant="outline" onClick={() => setPeriodicOpen(true)}>
//                     Record review: no change needed
//                   </Button>
//                   <p className="basis-full text-xs text-muted-foreground">If the document needs changes, use Start revision instead.</p>
//                 </CardContent>
//               </Card>
//             )}
//           </TabsContent>
//           <TabsContent value="revisions" className="mt-4">
//             <Card>
//               <CardContent>
//                 <RevisionHistory doc={doc} />
//               </CardContent>
//             </Card>
//           </TabsContent>
//           <TabsContent value="approvals" className="mt-4">
//             <Card>
//               <CardContent>
//                 <ApprovalHistory approvals={doc.approvals} />
//               </CardContent>
//             </Card>
//           </TabsContent>
//           <TabsContent value="audit" className="mt-4">
//             <Card>
//               <CardContent className="flex flex-col gap-6">
//                 <CommentForm onSubmit={(c) => setPendingComment(c)} />
//                 <AuditHistory entries={doc.audit} />
//               </CardContent>
//             </Card>
//           </TabsContent>
//         </Tabs>

//         <DetailPanel
//           title="Document control"
//           items={[
//             { label: 'Type', value: doc.type },
//             { label: 'Area', value: doc.area },
//             { label: 'Owner', value: doc.owner },
//             { label: 'Author', value: doc.author },
//             { label: 'Working revision', value: formatRevision(doc.revision) },
//             { label: 'Revision in force', value: doc.effectiveRevision !== undefined && doc.status !== 'Obsolete' ? formatRevision(doc.effectiveRevision) : 'None' },
//             { label: 'Effective since', value: doc.effectiveOn && doc.effectiveRevision !== undefined ? formatDate(doc.effectiveOn) : undefined },
//             { label: 'Planned effective', value: doc.plannedEffectiveOn ? formatDate(doc.plannedEffectiveOn) : undefined },
//             { label: 'Review interval', value: `${doc.reviewIntervalMonths} months` },
//             {
//               label: 'Next periodic review',
//               value: doc.nextReviewOn && doc.status !== 'Obsolete' ? <span className={reviewOverdue ? 'text-destructive' : undefined}>{formatDate(doc.nextReviewOn)}{reviewOverdue ? ' (overdue)' : ''}</span> : undefined,
//             },
//             { label: 'Training', value: doc.trainingRequired ? 'Read and understood' : 'Not required' },
//             {
//               label: 'Linked records',
//               value: doc.linkedRecords.length ? (
//                 <span className="flex flex-col gap-0.5">
//                   {doc.linkedRecords.map((ref) => {
//                     const href = linkedRecordHref(ref)
//                     return href ? (
//                       <Link key={ref} href={href} className="font-mono text-xs text-primary underline-offset-4 hover:underline">
//                         {ref}
//                       </Link>
//                     ) : (
//                       <span key={ref} className="font-mono text-xs">
//                         {ref}
//                       </span>
//                     )
//                   })}
//                 </span>
//               ) : undefined,
//             },
//           ]}
//         />
//       </div>

//       <EsignModal
//         request={
//           pending
//             ? {
//                 recordId: doc.id,
//                 module: 'Document management',
//                 activity: `${pending.label} – ${doc.id} ${formatRevision(doc.revision)}`,
//                 reasons: [pending.confirmTitle.replace(/\?$/, ''), 'I have reviewed the document content'],
//                 confirmLabel: `Sign: ${pending.label}`,
//                 destructive: pending.tone === 'destructive',
//                 commentLabel: pending.commentLabel,
//                 commentRequired: pending.tone === 'destructive' || /change|reject|return/i.test(pending.label),
//                 onSigned: (sig, comment) => {
//                   transitionDocument(doc.id, pending.key, comment ? `${comment} (e-signature ${sig.id})` : `E-signature ${sig.id}`)
//                   toast.success(pending.key === 'start-revision' ? `${formatRevision(doc.revision + 1)} draft started` : `${doc.id} moved to ${pending.to}`, { description: `Signed ${sig.id}` })
//                 },
//               }
//             : null
//         }
//         onClose={() => setPending(null)}
//       />
//       <EsignModal
//         request={
//           periodicOpen
//             ? {
//                 recordId: doc.id,
//                 module: 'Document management',
//                 activity: `Record periodic review – ${doc.id} ${formatRevision(doc.revision)}`,
//                 reasons: ['Periodic review completed: no change needed'],
//                 confirmLabel: 'Sign and record review',
//                 commentLabel: 'Review conclusion',
//                 commentRequired: true,
//                 onSigned: (sig, comment) => {
//                   recordPeriodicReview(doc.id, `${comment} (e-signature ${sig.id})`)
//                   toast.success('Periodic review recorded', { description: `Signed ${sig.id}` })
//                 },
//               }
//             : null
//         }
//         onClose={() => setPeriodicOpen(false)}
//       />
//       <EsignModal
//         request={
//           pendingComment
//             ? {
//                 recordId: doc.id,
//                 module: 'Document management',
//                 activity: `Add audit trail comment – ${doc.id} ${formatRevision(doc.revision)}`,
//                 reasons: ['Comment added to the audit trail'],
//                 confirmLabel: 'Sign and add comment',
//                 onSigned: (sig) => {
//                   addDocumentComment(doc.id, `${pendingComment} (e-signature ${sig.id})`)
//                   toast.success('Comment added to audit trail', { description: `Signed ${sig.id}` })
//                 },
//               }
//             : null
//         }
//         onClose={() => setPendingComment(null)}
//       />
//     </>
//   )
// }


'use client'

import Link from 'next/link'
import { useState } from 'react'
import { CalendarClock, FileQuestion, Info, Lock } from 'lucide-react'
import { toast } from 'sonner'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Field, FieldLabel } from '@/components/ui/field'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import {
  DOCUMENT_STAGES,
  documentCompletionPercent,
  documentTransitions,
  formatRevision,
  isDocumentLocked,
  isDocumentReviewDue,
  isDocumentReviewOverdue,
  type DocumentTransition,
} from '@/lib/document-workflow'
import { formatDate } from '@/lib/format'
import { linkedRecordHref } from '@/lib/risk-workflow'
import type { ControlledDocument } from '@/lib/types'
import { ApprovalHistory } from '../approval-history'
import { AuditHistory } from '../audit-history'
import { EsignModal } from '../qms/esign-modal'
import { ControlledProcessHub } from '../controlled/cp-hub'
import { documentContext } from '../controlled/cp-record-context'
import { DemoNotice } from '../demo-notice'
import { DetailPanel } from '../detail-panel'
import { PageHeader } from '../page-header'
import { DocumentStatusBadge, StatusBadge } from '../status-badge'
import { WorkflowTimeline, type TimelineStep } from '../workflow-timeline'
import { useWorkspace } from '../workspace-store'
import { DocumentReviews, RevisionHistory } from './document-panels'

const crumbs = [{ label: 'Document management', href: '/documents' }]

function buildSteps(d: ControlledDocument): TimelineStep[] {
  const cycleStart = d.audit.findIndex((a) => /^(Revision \d+ started|Document created)$/.test(a.action))
  const cycle = cycleStart === -1 ? d.audit : d.audit.slice(0, cycleStart + 1)
  const reached = (stage: string) => (stage === 'Draft' ? d.audit[cycleStart] : cycle.find((a) => a.toStatus === stage))

  if (d.status === 'Obsolete' || d.status === 'Cancelled') {
    const end = d.audit.find((a) => a.toStatus === d.status)
    const prior = d.status === 'Obsolete' ? DOCUMENT_STAGES : DOCUMENT_STAGES.filter((s) => reached(s))
    return [
      ...prior.map((s) => ({ label: s, state: 'complete' as const, date: reached(s)?.timestamp, actor: reached(s)?.user })),
      { label: d.status, state: 'terminated' as const, date: end?.timestamp, actor: end?.user },
    ]
  }
  const currentIndex = DOCUMENT_STAGES.indexOf(d.status)
  return DOCUMENT_STAGES.map((stage, i) => {
    const entry = reached(stage)
    const state = d.status === 'Effective' || i < currentIndex ? 'complete' : i === currentIndex ? 'current' : 'upcoming'
    return { label: stage, state, date: state === 'upcoming' ? undefined : entry?.timestamp, actor: entry?.user }
  })
}

function CommentForm({ onSubmit }: { onSubmit: (comment: string) => void }) {
  const [value, setValue] = useState('')
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault()
        if (!value.trim()) return
        onSubmit(value.trim())
        setValue('')
      }}
    >
      <Field>
        <FieldLabel htmlFor="document-audit-comment">Add a comment to the audit trail</FieldLabel>
        <Textarea id="document-audit-comment" rows={2} value={value} onChange={(e) => setValue(e.target.value)} />
      </Field>
      <div>
        <Button type="submit" variant="outline" size="sm" disabled={!value.trim()}>
          Add comment
        </Button>
      </div>
    </form>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</h3>
      <p className="whitespace-pre-line text-sm leading-relaxed">{children}</p>
    </div>
  )
}

export function DocumentDetail({ id }: { id: string }) {
  const { documents, transitionDocument, verifyDocumentTraining, recordPeriodicReview, addDocumentComment } = useWorkspace()
  const [pending, setPending] = useState<DocumentTransition | null>(null)
  const [tmsOpen, setTmsOpen] = useState(false)
  const [periodicOpen, setPeriodicOpen] = useState(false)
  const [pendingComment, setPendingComment] = useState<string | null>(null)
  const doc = documents.find((d) => d.id === id)

  if (!doc) {
    return (
      <>
        <PageHeader breadcrumbs={[...crumbs, { label: id }]} title="Document not found" />
        <Empty className="border border-dashed bg-card py-14">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileQuestion />
            </EmptyMedia>
            <EmptyTitle>No document with number {id}</EmptyTitle>
            <EmptyDescription>Documents created in an earlier session are not persisted and reset on reload.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button render={<Link href="/documents" />} nativeButton={false}>
              Back to document management
            </Button>
          </EmptyContent>
        </Empty>
      </>
    )
  }

  const transitions = documentTransitions(doc)
  const locked = isDocumentLocked(doc.status)
  const blocked = [...new Set(transitions.map((t) => t.blockedReason?.(doc)).filter(Boolean) as string[])]
  const revising = doc.effectiveRevision !== undefined && doc.effectiveRevision !== doc.revision && !locked
  const reviewOverdue = doc.status !== 'Obsolete' && isDocumentReviewOverdue(doc)
  const reviewDue = !reviewOverdue && doc.status !== 'Obsolete' && isDocumentReviewDue(doc)

  return (
    <>
      <PageHeader
        breadcrumbs={[...crumbs, { label: doc.id }]}
        eyebrow={`${doc.id} · ${doc.type}`}
        title={doc.title}
        meta={
          <>
            <DocumentStatusBadge status={doc.status} />
            <StatusBadge>{formatRevision(doc.revision)}</StatusBadge>
            <StatusBadge tone="info">{documentCompletionPercent(doc)}% complete</StatusBadge>
            {revising && <StatusBadge tone="success">{formatRevision(doc.effectiveRevision!)} in force</StatusBadge>}
            {reviewOverdue && <StatusBadge tone="danger">Periodic review overdue</StatusBadge>}
            {reviewDue && <StatusBadge tone="warning">Periodic review due</StatusBadge>}
          </>
        }
        actions={
          locked ? (
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Lock className="size-3.5" aria-hidden />
              Document is {doc.status.toLowerCase()} and locked
            </p>
          ) : (
            [...transitions].reverse().map((t) => (
              <Button key={t.key} variant={t.tone} disabled={Boolean(t.blockedReason?.(doc))} onClick={() => setPending(t)}>
                {t.label}
              </Button>
            ))
          )
        }
      />
      <DemoNotice />

      {!locked && blocked.length > 0 && (
        <Alert className="mb-6">
          <Info />
          <AlertDescription>{blocked.join(' ')}</AlertDescription>
        </Alert>
      )}

      {doc.status === 'Approved' && (
        <Alert className="mb-6">
          <CalendarClock />
          <AlertTitle>
            SOP Authorized ({documentCompletionPercent(doc)}% Complete) —{' '}
            {doc.trainingRequired && !doc.tmsTrainingCompleted ? 'Integration with TMS Required' : 'Ready to Make Effective'}
          </AlertTitle>
          <AlertDescription className="flex flex-col gap-3">
            <span>
              {doc.trainingRequired && !doc.tmsTrainingCompleted
                ? 'Acknowledgement of Authorization complete. In-app notifications have been sent to Initiator & QA. Till the completion of training of all applicable individuals in TMS, SOP shall not be made effective.'
                : 'TMS training has been verified complete. QA can now make this SOP Effective (100%) and unlock SOP Issuance.'}
            </span>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" render={<Link href="/training/new" />} nativeButton={false}>
                Schedule Training in TMS
              </Button>
              {doc.trainingRequired && !doc.tmsTrainingCompleted && (
                <Button size="sm" onClick={() => setTmsOpen(true)}>
                  QA: Verify TMS Training Completed
                </Button>
              )}
            </div>
          </AlertDescription>
        </Alert>
      )}

      {doc.status === 'Effective' && (
        <Alert className="mb-6">
          <Info />
          <AlertTitle>SOP Effective (100%) — SOP Issuance &amp; Archival Ready</AlertTitle>
          <AlertDescription className="flex flex-wrap items-center justify-between gap-2">
            <span>Earlier revision is automatically Obsolete and Next Review Date is populated. Proceed to Controlled/Uncontrolled Copy issuance.</span>
            <Button size="sm" variant="outline" render={<Link href="/sop-issuance" />} nativeButton={false}>
              Open SOP Issuance
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Workflow</CardTitle>
          <CardDescription>Lifecycle of {formatRevision(doc.revision)}.</CardDescription>
        </CardHeader>
        <CardContent>
          <WorkflowTimeline steps={buildSteps(doc)} label="Document workflow progress" />
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <Tabs defaultValue="overview" className="min-w-0">
          <TabsList className="max-w-full overflow-x-auto">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="revisions">Revisions ({doc.history.length})</TabsTrigger>
            <TabsTrigger value="approvals">Approvals ({doc.approvals.length})</TabsTrigger>
            <TabsTrigger value="audit">Audit trail</TabsTrigger>
            <TabsTrigger value="requests">Workflow requests</TabsTrigger>
          </TabsList>
          <TabsContent value="requests" className="mt-4">
            <ControlledProcessHub module="DMS" record={documentContext(doc)} />
          </TabsContent>
          <TabsContent value="overview" className="mt-4 flex flex-col gap-6">
            <Card>
              <CardContent className="flex flex-col gap-5">
                <Section title="Purpose">{doc.purpose}</Section>
                <Section title="Scope">{doc.scope}</Section>
                <Section title={`Change summary · ${formatRevision(doc.revision)}`}>{doc.changeSummary}</Section>
              </CardContent>
            </Card>
            {doc.status !== 'Cancelled' && <DocumentReviews doc={doc} />}
            {doc.status === 'Effective' && (
              <Card>
                <CardHeader>
                  <CardTitle>Periodic review</CardTitle>
                  <CardDescription>
                    Reviewed every {doc.reviewIntervalMonths} months to confirm it is still accurate. Next review {doc.nextReviewOn ? formatDate(doc.nextReviewOn) : 'not scheduled'}.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                  <Button variant="outline" onClick={() => setPeriodicOpen(true)}>
                    Record review: no change needed
                  </Button>
                  <p className="basis-full text-xs text-muted-foreground">If the document needs changes, use Start revision instead.</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
          <TabsContent value="revisions" className="mt-4">
            <Card>
              <CardContent>
                <RevisionHistory doc={doc} />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="approvals" className="mt-4">
            <Card>
              <CardContent>
                <ApprovalHistory approvals={doc.approvals} />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="audit" className="mt-4">
            <Card>
              <CardContent className="flex flex-col gap-6">
                <CommentForm onSubmit={(c) => setPendingComment(c)} />
                <AuditHistory entries={doc.audit} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <DetailPanel
          title="Document control"
          items={[
            { label: 'Type', value: doc.type },
            { label: 'Area', value: doc.area },
            { label: 'Owner', value: doc.owner },
            { label: 'Author', value: doc.author },
            { label: 'Working revision', value: formatRevision(doc.revision) },
            { label: 'Revision in force', value: doc.effectiveRevision !== undefined && doc.status !== 'Obsolete' ? formatRevision(doc.effectiveRevision) : 'None' },
            { label: 'Effective since', value: doc.effectiveOn && doc.effectiveRevision !== undefined ? formatDate(doc.effectiveOn) : undefined },
            { label: 'Planned effective', value: doc.plannedEffectiveOn ? formatDate(doc.plannedEffectiveOn) : undefined },
            { label: 'Review interval', value: `${doc.reviewIntervalMonths} months` },
            {
              label: 'Next periodic review',
              value: doc.nextReviewOn && doc.status !== 'Obsolete' ? <span className={reviewOverdue ? 'text-destructive' : undefined}>{formatDate(doc.nextReviewOn)}{reviewOverdue ? ' (overdue)' : ''}</span> : undefined,
            },
            {
              label: 'TMS training',
              value: doc.trainingRequired ? (doc.tmsTrainingCompleted ? 'Verified complete' : 'Pending in TMS (75% gate)') : 'Not required',
            },
            {
              label: 'Linked records',
              value: doc.linkedRecords.length ? (
                <span className="flex flex-col gap-0.5">
                  {doc.linkedRecords.map((ref) => {
                    const href = linkedRecordHref(ref)
                    return href ? (
                      <Link key={ref} href={href} className="font-mono text-xs text-primary underline-offset-4 hover:underline">
                        {ref}
                      </Link>
                    ) : (
                      <span key={ref} className="font-mono text-xs">
                        {ref}
                      </span>
                    )
                  })}
                </span>
              ) : undefined,
            },
          ]}
        />
      </div>

      <EsignModal
        request={
          pending
            ? {
                recordId: doc.id,
                module: 'Document management',
                activity: `${pending.label} – ${doc.id} ${formatRevision(doc.revision)}`,
                reasons: [pending.confirmTitle.replace(/\?$/, ''), 'I have reviewed the document content'],
                confirmLabel: `Sign: ${pending.label}`,
                destructive: pending.tone === 'destructive',
                commentLabel: pending.commentLabel,
                commentRequired: pending.tone === 'destructive' || /change|reject|return|not-satisfactory/i.test(pending.label),
                onSigned: (sig, comment) => {
                  transitionDocument(doc.id, pending.key, comment ? `${comment} (e-signature ${sig.id})` : `E-signature ${sig.id}`)
                  toast.success(
                    pending.key === 'start-revision' ? `${formatRevision(doc.revision + 1)} draft started` : `${doc.id} moved to ${pending.to}`,
                    { description: `Signed ${sig.id}` },
                  )
                },
              }
            : null
        }
        onClose={() => setPending(null)}
      />
      <EsignModal
        request={
          tmsOpen
            ? {
                recordId: doc.id,
                module: 'Document management',
                activity: `Verify TMS training completion – ${doc.id} ${formatRevision(doc.revision)}`,
                reasons: ['All applicable individuals have completed TMS training'],
                confirmLabel: 'Sign & verify training',
                commentLabel: 'TMS training verification notes',
                onSigned: (sig, comment) => {
                  verifyDocumentTraining(doc.id, comment ? `${comment} (e-signature ${sig.id})` : `TMS training verified (${sig.id})`)
                  toast.success(`TMS training verified for ${doc.id} — QA notified to make SOP Effective`)
                },
              }
            : null
        }
        onClose={() => setTmsOpen(false)}
      />
      <EsignModal
        request={
          periodicOpen
            ? {
                recordId: doc.id,
                module: 'Document management',
                activity: `Record periodic review – ${doc.id} ${formatRevision(doc.revision)}`,
                reasons: ['Periodic review completed: no change needed'],
                confirmLabel: 'Sign and record review',
                commentLabel: 'Review conclusion',
                commentRequired: true,
                onSigned: (sig, comment) => {
                  recordPeriodicReview(doc.id, `${comment} (e-signature ${sig.id})`)
                  toast.success('Periodic review recorded', { description: `Signed ${sig.id}` })
                },
              }
            : null
        }
        onClose={() => setPeriodicOpen(false)}
      />
      <EsignModal
        request={
          pendingComment
            ? {
                recordId: doc.id,
                module: 'Document management',
                activity: `Add audit trail comment – ${doc.id} ${formatRevision(doc.revision)}`,
                reasons: ['Comment added to the audit trail'],
                confirmLabel: 'Sign and add comment',
                onSigned: (sig) => {
                  addDocumentComment(doc.id, `${pendingComment} (e-signature ${sig.id})`)
                  toast.success('Comment added to audit trail', { description: `Signed ${sig.id}` })
                },
              }
            : null
        }
        onClose={() => setPendingComment(null)}
      />
    </>
  )
}