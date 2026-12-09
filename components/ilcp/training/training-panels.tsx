// 'use client'

// import { useState } from 'react'
// import Link from 'next/link'
// import { toast } from 'sonner'
// import { CheckCircle2, Clock, FileText, RotateCcw, XCircle } from 'lucide-react'
// import { Button } from '@/components/ui/button'
// import { Checkbox } from '@/components/ui/checkbox'
// import { Textarea } from '@/components/ui/textarea'
// import { ConfirmDialog } from '@/components/ilcp/confirm-dialog'
// import { StatusBadge } from '@/components/ilcp/status-badge'
// import { AssigneeStatusBadge, CompletionBadge, Detail, ProgressBar, SectionCard, SopRef, TrainingDue, staticNotice } from '@/components/ilcp/training/training-shared'
// import { cn } from '@/lib/utils'
// import { formatDate, formatDateTime } from '@/lib/format'
// import { completionStatus, getEmployee, isAssigneeOverdue, needsAcknowledgement, questionsFor, trainingSummary, type Assignee, type Training } from '@/lib/training-data'

// export function AssignmentPanel({ training, onSelect }: { training: Training; onSelect: (employeeId: string, tab: string) => void }) {
//   const s = trainingSummary(training)
//   return (
//     <div className="flex flex-col gap-6">
//       <SectionCard title="Assignment details">
//         <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
//           <Detail label="Linked document">
//             <SopRef id={training.sop.id} version={training.sop.version} />
//             <span className="text-xs text-muted-foreground">{training.sop.title}</span>
//           </Detail>
//           <Detail label="Type / delivery">
//             {training.type}
//             <span className="text-xs text-muted-foreground">{training.deliveryMode}</span>
//           </Detail>
//           <Detail label="Assigned">{formatDate(training.assignedDate)}</Detail>
//           <Detail label="Due">
//             <TrainingDue training={training} />
//           </Detail>
//           <Detail label="Trainer">{training.trainer}</Detail>
//           <Detail label="Approver">{training.approver}</Detail>
//           <Detail label="Groups">{training.groups.join(', ')}</Detail>
//           <Detail label="Assessment">{training.assessmentRequired ? `Required · pass mark ${training.passMark}%` : 'Not required'}</Detail>
//         </dl>
//         {training.notes && <p className="rounded-lg bg-muted/60 p-3 text-sm text-pretty">{training.notes}</p>}
//       </SectionCard>

//       <SectionCard title="Completion summary">
//         <div className="grid gap-4 sm:grid-cols-4">
//           <Stat label="Assigned" value={s.total} />
//           <Stat label="Acknowledged" value={s.acknowledged} />
//           <Stat label="Qualified" value={s.completed} tone="text-success" />
//           <Stat label="Overdue" value={s.overdue} tone={s.overdue ? 'text-destructive' : undefined} />
//         </div>
//         <ProgressBar done={s.completed} total={s.total} label="Qualified" />
//       </SectionCard>

//       <SectionCard title="Employees" description="Select an employee to view their material, assessment or completion review.">
//         <div className="overflow-x-auto rounded-lg border">
//           <table className="w-full text-sm">
//             <caption className="sr-only">Assigned employees</caption>
//             <thead className="bg-muted/50 text-xs text-muted-foreground">
//               <tr>
//                 <th scope="col" className="px-3 py-2 text-left font-semibold">Employee</th>
//                 <th scope="col" className="px-3 py-2 text-left font-semibold">Status</th>
//                 <th scope="col" className="px-3 py-2 text-left font-semibold">Acknowledgement</th>
//                 <th scope="col" className="px-3 py-2 text-left font-semibold">Due</th>
//                 <th scope="col" className="px-3 py-2 text-left font-semibold">Completion</th>
//                 <th scope="col" className="px-3 py-2 text-right font-semibold"><span className="sr-only">Actions</span></th>
//               </tr>
//             </thead>
//             <tbody className="divide-y">
//               {training.assignees.map((a) => {
//                 const e = getEmployee(a.employeeId)!
//                 const overdue = isAssigneeOverdue(training, a)
//                 const tab = needsAcknowledgement(a) ? 'material' : a.status === 'Acknowledged' || a.status === 'Failed' ? (training.assessmentRequired ? 'assessment' : 'review') : 'review'
//                 return (
//                   <tr key={a.employeeId} className={cn(overdue && 'bg-destructive/5')}>
//                     <td className={cn('px-3 py-2.5', overdue && 'border-l-4 border-l-destructive')}>
//                       <span className="flex flex-col">
//                         <span className="font-medium">{e.name}</span>
//                         <span className="text-xs text-muted-foreground">
//                           {e.role} · {e.department}
//                         </span>
//                       </span>
//                     </td>
//                     <td className="px-3 py-2.5">
//                       <AssigneeStatusBadge status={a.status} />
//                     </td>
//                     <td className="px-3 py-2.5 text-xs">
//                       {a.acknowledgedAt ? (
//                         <span className="inline-flex items-center gap-1 text-success">
//                           <CheckCircle2 className="size-3.5" aria-hidden /> {formatDate(a.acknowledgedAt)}
//                         </span>
//                       ) : (
//                         <span className="inline-flex items-center gap-1 text-muted-foreground">
//                           <Clock className="size-3.5" aria-hidden /> Pending
//                         </span>
//                       )}
//                     </td>
//                     <td className="px-3 py-2.5">
//                       <TrainingDue training={training} assignee={a} />
//                     </td>
//                     <td className="px-3 py-2.5">
//                       <CompletionBadge status={completionStatus(training, a)} />
//                     </td>
//                     <td className="px-3 py-2.5 text-right">
//                       <Button size="sm" variant="outline" onClick={() => onSelect(a.employeeId, tab)}>
//                         Open
//                       </Button>
//                     </td>
//                   </tr>
//                 )
//               })}
//             </tbody>
//           </table>
//         </div>
//       </SectionCard>
//     </div>
//   )
// }

// function Stat({ label, value, tone }: { label: string; value: number; tone?: string }) {
//   return (
//     <div className="flex flex-col gap-1 rounded-lg border p-3">
//       <span className="text-xs text-muted-foreground">{label}</span>
//       <span className={cn('text-xl font-semibold tabular-nums', tone)}>{value}</span>
//     </div>
//   )
// }

// export function MaterialPanel({ training, assignee }: { training: Training; assignee: Assignee }) {
//   const [read, setRead] = useState(false)
//   const [open, setOpen] = useState(false)
//   const pending = needsAcknowledgement(assignee)
//   const employee = getEmployee(assignee.employeeId)!
//   return (
//     <div className="grid gap-6 lg:grid-cols-3">
//       <SectionCard title="Training material" description={`${training.material.pages} pages · about ${training.material.minutes} min`} className="lg:col-span-2">
//         <div className="flex flex-col overflow-hidden rounded-lg border">
//           <div className="flex items-center gap-2 border-b bg-muted/50 px-3 py-2 text-xs">
//             <FileText className="size-4 text-muted-foreground" aria-hidden />
//             <span className="truncate font-mono">{training.material.fileName}</span>
//             <StatusBadge tone="success" className="ml-auto">Effective v{training.sop.version}</StatusBadge>
//           </div>
//           <div className="flex flex-col gap-3 bg-card p-6" aria-label="Document preview placeholder">
//             <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Standard operating procedure · {training.sop.id}</p>
//             <h3 className="text-lg font-semibold text-balance">{training.sop.title}</h3>
//             <ol className="flex flex-col gap-3">
//               {training.material.sections.map((section) => (
//                 <li key={section} className="flex flex-col gap-1.5">
//                   <span className="text-sm font-medium">{section}</span>
//                   <span className="h-2 w-11/12 rounded bg-muted" aria-hidden />
//                   <span className="h-2 w-4/5 rounded bg-muted" aria-hidden />
//                 </li>
//               ))}
//             </ol>
//             <p className="pt-2 text-center text-xs text-muted-foreground">Document preview placeholder — page 1 of {training.material.pages}</p>
//           </div>
//         </div>
//       </SectionCard>

//       <div className="flex flex-col gap-6">
//         <SectionCard title="Progress">
//           <ProgressBar done={assignee.progress} total={100} label="Material read" />
//           <dl className="grid grid-cols-2 gap-3">
//             <Detail label="Started">{assignee.startedAt ? formatDate(assignee.startedAt) : 'Not started'}</Detail>
//             <Detail label="Due">
//               <TrainingDue training={training} assignee={assignee} />
//             </Detail>
//           </dl>
//         </SectionCard>

//         <SectionCard title="Instructions">
//           <ol className="flex list-decimal flex-col gap-1.5 pl-4 text-sm">
//             {training.material.instructions.map((i) => (
//               <li key={i} className="text-pretty">{i}</li>
//             ))}
//           </ol>
//         </SectionCard>

//         <SectionCard title="Version information">
//           <dl className="grid grid-cols-2 gap-3">
//             <Detail label="SOP">
//               <SopRef id={training.sop.id} version={training.sop.version} />
//             </Detail>
//             <Detail label="Status">Effective</Detail>
//           </dl>
//         </SectionCard>

//         <SectionCard id="acknowledgement" title="Read & understood acknowledgement" className={cn(pending && 'border-primary/40')}>
//           {assignee.acknowledgedAt ? (
//             <p className="flex items-start gap-2 text-sm">
//               <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
//               <span>
//                 {employee.name} acknowledged {training.sop.id} v{training.sop.version} on {formatDateTime(assignee.acknowledgedAt)}.
//               </span>
//             </p>
//           ) : (
//             <>
//               <label className="flex items-start gap-2 text-sm">
//                 <Checkbox checked={read} onCheckedChange={(c) => setRead(Boolean(c))} className="mt-0.5" />
//                 <span className="text-pretty">
//                   I, {employee.name}, have read and understood {training.sop.id} v{training.sop.version} and will follow it.
//                 </span>
//               </label>
//               <Button disabled={!read} onClick={() => setOpen(true)}>
//                 Sign acknowledgement
//               </Button>
//             </>
//           )}
//         </SectionCard>
//       </div>

//       <ConfirmDialog
//         open={open}
//         onOpenChange={setOpen}
//         title="Sign acknowledgement"
//         description={`This applies your electronic signature to the read-and-understood record for ${training.sop.id} v${training.sop.version}.`}
//         confirmLabel="Sign"
//         onConfirm={() => {
//           setOpen(false)
//           toast.success(staticNotice('Acknowledgement signed'))
//         }}
//       />
//     </div>
//   )
// }

// export function AssessmentPanel({ training, assignee }: { training: Training; assignee: Assignee }) {
//   const questions = questionsFor(training)
//   const [answers, setAnswers] = useState<Record<string, number>>({})
//   const [checked, setChecked] = useState(false)
//   if (!training.assessmentRequired) {
//     return (
//       <SectionCard title="Assessment">
//         <p className="text-sm text-muted-foreground">This training is read-and-understood only. No assessment is required.</p>
//       </SectionCard>
//     )
//   }
//   const correct = questions.filter((q) => answers[q.id] === q.answer).length
//   const score = Math.round((correct / questions.length) * 100)
//   const passed = score >= training.passMark
//   const answered = Object.keys(answers).length
//   const attemptsLeft = Math.max(0, 2 - assignee.attempts.length)
//   const locked = assignee.status === 'Qualified' || assignee.status === 'Under review' || needsAcknowledgement(assignee)

//   return (
//     <div className="grid gap-6 lg:grid-cols-3">
//       <SectionCard
//         title="Assessment"
//         description={`${questions.length} multiple-choice questions · pass mark ${training.passMark}% · sample layout`}
//         className="lg:col-span-2"
//       >
//         {needsAcknowledgement(assignee) && <p className="rounded-lg bg-warning/10 p-3 text-sm text-warning">Sign the acknowledgement before starting the assessment.</p>}
//         <ol className="flex flex-col gap-5">
//           {questions.map((q, qi) => (
//             <li key={q.id}>
//               <fieldset className="flex flex-col gap-2" disabled={locked}>
//                 <legend className="mb-2 text-sm font-medium text-pretty">
//                   {qi + 1}. {q.prompt}
//                 </legend>
//                 {q.options.map((o, oi) => {
//                   const selected = answers[q.id] === oi
//                   const right = checked && oi === q.answer
//                   const wrong = checked && selected && oi !== q.answer
//                   return (
//                     <label
//                       key={o}
//                       className={cn(
//                         'flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
//                         selected && !checked && 'border-primary bg-primary/5',
//                         right && 'border-success bg-success/10',
//                         wrong && 'border-destructive bg-destructive/10',
//                         locked && 'cursor-not-allowed opacity-60',
//                       )}
//                     >
//                       <input
//                         type="radio"
//                         name={q.id}
//                         className="size-4 accent-primary"
//                         checked={selected}
//                         onChange={() => {
//                           setChecked(false)
//                           setAnswers((a) => ({ ...a, [q.id]: oi }))
//                         }}
//                       />
//                       <span className="flex-1">{o}</span>
//                       {right && <CheckCircle2 className="size-4 text-success" aria-label="Correct answer" />}
//                       {wrong && <XCircle className="size-4 text-destructive" aria-label="Incorrect" />}
//                     </label>
//                   )
//                 })}
//               </fieldset>
//             </li>
//           ))}
//         </ol>
//         {!locked && (
//           <div className="flex flex-wrap items-center gap-3 border-t pt-4">
//             <Button disabled={answered < questions.length} onClick={() => setChecked(true)}>
//               Submit answers
//             </Button>
//             <Button
//               variant="ghost"
//               onClick={() => {
//                 setAnswers({})
//                 setChecked(false)
//               }}
//             >
//               <RotateCcw data-icon="inline-start" />
//               Clear
//             </Button>
//             <span className="text-xs text-muted-foreground">
//               {answered}/{questions.length} answered · {attemptsLeft} {attemptsLeft === 1 ? 'attempt' : 'attempts'} left
//             </span>
//           </div>
//         )}
//       </SectionCard>

//       <div className="flex flex-col gap-6">
//         <SectionCard title="Score summary" description="Static example scoring">
//           {checked ? (
//             <div className={cn('flex flex-col items-center gap-2 rounded-lg border p-4 text-center', passed ? 'border-success/30 bg-success/10' : 'border-destructive/30 bg-destructive/10')}>
//               <span className={cn('text-3xl font-semibold tabular-nums', passed ? 'text-success' : 'text-destructive')}>{score}%</span>
//               <span className="text-sm">
//                 {correct} of {questions.length} correct
//               </span>
//               <StatusBadge tone={passed ? 'success' : 'danger'}>{passed ? 'Pass' : 'Fail'}</StatusBadge>
//               <span className="text-xs text-muted-foreground">{passed ? 'Ready for completion review.' : 'Review the material and retake.'}</span>
//             </div>
//           ) : assignee.attempts.length ? (
//             <LastAttempt training={training} assignee={assignee} />
//           ) : (
//             <p className="text-sm text-muted-foreground">No attempts yet.</p>
//           )}
//         </SectionCard>

//         <SectionCard title="Attempt history">
//           {assignee.attempts.length === 0 ? (
//             <p className="text-sm text-muted-foreground">No previous attempts.</p>
//           ) : (
//             <ul className="flex flex-col divide-y rounded-lg border">
//               {assignee.attempts.map((a) => (
//                 <li key={a.n} className="flex items-center justify-between gap-2 px-3 py-2 text-sm">
//                   <span className="flex flex-col">
//                     Attempt {a.n}
//                     <span className="text-xs text-muted-foreground">{formatDateTime(a.at)}</span>
//                   </span>
//                   <span className="flex items-center gap-2">
//                     <span className="tabular-nums">{a.score}%</span>
//                     <StatusBadge tone={a.passed ? 'success' : 'danger'}>{a.passed ? 'Pass' : 'Fail'}</StatusBadge>
//                   </span>
//                 </li>
//               ))}
//             </ul>
//           )}
//         </SectionCard>
//       </div>
//     </div>
//   )
// }

// function LastAttempt({ training, assignee }: { training: Training; assignee: Assignee }) {
//   const last = assignee.attempts.at(-1)!
//   return (
//     <div className={cn('flex flex-col items-center gap-2 rounded-lg border p-4 text-center', last.passed ? 'border-success/30 bg-success/10' : 'border-destructive/30 bg-destructive/10')}>
//       <span className={cn('text-3xl font-semibold tabular-nums', last.passed ? 'text-success' : 'text-destructive')}>{last.score}%</span>
//       <span className="text-xs text-muted-foreground">
//         Last attempt · pass mark {training.passMark}%
//       </span>
//       <StatusBadge tone={last.passed ? 'success' : 'danger'}>{last.passed ? 'Pass' : 'Fail'}</StatusBadge>
//     </div>
//   )
// }

// export function ReviewPanel({ training, assignee }: { training: Training; assignee: Assignee }) {
//   const [comment, setComment] = useState('')
//   const [dialog, setDialog] = useState<'approve' | 'return' | null>(null)
//   const employee = getEmployee(assignee.employeeId)!
//   const last = assignee.attempts.at(-1)
//   const review = assignee.review
//   const canReview = assignee.status === 'Under review'

//   return (
//     <div className="grid gap-6 lg:grid-cols-3">
//       <div className="flex flex-col gap-6 lg:col-span-2">
//         <SectionCard title="Completion evidence">
//           <ul className="flex flex-col divide-y rounded-lg border">
//             <Evidence done={!!assignee.startedAt} label="Training material completed" detail={assignee.startedAt ? `Progress ${assignee.progress}%` : 'Not started'} />
//             <Evidence done={!!assignee.acknowledgedAt} label={`Read & understood — ${training.sop.id} v${training.sop.version}`} detail={assignee.acknowledgedAt ? `Signed ${formatDateTime(assignee.acknowledgedAt)}` : 'Not signed'} />
//             {training.assessmentRequired && <Evidence done={!!last?.passed} label="Assessment passed" detail={last ? `${last.score}% on attempt ${last.n} (pass mark ${training.passMark}%)` : 'Not attempted'} />}
//             {training.deliveryMode === 'Practical demonstration' && <Evidence done={assignee.status === 'Qualified' || assignee.status === 'Under review'} label="Trainer sign-off on practical" detail={`Trainer: ${training.trainer}`} />}
//           </ul>
//         </SectionCard>

//         <SectionCard title="Reviewer decision">
//           <dl className="grid gap-4 sm:grid-cols-3">
//             <Detail label="Reviewer">{review?.reviewer ?? training.approver}</Detail>
//             <Detail label="Approval status">
//               <StatusBadge tone={review?.decision === 'Approved' ? 'success' : review?.decision === 'Returned' ? 'danger' : 'warning'}>{review?.decision ?? 'Not submitted'}</StatusBadge>
//             </Detail>
//             <Detail label="Completion date">{assignee.completedAt ? formatDate(assignee.completedAt) : '—'}</Detail>
//           </dl>
//           {review?.comment && <p className="rounded-lg bg-muted/60 p-3 text-sm text-pretty">{review.comment}</p>}
//           {canReview && (
//             <div className="flex flex-col gap-3 border-t pt-4">
//               <label htmlFor="review-comment" className="text-sm font-medium">
//                 Reviewer comment
//               </label>
//               <Textarea id="review-comment" rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Comments on the completion evidence" />
//               <div className="flex flex-wrap gap-2">
//                 <Button onClick={() => setDialog('approve')}>Approve & qualify</Button>
//                 <Button variant="outline" onClick={() => setDialog('return')}>
//                   Return for retraining
//                 </Button>
//               </div>
//             </div>
//           )}
//           {!canReview && assignee.status !== 'Qualified' && <p className="text-sm text-muted-foreground">Completion review opens once the trainee has finished the training{training.assessmentRequired ? ' and passed the assessment' : ''}.</p>}
//         </SectionCard>
//       </div>

//       <SectionCard title="Qualification status" className={cn(assignee.status === 'Qualified' && 'border-success/40')}>
//         <div className="flex flex-col items-start gap-3">
//           <AssigneeStatusBadge status={assignee.status} />
//           <p className="text-sm text-pretty">
//             {assignee.status === 'Qualified'
//               ? `${employee.name} is qualified on ${training.sop.id} v${training.sop.version}.`
//               : `${employee.name} is not yet qualified on ${training.sop.id} v${training.sop.version}.`}
//           </p>
//           <dl className="grid w-full grid-cols-2 gap-3">
//             <Detail label="Qualified on">{assignee.completedAt ? formatDate(assignee.completedAt) : '—'}</Detail>
//             <Detail label="Requalify by">{assignee.qualifiedUntil ? formatDate(assignee.qualifiedUntil) : '—'}</Detail>
//           </dl>
//           <Link href="/training/matrix" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
//             View in competency matrix
//           </Link>
//         </div>
//       </SectionCard>

//       <ConfirmDialog
//         open={dialog !== null}
//         onOpenChange={(o) => !o && setDialog(null)}
//         title={dialog === 'approve' ? 'Approve and qualify' : 'Return for retraining'}
//         description={dialog === 'approve' ? `Sign to approve completion and qualify ${employee.name} on ${training.sop.id} v${training.sop.version}.` : `${employee.name} will be sent back to the training stage.`}
//         confirmLabel={dialog === 'approve' ? 'Sign & approve' : 'Return'}
//         destructive={dialog === 'return'}
//         commentLabel={dialog === 'return' ? 'Reason for return' : undefined}
//         onConfirm={() => {
//           toast.success(staticNotice(dialog === 'approve' ? 'Completion approved' : 'Returned for retraining'))
//           setDialog(null)
//         }}
//       />
//     </div>
//   )
// }

// function Evidence({ done, label, detail }: { done: boolean; label: string; detail: string }) {
//   return (
//     <li className="flex items-start gap-3 px-3 py-2.5">
//       {done ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-label="Complete" /> : <Clock className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-label="Pending" />}
//       <span className="flex flex-col">
//         <span className="text-sm">{label}</span>
//         <span className="text-xs text-muted-foreground">{detail}</span>
//       </span>
//     </li>
//   )
// }


'use client'

import { useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { Award, CheckCircle2, Clock, FileCheck2, FileText, Printer, RotateCcw, UserCheck, UserX, Users, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Textarea } from '@/components/ui/textarea'
import { ConfirmDialog } from '@/components/ilcp/confirm-dialog'
import { StatusBadge } from '@/components/ilcp/status-badge'
import { AssigneeStatusBadge, CompletionBadge, Detail, ProgressBar, SectionCard, SopRef, TrainingDue, staticNotice } from '@/components/ilcp/training/training-shared'
import { cn } from '@/lib/utils'
import { formatDate, formatDateTime } from '@/lib/format'
import {
  completionStatus,
  getEmployee,
  isAssigneeOverdue,
  needsAcknowledgement,
  needsInvitationResponse,
  poolBucketOf,
  questionsFor,
  trainingSummary,
  type Assignee,
  type Training,
} from '@/lib/training-data'

export function AssignmentPanel({ training, onSelect }: { training: Training; onSelect: (employeeId: string, tab: string) => void }) {
  const s = trainingSummary(training)
  const [batchName, setBatchName] = useState('BATCH-02')
  const [paperPrepared, setPaperPrepared] = useState(training.questionPaperPrepared)
  const [attendancePrinted, setAttendancePrinted] = useState(training.attendanceSheetGenerated)

  const acceptedForBatch = training.assignees.filter((a) => a.invitationResponse === 'Accepted')
  const skippedPool = training.assignees.filter((a) => a.status === 'Skipped' || a.invitationResponse === 'Rejected')
  const disqualifiedPool = training.assignees.filter((a) => a.status === 'Disqualified' || a.status === 'Failed')

  return (
    <div className="flex flex-col gap-6">
      <SectionCard
        title="Group Training Plan & Course Session Details"
        description={`${training.planCode} · ${training.sessionCode} (${training.sessionMode})`}
        action={
          <StatusBadge tone={training.sessionMode === 'On-Line' ? 'info' : 'warning'}>
            {training.sessionMode === 'On-Line' ? 'On-Line Flow' : 'Off-Line Flow (Connector A)'}
          </StatusBadge>
        }
      >
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Detail label="Masters Hierarchy">
            <span className="text-xs">{training.categoryName} → {training.subjectName}</span>
            <span className="text-xs text-muted-foreground">Topic: {training.topicName}</span>
          </Detail>
          <Detail label="Linked Document">
            <SopRef id={training.sop.id} version={training.sop.version} />
            <span className="text-xs text-muted-foreground">{training.sop.title}</span>
          </Detail>
          <Detail label="Training Schedule & Venue">
            <span>{training.scheduleSlot}</span>
            <span className="text-xs text-muted-foreground">{training.venueName}</span>
          </Detail>
          <Detail label="Due Date">
            <TrainingDue training={training} />
          </Detail>
          <Detail label="Trainer">{training.trainer}</Detail>
          <Detail label="Approver">{training.approver}</Detail>
          <Detail label="User Groups">{training.subGroup} ({training.groups.join(', ')})</Detail>
          <Detail label="Question Paper">{training.assessmentRequired ? `Pass mark ${training.passMark}%` : 'Not required'}</Detail>
        </dl>
        {training.notes && <p className="rounded-lg bg-muted/60 p-3 text-sm text-pretty">{training.notes}</p>}
      </SectionCard>

      {/* ON-LINE EXECUTION CONTROLS: Batch Formation -> Prepare Question Paper -> Print Attendance Sheet */}
      {training.sessionMode === 'On-Line' ? (
        <SectionCard
          title="On-Line Course Session Execution Controls"
          description="Batch Formation → Prepare Question Paper → Print Attendance Sheet → Record Attendance"
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="flex flex-col justify-between gap-3 rounded-lg border p-3">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-muted-foreground">Step 1 · Batch Formation</span>
                <span className="text-sm font-medium">{acceptedForBatch.length} Accepted Trainees in Pool</span>
                <span className="text-xs text-muted-foreground">Active batch code: {batchName}</span>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  const next = batchName === 'BATCH-02' ? 'BATCH-03' : 'BATCH-02'
                  setBatchName(next)
                  toast.success(staticNotice(`Formed ${next} from accepted invitation pool`))
                }}
              >
                <Users className="mr-1.5 size-3.5" />
                Form Batch
              </Button>
            </div>

            <div className="flex flex-col justify-between gap-3 rounded-lg border p-3">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-muted-foreground">Step 2 · Prepare Question Paper</span>
                <span className="text-sm font-medium">{paperPrepared ? 'Question Paper Ready' : 'Pending Preparation'}</span>
                <span className="text-xs text-muted-foreground">{questionsFor(training).length} questions · Pass mark {training.passMark}%</span>
              </div>
              <Button
                size="sm"
                variant={paperPrepared ? 'outline' : 'default'}
                onClick={() => {
                  setPaperPrepared(true)
                  toast.success(staticNotice('Question paper finalized and linked to session'))
                }}
              >
                <FileCheck2 className="mr-1.5 size-3.5" />
                {paperPrepared ? 'Question Paper Prepared' : 'Prepare Question Paper'}
              </Button>
            </div>

            <div className="flex flex-col justify-between gap-3 rounded-lg border p-3">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-muted-foreground">Step 3 · Attendance Sheet</span>
                <span className="text-sm font-medium">{attendancePrinted ? 'Attendance Sheet Generated' : 'Not Generated'}</span>
                <span className="text-xs text-muted-foreground">
                  {training.assignees.filter((a) => a.attendance === 'Present').length}/{acceptedForBatch.length} Present recorded
                </span>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setAttendancePrinted(true)
                  toast.success(staticNotice('Attendance sheet generated for printing & sign-off'))
                }}
              >
                <Printer className="mr-1.5 size-3.5" />
                Print Attendance Sheet
              </Button>
            </div>
          </div>
        </SectionCard>
      ) : (
        <SectionCard title="Off-Line Session Routing (Connector A)" description="This session is scheduled as Off-Line classroom/practical delivery.">
          <p className="text-sm text-muted-foreground">
            Trainees accepting the invitation are routed to Off-Line Connector A ({training.venueName}) for physical attendance and practical evaluation.
          </p>
        </SectionCard>
      )}

      {/* POOL SUMMARY */}
      <SectionCard title="Session Registration Pools & Qualification Summary">
        <div className="grid gap-4 sm:grid-cols-5">
          <Stat label="Total Invited" value={s.total} />
          <Stat label="Batch Pool (Accepted)" value={s.accepted} tone="text-primary" />
          <Stat label="Skipped (Rejected)" value={s.skipped} tone={s.skipped ? 'text-warning' : undefined} />
          <Stat label="Disqualified (Failed)" value={s.disqualified} tone={s.disqualified ? 'text-destructive' : undefined} />
          <Stat label="Certified (PASS)" value={s.completed} tone="text-success" />
        </div>
        <ProgressBar done={s.completed} total={s.total} label="Certified" />

        {(skippedPool.length > 0 || disqualifiedPool.length > 0) && (
          <div className="grid gap-3 pt-2 sm:grid-cols-2">
            <div className="rounded-lg border border-warning/30 bg-warning/5 p-3 text-xs">
              <p className="font-semibold text-warning">Available for Session Registration Under Skipped ({skippedPool.length})</p>
              <p className="mt-1 text-muted-foreground">
                {skippedPool.length
                  ? skippedPool.map((a) => getEmployee(a.employeeId)?.name).join(', ')
                  : 'None'}
              </p>
            </div>
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-xs">
              <p className="font-semibold text-destructive">Available for Session Registration Under Disqualified ({disqualifiedPool.length})</p>
              <p className="mt-1 text-muted-foreground">
                {disqualifiedPool.length
                  ? disqualifiedPool.map((a) => getEmployee(a.employeeId)?.name).join(', ')
                  : 'None'}
              </p>
            </div>
          </div>
        )}
      </SectionCard>

      {/* TRAINEES TABLE */}
      <SectionCard title="Session Invitees & Batch Roster" description="Select a trainee to respond to invitation, record attendance, answer question paper, or issue certificate.">
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <caption className="sr-only">Assigned employees</caption>
            <thead className="bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th scope="col" className="px-3 py-2 text-left font-semibold">Employee</th>
                <th scope="col" className="px-3 py-2 text-left font-semibold">Invitation</th>
                <th scope="col" className="px-3 py-2 text-left font-semibold">Batch / Pool</th>
                <th scope="col" className="px-3 py-2 text-left font-semibold">Attendance</th>
                <th scope="col" className="px-3 py-2 text-left font-semibold">Stage Status</th>
                <th scope="col" className="px-3 py-2 text-left font-semibold">Completion</th>
                <th scope="col" className="px-3 py-2 text-right font-semibold"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {training.assignees.map((a) => {
                const e = getEmployee(a.employeeId)!
                const overdue = isAssigneeOverdue(training, a)
                const tab =
                  needsInvitationResponse(a) || needsAcknowledgement(a)
                    ? 'material'
                    : a.status === 'Acknowledged' || a.status === 'Failed' || a.status === 'Disqualified'
                      ? training.assessmentRequired
                        ? 'assessment'
                        : 'review'
                      : 'review'
                return (
                  <tr key={a.employeeId} className={cn(overdue && 'bg-destructive/5')}>
                    <td className={cn('px-3 py-2.5', overdue && 'border-l-4 border-l-destructive')}>
                      <span className="flex flex-col">
                        <span className="font-medium">{e.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {e.subGroup} · {e.department}
                        </span>
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-xs">
                      <StatusBadge tone={a.invitationResponse === 'Accepted' ? 'success' : a.invitationResponse === 'Rejected' ? 'warning' : 'neutral'}>
                        {a.invitationResponse}
                      </StatusBadge>
                    </td>
                    <td className="px-3 py-2.5 text-xs">
                      <span className="font-mono">{a.batchCode ?? poolBucketOf(a)}</span>
                    </td>
                    <td className="px-3 py-2.5 text-xs">
                      {a.attendance === 'Present' ? (
                        <span className="inline-flex items-center gap-1 text-success">
                          <CheckCircle2 className="size-3.5" aria-hidden /> Present
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-muted-foreground">
                          <Clock className="size-3.5" aria-hidden /> {a.attendance}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5">
                      <AssigneeStatusBadge status={a.status} />
                    </td>
                    <td className="px-3 py-2.5">
                      <CompletionBadge status={completionStatus(training, a)} />
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <Button size="sm" variant="outline" onClick={() => onSelect(a.employeeId, tab)}>
                        Open
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  )
}

function Stat({ label, value, tone }: { label: string; value: number; tone?: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border p-3">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className={cn('text-xl font-semibold tabular-nums', tone)}>{value}</span>
    </div>
  )
}

export function MaterialPanel({ training, assignee }: { training: Training; assignee: Assignee }) {
  const [read, setRead] = useState(false)
  const [open, setOpen] = useState(false)
  const [inviteDialog, setInviteDialog] = useState<'accept' | 'reject' | null>(null)
  const [rejectReason, setRejectReason] = useState('')
  const [present, setPresent] = useState(assignee.attendance === 'Present')

  const pending = needsAcknowledgement(assignee)
  const employee = getEmployee(assignee.employeeId)!

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <SectionCard title="Linked Document & Session Material" description={`${training.material.pages} pages · about ${training.material.minutes} min`} className="lg:col-span-2">
        <div className="flex flex-col overflow-hidden rounded-lg border">
          <div className="flex items-center gap-2 border-b bg-muted/50 px-3 py-2 text-xs">
            <FileText className="size-4 text-muted-foreground" aria-hidden />
            <span className="truncate font-mono">{training.material.fileName}</span>
            <StatusBadge tone="success" className="ml-auto">Effective v{training.sop.version}</StatusBadge>
          </div>
          <div className="flex flex-col gap-3 bg-card p-6" aria-label="Document preview placeholder">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {training.categoryName} · {training.topicName} · {training.sop.id}
            </p>
            <h3 className="text-lg font-semibold text-balance">{training.sop.title}</h3>
            <ol className="flex flex-col gap-3">
              {training.material.sections.map((section) => (
                <li key={section} className="flex flex-col gap-1.5">
                  <span className="text-sm font-medium">{section}</span>
                  <span className="h-2 w-11/12 rounded bg-muted" aria-hidden />
                  <span className="h-2 w-4/5 rounded bg-muted" aria-hidden />
                </li>
              ))}
            </ol>
            <p className="pt-2 text-center text-xs text-muted-foreground">Document preview placeholder — page 1 of {training.material.pages}</p>
          </div>
        </div>
      </SectionCard>

      <div className="flex flex-col gap-6">
        {/* RESPOND COURSE SESSION INVITATION (ACCEPT / REJECT) */}
        <SectionCard title="1. Respond Course Session Invitation" className={cn(needsInvitationResponse(assignee) && 'border-primary/40')}>
          <dl className="grid grid-cols-2 gap-3">
            <Detail label="Invitation">
              <StatusBadge tone={assignee.invitationResponse === 'Accepted' ? 'success' : assignee.invitationResponse === 'Rejected' ? 'warning' : 'neutral'}>
                {assignee.invitationResponse}
              </StatusBadge>
            </Detail>
            <Detail label="Assigned Pool">{poolBucketOf(assignee)}</Detail>
          </dl>

          {assignee.invitationResponse === 'Rejected' && (
            <p className="rounded-lg bg-warning/10 p-3 text-xs text-warning">
              Rejected: {assignee.rejectReason ?? 'Moved to Available for Session Registration Under Skipped.'}
            </p>
          )}

          {needsInvitationResponse(assignee) && (
            <div className="flex flex-wrap gap-2 pt-1">
              <Button size="sm" onClick={() => setInviteDialog('accept')}>
                <UserCheck className="mr-1.5 size-3.5" />
                Accept Invitation
              </Button>
              <Button size="sm" variant="outline" onClick={() => setInviteDialog('reject')}>
                <UserX className="mr-1.5 size-3.5" />
                Reject (Skip)
              </Button>
            </div>
          )}
        </SectionCard>

        {/* RECORD ATTENDANCE */}
        <SectionCard title="2. Batch & Record Attendance">
          <dl className="grid grid-cols-2 gap-3">
            <Detail label="Batch Code">{assignee.batchCode ?? 'Pending Batch Formation'}</Detail>
            <Detail label="Attendance">{present ? 'Present' : assignee.attendance}</Detail>
          </dl>
          {assignee.invitationResponse === 'Accepted' && !present && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setPresent(true)
                toast.success(staticNotice(`Attendance marked Present for ${employee.name}`))
              }}
            >
              Record Attendance (Present)
            </Button>
          )}
        </SectionCard>

        {/* READ & UNDERSTOOD ACKNOWLEDGEMENT */}
        <SectionCard id="acknowledgement" title="3. Read & Understood Acknowledgement" className={cn(pending && 'border-primary/40')}>
          {assignee.acknowledgedAt ? (
            <p className="flex items-start gap-2 text-sm">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
              <span>
                {employee.name} acknowledged {training.sop.id} v{training.sop.version} on {formatDateTime(assignee.acknowledgedAt)}.
              </span>
            </p>
          ) : (
            <>
              <label className="flex items-start gap-2 text-sm">
                <Checkbox checked={read} onCheckedChange={(c) => setRead(Boolean(c))} className="mt-0.5" disabled={assignee.invitationResponse !== 'Accepted'} />
                <span className="text-pretty">
                  I, {employee.name}, have attended {training.sessionCode} and read & understood {training.sop.id} v{training.sop.version}.
                </span>
              </label>
              <Button disabled={!read || assignee.invitationResponse !== 'Accepted'} onClick={() => setOpen(true)}>
                Sign acknowledgement
              </Button>
            </>
          )}
        </SectionCard>
      </div>

      <ConfirmDialog
        open={inviteDialog !== null}
        onOpenChange={(o) => !o && setInviteDialog(null)}
        title={inviteDialog === 'accept' ? 'Accept Course Session Invitation' : 'Reject Course Session Invitation'}
        description={
          inviteDialog === 'accept'
            ? `${employee.name} will be added to "Available for Batch Formation" for ${training.sessionCode}.`
            : `${employee.name} will be moved to "Available for Session Registration Under Skipped".`
        }
        confirmLabel={inviteDialog === 'accept' ? 'Accept & Join Batch Pool' : 'Reject & Move to Skipped'}
        destructive={inviteDialog === 'reject'}
        commentLabel={inviteDialog === 'reject' ? 'Reason for rejecting session invitation' : undefined}
        onConfirm={() => {
          toast.success(
            staticNotice(
              inviteDialog === 'accept'
                ? 'Invitation accepted — available for Batch Formation'
                : `Invitation rejected — moved to Skipped pool${rejectReason ? `: ${rejectReason}` : ''}`,
            ),
          )
          setRejectReason('')
          setInviteDialog(null)
        }}
      />

      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Sign acknowledgement"
        description={`This applies your electronic signature to the read-and-understood record for ${training.sop.id} v${training.sop.version}.`}
        confirmLabel="Sign"
        onConfirm={() => {
          setOpen(false)
          toast.success(staticNotice('Acknowledgement signed — Question Paper unlocked'))
        }}
      />
    </div>
  )
}

export function AssessmentPanel({ training, assignee }: { training: Training; assignee: Assignee }) {
  const questions = questionsFor(training)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [checked, setChecked] = useState(false)
  if (!training.assessmentRequired) {
    return (
      <SectionCard title="Respond Question Paper">
        <p className="text-sm text-muted-foreground">This session does not require a Question Paper evaluation.</p>
      </SectionCard>
    )
  }
  const correct = questions.filter((q) => answers[q.id] === q.answer).length
  const score = Math.round((correct / questions.length) * 100)
  const passed = score >= training.passMark
  const answered = Object.keys(answers).length
  const attemptsLeft = Math.max(0, 2 - assignee.attempts.length)
  const locked = assignee.status === 'Qualified' || assignee.status === 'Under review' || needsAcknowledgement(assignee) || needsInvitationResponse(assignee)

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <SectionCard
        title="Respond Question Paper"
        description={`${questions.length} multiple-choice questions · pass mark ${training.passMark}% · PASS → Certificate / FAIL → Disqualified pool`}
        className="lg:col-span-2"
      >
        {(needsAcknowledgement(assignee) || needsInvitationResponse(assignee)) && (
          <p className="rounded-lg bg-warning/10 p-3 text-sm text-warning">Accept the session invitation, record attendance, and sign acknowledgement before answering the Question Paper.</p>
        )}
        <ol className="flex flex-col gap-5">
          {questions.map((q, qi) => (
            <li key={q.id}>
              <fieldset className="flex flex-col gap-2" disabled={locked}>
                <legend className="mb-2 text-sm font-medium text-pretty">
                  {qi + 1}. {q.prompt}
                </legend>
                {q.options.map((o, oi) => {
                  const selected = answers[q.id] === oi
                  const right = checked && oi === q.answer
                  const wrong = checked && selected && oi !== q.answer
                  return (
                    <label
                      key={o}
                      className={cn(
                        'flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
                        selected && !checked && 'border-primary bg-primary/5',
                        right && 'border-success bg-success/10',
                        wrong && 'border-destructive bg-destructive/10',
                        locked && 'cursor-not-allowed opacity-60',
                      )}
                    >
                      <input
                        type="radio"
                        name={q.id}
                        className="size-4 accent-primary"
                        checked={selected}
                        onChange={() => {
                          setChecked(false)
                          setAnswers((a) => ({ ...a, [q.id]: oi }))
                        }}
                      />
                      <span className="flex-1">{o}</span>
                      {right && <CheckCircle2 className="size-4 text-success" aria-label="Correct answer" />}
                      {wrong && <XCircle className="size-4 text-destructive" aria-label="Incorrect" />}
                    </label>
                  )
                })}
              </fieldset>
            </li>
          ))}
        </ol>
        {!locked && (
          <div className="flex flex-wrap items-center gap-3 border-t pt-4">
            <Button disabled={answered < questions.length} onClick={() => setChecked(true)}>
              Submit & Evaluate Answer Paper
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setAnswers({})
                setChecked(false)
              }}
            >
              <RotateCcw data-icon="inline-start" />
              Clear
            </Button>
            <span className="text-xs text-muted-foreground">
              {answered}/{questions.length} answered · {attemptsLeft} {attemptsLeft === 1 ? 'attempt' : 'attempts'} left
            </span>
          </div>
        )}
      </SectionCard>

      <div className="flex flex-col gap-6">
        <SectionCard title="Evaluate Answer Paper" description="PASS → Certificate · FAIL → Disqualified">
          {checked ? (
            <div className={cn('flex flex-col items-center gap-2 rounded-lg border p-4 text-center', passed ? 'border-success/30 bg-success/10' : 'border-destructive/30 bg-destructive/10')}>
              <span className={cn('text-3xl font-semibold tabular-nums', passed ? 'text-success' : 'text-destructive')}>{score}%</span>
              <span className="text-sm">
                {correct} of {questions.length} correct
              </span>
              <StatusBadge tone={passed ? 'success' : 'danger'}>{passed ? 'PASS' : 'FAIL'}</StatusBadge>
              <span className="text-xs text-muted-foreground">
                {passed
                  ? 'Eligible for Certificate issuance.'
                  : 'Moved to Available for Session Registration Under Disqualified.'}
              </span>
            </div>
          ) : assignee.attempts.length ? (
            <LastAttempt training={training} assignee={assignee} />
          ) : (
            <p className="text-sm text-muted-foreground">Answer paper not yet submitted.</p>
          )}
        </SectionCard>

        <SectionCard title="Evaluation History">
          {assignee.attempts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No previous answer papers.</p>
          ) : (
            <ul className="flex flex-col divide-y rounded-lg border">
              {assignee.attempts.map((a) => (
                <li key={a.n} className="flex items-center justify-between gap-2 px-3 py-2 text-sm">
                  <span className="flex flex-col">
                    Attempt {a.n}
                    <span className="text-xs text-muted-foreground">{formatDateTime(a.at)}</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="tabular-nums">{a.score}%</span>
                    <StatusBadge tone={a.passed ? 'success' : 'danger'}>{a.passed ? 'PASS' : 'FAIL'}</StatusBadge>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      </div>
    </div>
  )
}

function LastAttempt({ training, assignee }: { training: Training; assignee: Assignee }) {
  const last = assignee.attempts.at(-1)!
  return (
    <div className={cn('flex flex-col items-center gap-2 rounded-lg border p-4 text-center', last.passed ? 'border-success/30 bg-success/10' : 'border-destructive/30 bg-destructive/10')}>
      <span className={cn('text-3xl font-semibold tabular-nums', last.passed ? 'text-success' : 'text-destructive')}>{last.score}%</span>
      <span className="text-xs text-muted-foreground">
        Last evaluation · pass mark {training.passMark}%
      </span>
      <StatusBadge tone={last.passed ? 'success' : 'danger'}>{last.passed ? 'PASS' : 'FAIL'}</StatusBadge>
      {!last.passed && (
        <span className="text-[11px] font-medium text-destructive">Available for Session Registration Under Disqualified</span>
      )}
    </div>
  )
}

export function ReviewPanel({ training, assignee }: { training: Training; assignee: Assignee }) {
  const [comment, setComment] = useState('')
  const [dialog, setDialog] = useState<'approve' | 'return' | null>(null)
  const employee = getEmployee(assignee.employeeId)!
  const last = assignee.attempts.at(-1)
  const review = assignee.review
  const canReview = assignee.status === 'Under review'

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="flex flex-col gap-6 lg:col-span-2">
        <SectionCard title="Course Manager On-Line Evidence Checklist">
          <ul className="flex flex-col divide-y rounded-lg border">
            <Evidence done={assignee.invitationResponse === 'Accepted'} label="Course Session Invitation Accepted" detail={assignee.invitationRespondedAt ? `Accepted on ${formatDateTime(assignee.invitationRespondedAt)}` : `Status: ${assignee.invitationResponse}`} />
            <Evidence done={!!assignee.batchCode} label="Batch Formation" detail={assignee.batchCode ? `Assigned to ${assignee.batchCode}` : 'Not batched'} />
            <Evidence done={assignee.attendance === 'Present'} label="Attendance Recorded" detail={assignee.attendance === 'Present' ? 'Marked Present on Attendance Sheet' : 'Pending attendance'} />
            <Evidence done={!!assignee.acknowledgedAt} label={`Read & Understood — ${training.sop.id} v${training.sop.version}`} detail={assignee.acknowledgedAt ? `Signed ${formatDateTime(assignee.acknowledgedAt)}` : 'Not signed'} />
            {training.assessmentRequired && <Evidence done={!!last?.passed} label="Answer Paper Evaluated (PASS)" detail={last ? `${last.score}% on attempt ${last.n} (pass mark ${training.passMark}%)` : 'Not attempted'} />}
          </ul>
        </SectionCard>

        <SectionCard title="Evaluator / Reviewer Decision">
          <dl className="grid gap-4 sm:grid-cols-3">
            <Detail label="Reviewer">{review?.reviewer ?? training.approver}</Detail>
            <Detail label="Evaluation Outcome">
              <StatusBadge tone={review?.decision === 'Approved' ? 'success' : review?.decision === 'Returned' || assignee.status === 'Disqualified' ? 'danger' : 'warning'}>
                {assignee.status === 'Disqualified' ? 'FAIL (Disqualified)' : review?.decision ?? 'Pending'}
              </StatusBadge>
            </Detail>
            <Detail label="Certificate Date">{assignee.completedAt ? formatDate(assignee.completedAt) : '—'}</Detail>
          </dl>
          {review?.comment && <p className="rounded-lg bg-muted/60 p-3 text-sm text-pretty">{review.comment}</p>}
          {canReview && (
            <div className="flex flex-col gap-3 border-t pt-4">
              <label htmlFor="review-comment" className="text-sm font-medium">
                Reviewer comment
              </label>
              <Textarea id="review-comment" rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Comments on answer paper evaluation and certificate issuance" />
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => setDialog('approve')}>PASS & Issue Certificate</Button>
                <Button variant="outline" onClick={() => setDialog('return')}>
                  FAIL (Move to Disqualified Pool)
                </Button>
              </div>
            </div>
          )}
        </SectionCard>
      </div>

      <SectionCard title="Certificate & Qualification Outcome" className={cn(assignee.status === 'Qualified' && 'border-success/40')}>
        <div className="flex flex-col items-start gap-3">
          <AssigneeStatusBadge status={assignee.status} />
          {assignee.status === 'Qualified' ? (
            <div className="flex w-full flex-col gap-2 rounded-lg border border-success/30 bg-success/10 p-3 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-success">
                <Award className="size-4" /> Certificate Issued
              </span>
              <span className="font-mono text-foreground">{assignee.certificateNo ?? `CERT-${training.id}-${employee.id}`}</span>
              <span className="text-muted-foreground">{employee.name} passed evaluation for {training.courseId}.</span>
            </div>
          ) : assignee.status === 'Disqualified' || assignee.status === 'Failed' ? (
            <div className="flex w-full flex-col gap-1.5 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs">
              <span className="font-semibold text-destructive">FAIL — Disqualified Pool</span>
              <span className="text-muted-foreground">Available for Session Registration Under Disqualified.</span>
            </div>
          ) : (
            <p className="text-sm text-pretty">
              {employee.name} has not yet completed evaluation for {training.sop.id} v{training.sop.version}.
            </p>
          )}
          <dl className="grid w-full grid-cols-2 gap-3">
            <Detail label="Issued on">{assignee.completedAt ? formatDate(assignee.completedAt) : '—'}</Detail>
            <Detail label="Valid until">{assignee.qualifiedUntil ? formatDate(assignee.qualifiedUntil) : '—'}</Detail>
          </dl>
          <Link href="/training/matrix" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
            View in competency matrix
          </Link>
        </div>
      </SectionCard>

      <ConfirmDialog
        open={dialog !== null}
        onOpenChange={(o) => !o && setDialog(null)}
        title={dialog === 'approve' ? 'PASS Evaluation & Issue Certificate' : 'FAIL Evaluation — Move to Disqualified'}
        description={
          dialog === 'approve'
            ? `Sign to record PASS and issue training Certificate to ${employee.name} for ${training.sop.id} v${training.sop.version}.`
            : `${employee.name} will be placed in "Available for Session Registration Under Disqualified".`
        }
        confirmLabel={dialog === 'approve' ? 'Sign & Issue Certificate' : 'Mark FAIL & Disqualify'}
        destructive={dialog === 'return'}
        commentLabel={dialog === 'return' ? 'Evaluation remarks' : undefined}
        onConfirm={() => {
          toast.success(
            staticNotice(
              dialog === 'approve'
                ? 'PASS recorded — Certificate issued'
                : 'FAIL recorded — moved to Disqualified registration pool',
            ),
          )
          setDialog(null)
        }}
      />
    </div>
  )
}

function Evidence({ done, label, detail }: { done: boolean; label: string; detail: string }) {
  return (
    <li className="flex items-start gap-3 px-3 py-2.5">
      {done ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-label="Complete" /> : <Clock className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-label="Pending" />}
      <span className="flex flex-col">
        <span className="text-sm">{label}</span>
        <span className="text-xs text-muted-foreground">{detail}</span>
      </span>
    </li>
  )
}