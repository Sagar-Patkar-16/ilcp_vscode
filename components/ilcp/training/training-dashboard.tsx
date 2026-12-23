// import Link from 'next/link'
// import { AlertTriangle, ArrowRight, BookOpenCheck, ClipboardList, FileSignature, GraduationCap, ListChecks, Plus } from 'lucide-react'
// import { Button } from '@/components/ui/button'
// import { PageHeader } from '@/components/ilcp/page-header'
// import { DemoNotice } from '@/components/ilcp/demo-notice'
// import { CompletionBadge, SectionCard, TrainingDue, TrainingSubnav } from '@/components/ilcp/training/training-shared'
// import { TRAINING_STAGES, TRAINING_SOPS, assignmentRows, competencyCell, completionStatus, employees, isAssigneeOverdue, stageOf, trainingMetrics } from '@/lib/training-data'

// const flow = [
//   { label: 'Training dashboard', href: '/training' },
//   { label: 'Training register', href: '/training/register' },
//   { label: 'Create assignment', href: '/training/new' },
//   { label: 'Select employee / SOP', href: '/training/new#assignees' },
//   { label: 'Assignment details', href: '/training/TRN-26-041' },
//   { label: 'Training material', href: '/training/TRN-26-041?tab=material&employee=EMP-1004' },
//   { label: 'Acknowledgement', href: '/training/TRN-26-041?tab=material&employee=EMP-1004#acknowledgement' },
//   { label: 'Assessment', href: '/training/TRN-26-041?tab=assessment&employee=EMP-1001' },
//   { label: 'Completion review', href: '/training/TRN-26-041?tab=review&employee=EMP-1002' },
//   { label: 'Qualification status', href: '/training/TRN-26-041?tab=review&employee=EMP-1010' },
//   { label: 'Competency matrix', href: '/training/matrix' },
// ]

// export function TrainingDashboard() {
//   const m = trainingMetrics()
//   const kpis = [
//     { label: 'Assigned (open)', value: m.assigned, icon: ClipboardList, href: '/training/register?view=open' },
//     { label: 'Completed', value: m.completed, icon: GraduationCap, href: '/training/register?view=completed' },
//     { label: 'Overdue', value: m.overdue, icon: AlertTriangle, href: '/training/register?view=overdue', tone: 'text-destructive' },
//     { label: 'Pending acknowledgements', value: m.pendingAck, icon: FileSignature, href: '/training/register?view=acknowledgement', tone: 'text-warning' },
//     { label: 'Assessments due', value: m.assessmentsDue, icon: ListChecks, href: '/training/register?view=assessment' },
//     { label: 'Awaiting review', value: m.underReview, icon: BookOpenCheck, href: '/training/register?view=review' },
//   ]
//   const rows = assignmentRows()
//   const overdue = rows.filter((r) => isAssigneeOverdue(r.training, r.assignee)).sort((a, b) => a.training.dueDate.localeCompare(b.training.dueDate))
//   const stageCounts = TRAINING_STAGES.map((stage, i) => ({ stage, count: rows.filter((r) => Math.min(stageOf(r.assignee), 3) === i && r.assignee.status !== 'Qualified').length }))
//   const qualifiedCount = rows.filter((r) => r.assignee.status === 'Qualified').length
//   const maxStage = Math.max(1, qualifiedCount, ...stageCounts.map((s) => s.count))
//   const sopCoverage = TRAINING_SOPS.map((s) => {
//     const cells = employees.map((e) => competencyCell(e.id, s.id)).filter((c) => c.status !== 'Not assigned')
//     const q = cells.filter((c) => c.status === 'Qualified').length
//     return { sop: s, qualified: q, required: cells.length, percent: Math.round((q / Math.max(1, cells.length)) * 100) }
//   })

//   return (
//     <>
//       <PageHeader
//         breadcrumbs={[{ label: 'Training management' }]}
//         eyebrow="People & competency"
//         title="Training management"
//         description="Assign SOP-linked training, capture read-and-understood acknowledgements, assess understanding and qualify staff."
//         actions={
//           <>
//             <Button variant="outline" render={<Link href="/training/matrix" />} nativeButton={false}>
//               Competency matrix
//             </Button>
//             <Button render={<Link href="/training/new" />} nativeButton={false}>
//               <Plus data-icon="inline-start" />
//               Assign training
//             </Button>
//           </>
//         }
//       />
//       <TrainingSubnav />
//       <div className="flex flex-col gap-6">
//         <DemoNotice>Static design preview on mock records. No learning platform, quiz engine or notifications are connected.</DemoNotice>

//         <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
//           {kpis.map((k) => (
//             <li key={k.label}>
//               <Link href={k.href} className="flex h-full flex-col gap-2 rounded-xl border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-accent/40">
//                 <span className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
//                   {k.label}
//                   <k.icon className="size-4" aria-hidden />
//                 </span>
//                 <span className={`text-2xl font-semibold tabular-nums ${k.tone ?? 'text-foreground'}`}>{k.value}</span>
//               </Link>
//             </li>
//           ))}
//         </ul>

//         <div className="grid gap-6 lg:grid-cols-3">
//           <SectionCard title="Competency coverage" description="Qualified ÷ required SOP competencies across all employees (mock data)." className="lg:col-span-1">
//             <div className="flex items-center gap-4">
//               <CoverageRing percent={m.coverage.percent} />
//               <dl className="flex flex-col gap-1 text-sm">
//                 <div className="flex gap-2">
//                   <dt className="text-muted-foreground">Qualified</dt>
//                   <dd className="font-medium tabular-nums">{m.coverage.qualified}</dd>
//                 </div>
//                 <div className="flex gap-2">
//                   <dt className="text-muted-foreground">Required</dt>
//                   <dd className="font-medium tabular-nums">{m.coverage.required}</dd>
//                 </div>
//                 <div className="flex gap-2">
//                   <dt className="text-muted-foreground">Expired</dt>
//                   <dd className="font-medium tabular-nums text-destructive">{m.expired}</dd>
//                 </div>
//               </dl>
//             </div>
//             <ul className="flex flex-col gap-2.5">
//               {sopCoverage.map((s) => (
//                 <li key={s.sop.id} className="flex flex-col gap-1">
//                   <span className="flex justify-between gap-2 text-xs">
//                     <span className="truncate">
//                       <span className="font-mono">{s.sop.id}</span> <span className="text-muted-foreground">{s.sop.title}</span>
//                     </span>
//                     <span className="shrink-0 tabular-nums text-muted-foreground">
//                       {s.qualified}/{s.required}
//                     </span>
//                   </span>
//                   <span className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
//                     <span className={`block h-full rounded-full ${s.percent >= 80 ? 'bg-success' : s.percent >= 50 ? 'bg-warning' : 'bg-destructive'}`} style={{ width: `${s.percent}%` }} />
//                   </span>
//                 </li>
//               ))}
//             </ul>
//             <Link href="/training/matrix" className="inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline">
//               Open competency matrix
//               <ArrowRight className="size-3.5" aria-hidden />
//             </Link>
//           </SectionCard>

//           <SectionCard title="Overdue training" description="Assignments past their due date that are not yet completed or under review." className="lg:col-span-2">
//             {overdue.length === 0 ? (
//               <p className="text-sm text-muted-foreground">No overdue training.</p>
//             ) : (
//               <ul className="flex flex-col divide-y rounded-lg border border-destructive/30">
//                 {overdue.map((r) => (
//                   <li key={r.key} className="flex flex-wrap items-center gap-3 border-l-4 border-l-destructive p-3">
//                     <div className="flex min-w-0 flex-1 flex-col">
//                       <Link href={`/training/${r.training.id}?employee=${r.employee.id}&tab=material`} className="truncate text-sm font-medium hover:underline">
//                         {r.employee.name} · {r.training.title}
//                       </Link>
//                       <span className="text-xs text-muted-foreground">
//                         <span className="font-mono">{r.training.id}</span> · {r.employee.department} · {r.assignee.status}
//                       </span>
//                     </div>
//                     <TrainingDue training={r.training} assignee={r.assignee} />
//                     <CompletionBadge status={completionStatus(r.training, r.assignee)} />
//                   </li>
//                 ))}
//               </ul>
//             )}

//             <div className="flex flex-col gap-3 pt-2">
//               <h3 className="text-xs font-semibold text-muted-foreground">Open assignments by workflow stage</h3>
//               <ul className="grid gap-2 sm:grid-cols-5">
//                 {[...stageCounts, { stage: 'Qualified', count: qualifiedCount }].map((s) => (
//                   <li key={s.stage} className="flex flex-col gap-1.5 rounded-lg border p-3">
//                     <span className="text-xs text-muted-foreground">{s.stage === 'Qualification' ? 'Completion review' : s.stage}</span>
//                     <span className="text-lg font-semibold tabular-nums">{s.count}</span>
//                     <span className="h-1 rounded-full bg-muted" aria-hidden>
//                       <span className={`block h-full rounded-full ${s.stage === 'Qualified' ? 'bg-success' : 'bg-primary'}`} style={{ width: `${(s.count / maxStage) * 100}%` }} />
//                     </span>
//                   </li>
//                 ))}
//               </ul>
//             </div>
//           </SectionCard>
//         </div>

//         <SectionCard title="Training flow" description="Walk through each screen of the training workflow: Assignment → Training → Assessment → Qualification.">
//           <ol className="flex flex-wrap gap-2">
//             {flow.map((step, i) => (
//               <li key={step.label}>
//                 <Link href={step.href} className="inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition-colors hover:border-primary/40 hover:bg-accent/40">
//                   <span className="flex size-5 items-center justify-center rounded-full bg-muted text-[11px] font-medium tabular-nums">{i + 1}</span>
//                   {step.label}
//                 </Link>
//               </li>
//             ))}
//           </ol>
//         </SectionCard>
//       </div>
//     </>
//   )
// }

// function CoverageRing({ percent }: { percent: number }) {
//   const r = 15.9155
//   const tone = percent >= 80 ? 'text-success' : percent >= 60 ? 'text-warning' : 'text-destructive'
//   return (
//     <svg viewBox="0 0 36 36" className="size-20 shrink-0" role="img" aria-label={`Competency coverage ${percent}%`}>
//       <circle cx="18" cy="18" r={r} fill="none" className="stroke-muted" strokeWidth="3.5" />
//       <circle cx="18" cy="18" r={r} fill="none" className={`stroke-current ${tone}`} strokeWidth="3.5" strokeDasharray={`${percent} 100`} strokeLinecap="round" transform="rotate(-90 18 18)" />
//       <text x="18" y="21" textAnchor="middle" className="fill-foreground text-[8px] font-semibold">
//         {percent}%
//       </text>
//     </svg>
//   )
// }



// import Link from 'next/link'
// import { AlertTriangle, ArrowRight, BookOpenCheck, ClipboardList, FileSignature, GraduationCap, ListChecks, Plus, UserCheck, UserX } from 'lucide-react'
// import { Button } from '@/components/ui/button'
// import { PageHeader } from '@/components/ilcp/page-header'
// import { DemoNotice } from '@/components/ilcp/demo-notice'
// import { CompletionBadge, SectionCard, TrainingDue, TrainingSubnav } from '@/components/ilcp/training/training-shared'
// import { COURSE_FLOW_STAGES, TRAINING_SOPS, assignmentRows, competencyCell, completionStatus, employees, isAssigneeOverdue, stageOf, trainingMetrics } from '@/lib/training-data'

// const flow = [
//   { label: '1. Masters & Document Link', href: '/training/new' },
//   { label: '2. User Groups & Sub Group', href: '/training/new#assignees' },
//   { label: '3. Group Training Plan', href: '/training/new' },
//   { label: '4. Course Session (On-Line / Off-Line)', href: '/training/TRN-26-041' },
//   { label: '5. Respond Invitation (Accept / Reject)', href: '/training/TRN-26-041?tab=material&employee=EMP-1006' },
//   { label: '6. Batch Formation', href: '/training/TRN-26-041?tab=material&employee=EMP-1004' },
//   { label: '7. Question Paper & Attendance Sheet', href: '/training/TRN-26-041' },
//   { label: '8. Respond Question Paper', href: '/training/TRN-26-041?tab=assessment&employee=EMP-1001' },
//   { label: '9. Evaluate Answer Paper (PASS / FAIL)', href: '/training/TRN-26-041?tab=review&employee=EMP-1002' },
//   { label: '10. Certificate / Disqualified Pool', href: '/training/TRN-26-041?tab=review&employee=EMP-1010' },
//   { label: '11. Competency Matrix', href: '/training/matrix' },
// ]

// export function TrainingDashboard() {
//   const m = trainingMetrics()
//   const kpis = [
//     { label: 'Active sessions (open)', value: m.assigned, icon: ClipboardList, href: '/training/register?view=open' },
//     { label: 'Certified (PASS)', value: m.completed, icon: GraduationCap, href: '/training/register?view=completed' },
//     { label: 'Overdue', value: m.overdue, icon: AlertTriangle, href: '/training/register?view=overdue', tone: 'text-destructive' },
//     { label: 'Pending invitations', value: m.pendingInvites, icon: UserCheck, href: '/training/register?view=invited', tone: 'text-warning' },
//     { label: 'Question papers due', value: m.assessmentsDue, icon: ListChecks, href: '/training/register?view=assessment' },
//     { label: 'Skipped / Disqualified', value: m.skippedPool + m.disqualifiedPool, icon: UserX, href: '/training/register?view=disqualified', tone: 'text-destructive' },
//   ]
//   const rows = assignmentRows()
//   const overdue = rows.filter((r) => isAssigneeOverdue(r.training, r.assignee)).sort((a, b) => a.training.dueDate.localeCompare(b.training.dueDate))
//   const stageCounts = COURSE_FLOW_STAGES.slice(0, 4).map((stage, i) => ({
//     stage,
//     count: rows.filter((r) => Math.min(stageOf(r.assignee), 3) === i && r.assignee.status !== 'Qualified').length,
//   }))
//   const qualifiedCount = rows.filter((r) => r.assignee.status === 'Qualified').length
//   const maxStage = Math.max(1, qualifiedCount, ...stageCounts.map((s) => s.count))
//   const sopCoverage = TRAINING_SOPS.map((s) => {
//     const cells = employees.map((e) => competencyCell(e.id, s.id)).filter((c) => c.status !== 'Not assigned')
//     const q = cells.filter((c) => c.status === 'Qualified').length
//     return { sop: s, qualified: q, required: cells.length, percent: Math.round((q / Math.max(1, cells.length)) * 100) }
//   })

//   return (
//     <>
//       <PageHeader
//         breadcrumbs={[{ label: 'Training management' }]}
//         eyebrow="Course Manager On-Line Flow"
//         title="Training management"
//         description="Manage Masters, User Groups, Group Training Plans, On-Line/Off-Line Course Sessions, Invitation Responses, Question Papers, and Certificates."
//         actions={
//           <>
//             <Button variant="outline" render={<Link href="/training/matrix" />} nativeButton={false}>
//               Competency matrix
//             </Button>
//             <Button render={<Link href="/training/new" />} nativeButton={false}>
//               <Plus data-icon="inline-start" />
//               New Group Plan
//             </Button>
//           </>
//         }
//       />
//       <TrainingSubnav />
//       <div className="flex flex-col gap-6">
//         <DemoNotice>Course Manager On-Line Flow preview. Tracks Accept/Reject pools, Batch Formation, Attendance, Question Paper evaluation, and Certificates.</DemoNotice>

//         <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
//           {kpis.map((k) => (
//             <li key={k.label}>
//               <Link href={k.href} className="flex h-full flex-col gap-2 rounded-xl border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-accent/40">
//                 <span className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
//                   {k.label}
//                   <k.icon className="size-4" aria-hidden />
//                 </span>
//                 <span className={`text-2xl font-semibold tabular-nums ${k.tone ?? 'text-foreground'}`}>{k.value}</span>
//               </Link>
//             </li>
//           ))}
//         </ul>

//         <div className="grid gap-6 lg:grid-cols-3">
//           <SectionCard title="Competency coverage" description="Certified ÷ required Document/SOP competencies across User Groups." className="lg:col-span-1">
//             <div className="flex items-center gap-4">
//               <CoverageRing percent={m.coverage.percent} />
//               <dl className="flex flex-col gap-1 text-sm">
//                 <div className="flex gap-2">
//                   <dt className="text-muted-foreground">Certified</dt>
//                   <dd className="font-medium tabular-nums">{m.coverage.qualified}</dd>
//                 </div>
//                 <div className="flex gap-2">
//                   <dt className="text-muted-foreground">Required</dt>
//                   <dd className="font-medium tabular-nums">{m.coverage.required}</dd>
//                 </div>
//                 <div className="flex gap-2">
//                   <dt className="text-muted-foreground">Skipped pool</dt>
//                   <dd className="font-medium tabular-nums text-warning">{m.skippedPool}</dd>
//                 </div>
//                 <div className="flex gap-2">
//                   <dt className="text-muted-foreground">Disqualified pool</dt>
//                   <dd className="font-medium tabular-nums text-destructive">{m.disqualifiedPool}</dd>
//                 </div>
//               </dl>
//             </div>
//             <ul className="flex flex-col gap-2.5">
//               {sopCoverage.map((s) => (
//                 <li key={s.sop.id} className="flex flex-col gap-1">
//                   <span className="flex justify-between gap-2 text-xs">
//                     <span className="truncate">
//                       <span className="font-mono">{s.sop.id}</span> <span className="text-muted-foreground">{s.sop.title}</span>
//                     </span>
//                     <span className="shrink-0 tabular-nums text-muted-foreground">
//                       {s.qualified}/{s.required}
//                     </span>
//                   </span>
//                   <span className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
//                     <span className={`block h-full rounded-full ${s.percent >= 80 ? 'bg-success' : s.percent >= 50 ? 'bg-warning' : 'bg-destructive'}`} style={{ width: `${s.percent}%` }} />
//                   </span>
//                 </li>
//               ))}
//             </ul>
//             <Link href="/training/matrix" className="inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline">
//               Open competency matrix
//               <ArrowRight className="size-3.5" aria-hidden />
//             </Link>
//           </SectionCard>

//           <SectionCard title="Overdue course sessions" description="Trainees past due date who are not yet certified or under evaluation." className="lg:col-span-2">
//             {overdue.length === 0 ? (
//               <p className="text-sm text-muted-foreground">No overdue course sessions.</p>
//             ) : (
//               <ul className="flex flex-col divide-y rounded-lg border border-destructive/30">
//                 {overdue.map((r) => (
//                   <li key={r.key} className="flex flex-wrap items-center gap-3 border-l-4 border-l-destructive p-3">
//                     <div className="flex min-w-0 flex-1 flex-col">
//                       <Link href={`/training/${r.training.id}?employee=${r.employee.id}&tab=material`} className="truncate text-sm font-medium hover:underline">
//                         {r.employee.name} · {r.training.title}
//                       </Link>
//                       <span className="text-xs text-muted-foreground">
//                         <span className="font-mono">{r.training.sessionCode}</span> ({r.training.sessionMode}) · {r.employee.subGroup} · {r.assignee.status}
//                       </span>
//                     </div>
//                     <TrainingDue training={r.training} assignee={r.assignee} />
//                     <CompletionBadge status={completionStatus(r.training, r.assignee)} />
//                   </li>
//                 ))}
//               </ul>
//             )}

//             <div className="flex flex-col gap-3 pt-2">
//               <h3 className="text-xs font-semibold text-muted-foreground">Trainees by Course Manager On-Line Flow stage</h3>
//               <ul className="grid gap-2 sm:grid-cols-5">
//                 {[...stageCounts, { stage: 'Certified (PASS)', count: qualifiedCount }].map((s) => (
//                   <li key={s.stage} className="flex flex-col gap-1.5 rounded-lg border p-3">
//                     <span className="text-xs text-muted-foreground">{s.stage}</span>
//                     <span className="text-lg font-semibold tabular-nums">{s.count}</span>
//                     <span className="h-1 rounded-full bg-muted" aria-hidden>
//                       <span className={`block h-full rounded-full ${s.stage === 'Certified (PASS)' ? 'bg-success' : 'bg-primary'}`} style={{ width: `${(s.count / maxStage) * 100}%` }} />
//                     </span>
//                   </li>
//                 ))}
//               </ul>
//             </div>
//           </SectionCard>
//         </div>

//         <SectionCard title="Course Manager On-Line Flow" description="Step-by-step navigation across Masters, User Groups, Group Training Plan, Session Invitations, Batching, Question Paper, and Certificates.">
//           <ol className="flex flex-wrap gap-2">
//             {flow.map((step) => (
//               <li key={step.label}>
//                 <Link href={step.href} className="inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition-colors hover:border-primary/40 hover:bg-accent/40">
//                   {step.label}
//                 </Link>
//               </li>
//             ))}
//           </ol>
//         </SectionCard>
//       </div>
//     </>
//   )
// }

// function CoverageRing({ percent }: { percent: number }) {
//   const r = 15.9155
//   const tone = percent >= 80 ? 'text-success' : percent >= 60 ? 'text-warning' : 'text-destructive'
//   return (
//     <svg viewBox="0 0 36 36" className="size-20 shrink-0" role="img" aria-label={`Competency coverage ${percent}%`}>
//       <circle cx="18" cy="18" r={r} fill="none" className="stroke-muted" strokeWidth="3.5" />
//       <circle cx="18" cy="18" r={r} fill="none" className={`stroke-current ${tone}`} strokeWidth="3.5" strokeDasharray={`${percent} 100`} strokeLinecap="round" transform="rotate(-90 18 18)" />
//       <text x="18" y="21" textAnchor="middle" className="fill-foreground text-[8px] font-semibold">
//         {percent}%
//       </text>
//     </svg>
//   )
// }


'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { AlertTriangle, ArrowRight, Award, CheckCircle2, ClipboardList, Clock, FileText, GraduationCap, ListChecks, Play, Plus, UserCheck, UserX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { StatusBadge } from '@/components/ilcp/status-badge'
import { CompletionBadge, SectionCard, TrainingDue, TrainingSubnav } from '@/components/ilcp/training/training-shared'
import { cn } from '@/lib/utils'
import { formatDate } from '@/lib/format'
import {
  COURSE_FLOW_STAGES,
  TRAINING_SOPS,
  assignmentRows,
  competencyCell,
  completionStatus,
  employees,
  getMyWorkTasks,
  isAssigneeOverdue,
  stageOf,
  trainingMetrics,
  updateMyWorkTaskResult,
  type MyWorkTrainingTask,
} from '@/lib/training-data'

export function TrainingDashboard() {
  const m = trainingMetrics()
  const [myTasks, setMyTasks] = useState<MyWorkTrainingTask[]>([])
  const [activeTask, setActiveTask] = useState<MyWorkTrainingTask | null>(null)
  const [secondsLeft, setSecondsLeft] = useState(0)
  const [phase, setPhase] = useState<'idle' | 'reading' | 'quiz' | 'result'>('idle')
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [evalResult, setEvalResult] = useState<{ score: number; passed: boolean; certNo?: string } | null>(null)

  useEffect(() => {
    setMyTasks(getMyWorkTasks())
  }, [])

  useEffect(() => {
    if (phase !== 'reading') return
    if (secondsLeft <= 0) {
      setPhase('quiz')
      toast.success('SOP reading timer completed — Questionnaire is now open!')
      return
    }
    const t = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000)
    return () => window.clearTimeout(t)
  }, [phase, secondsLeft])

  const startTraining = (task: MyWorkTrainingTask) => {
    setActiveTask(task)
    setAnswers({})
    setEvalResult(null)
    setSecondsLeft(task.readingTimerSeconds)
    setPhase('reading')
  }

  const submitQuestionnaire = () => {
    if (!activeTask) return
    const qs = activeTask.questions
    const correct = qs.filter((q) => answers[q.id] === q.answer).length
    const score = Math.round((correct / Math.max(1, qs.length)) * 100)
    const passed = score > 80
    const certNo = passed ? `CERT-${activeTask.sopNumber}-${Date.now().toString().slice(-4)}` : undefined

    updateMyWorkTaskResult(activeTask.id, {
      status: passed ? 'Completed' : 'Needs Review',
      score,
      certificateNo: certNo,
      completedAt: new Date().toISOString(),
    })
    setMyTasks(getMyWorkTasks())
    setEvalResult({ score, passed, certNo })
    setPhase('result')
    toast.success(passed ? `Auto-Evaluated: ${score}% — Training Certificate Card Issued!` : `Auto-Evaluated: ${score}% (≤ 80%)`)
  }

  const kpis = [
    { label: 'Active sessions (open)', value: m.assigned, icon: ClipboardList, href: '/training/register?view=open' },
    { label: 'Certified (PASS)', value: m.completed, icon: GraduationCap, href: '/training/register?view=completed' },
    { label: 'Overdue', value: m.overdue, icon: AlertTriangle, href: '/training/register?view=overdue', tone: 'text-destructive' },
    { label: 'Pending invitations', value: m.pendingInvites, icon: UserCheck, href: '/training/register?view=invited', tone: 'text-warning' },
    { label: 'Question papers due', value: m.assessmentsDue, icon: ListChecks, href: '/training/register?view=assessment' },
    { label: 'Skipped / Disqualified', value: m.skippedPool + m.disqualifiedPool, icon: UserX, href: '/training/register?view=disqualified', tone: 'text-destructive' },
  ]

  const rows = assignmentRows()
  const overdue = rows.filter((r) => isAssigneeOverdue(r.training, r.assignee)).sort((a, b) => a.training.dueDate.localeCompare(b.training.dueDate))
  const stageCounts = COURSE_FLOW_STAGES.slice(0, 4).map((stage, i) => ({
    stage,
    count: rows.filter((r) => Math.min(stageOf(r.assignee), 3) === i && r.assignee.status !== 'Qualified').length,
  }))
  const qualifiedCount = rows.filter((r) => r.assignee.status === 'Qualified').length
  const maxStage = Math.max(1, qualifiedCount, ...stageCounts.map((s) => s.count))
  const sopCoverage = TRAINING_SOPS.map((s) => {
    const cells = employees.map((e) => competencyCell(e.id, s.id)).filter((c) => c.status !== 'Not assigned')
    const q = cells.filter((c) => c.status === 'Qualified').length
    return { sop: s, qualified: q, required: cells.length, percent: Math.round((q / Math.max(1, cells.length)) * 100) }
  })

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Training management' }]}
        eyebrow="Course Manager On-Line Flow"
        title="Training management"
        description="Manage Masters, Group Training Plans, SOP Reading Timers, Questionnaires, and Employee My Work training tasks."
        actions={
          <>
            <Button variant="outline" render={<Link href="/training/matrix" />} nativeButton={false}>
              Competency matrix
            </Button>
            <Button render={<Link href="/training/new" />} nativeButton={false}>
              <Plus data-icon="inline-start" />
              New Group Plan
            </Button>
          </>
        }
      />
      <TrainingSubnav />
      <div className="flex flex-col gap-6">
        <DemoNotice>Includes QA &amp; Employee My Work training tasks with automatic SOP reading timer, auto-opened questionnaire, and automatic &gt;80% Certificate Card generation.</DemoNotice>

        {/* MY WORK SECTION IN TRAINING MANAGEMENT */}
        <SectionCard
          title="My Work — Assigned Training Tasks"
          description="Published department trainings and dummy QA training tasks. Start training to begin the automatic SOP reading timer."
        >
          <div className="flex flex-col divide-y rounded-lg border">
            {myTasks.map((task) => (
              <div key={task.id} className="flex flex-wrap items-center justify-between gap-3 p-3 text-sm">
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-primary">{task.sopNumber}</span>
                    <span className="font-medium">{task.sopTitle}</span>
                    <StatusBadge tone={task.status === 'Completed' ? 'success' : task.status === 'Needs Review' ? 'danger' : 'warning'}>{task.status}</StatusBadge>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    Dept: {task.department} · Assigned to: {task.assignedTo} · Timer: {task.readingTimerSeconds}s · Due: {formatDate(task.dueDate)}
                    {task.score !== undefined && ` · Score: ${task.score}%`}
                    {task.certificateNo && ` · Cert: ${task.certificateNo}`}
                  </span>
                </div>
                <Button size="sm" variant={task.status === 'Completed' ? 'outline' : 'default'} onClick={() => startTraining(task)}>
                  <Play className="mr-1.5 size-3.5" />
                  {task.status === 'Completed' ? 'Retake / View' : 'Start Training'}
                </Button>
              </div>
            ))}
          </div>

          {/* ACTIVE TRAINING RUNNER: TIMER -> QUESTIONNAIRE -> CERTIFICATE CARD */}
          {activeTask && phase !== 'idle' && (
            <div className="mt-2 flex flex-col gap-4 rounded-xl border-2 border-primary/30 bg-muted/20 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                <div>
                  <span className="font-mono text-xs text-primary">{activeTask.sopNumber} v{activeTask.sopVersion}</span>
                  <h3 className="text-base font-semibold">{activeTask.sopTitle}</h3>
                </div>
                {phase === 'reading' && (
                  <div className="flex items-center gap-2">
                    <StatusBadge tone="warning">
                      <Clock className="mr-1 size-3.5" />
                      Reading Timer: {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}
                    </StatusBadge>
                    <Button size="sm" variant="ghost" onClick={() => setSecondsLeft(0)}>
                      Skip Timer (Demo)
                    </Button>
                  </div>
                )}
              </div>

              {phase === 'reading' && (
                <div className="flex flex-col gap-3 rounded-lg border bg-card p-5 text-sm">
                  <div className="flex items-center gap-2 font-medium">
                    <FileText className="size-4 text-primary" />
                    Controlled SOP Document Preview — Please read carefully until the timer ends
                  </div>
                  <p className="text-muted-foreground">
                    1. Purpose &amp; Scope: Defines the mandatory GMP procedure for {activeTask.sopTitle} across {activeTask.department}.
                  </p>
                  <p className="text-muted-foreground">
                    2. Responsibilities: All assigned personnel must follow the effective version and report any deviation immediately to QA.
                  </p>
                  <p className="text-xs text-muted-foreground">The questionnaire will open automatically as soon as the reading timer reaches 0:00.</p>
                </div>
              )}

              {phase === 'quiz' && (
                <div className="flex flex-col gap-4">
                  <p className="text-sm font-medium text-foreground">
                    Questionnaire Unlocked — Answer all questions and submit for automatic system evaluation (&gt; 80% required for Certificate Card).
                  </p>
                  <ol className="flex flex-col gap-4">
                    {activeTask.questions.map((q, qi) => (
                      <li key={q.id} className="flex flex-col gap-2 rounded-lg border bg-card p-4">
                        <span className="text-sm font-medium">
                          {qi + 1}. {q.prompt}
                        </span>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {q.options.map((opt, oi) => (
                            <label
                              key={oi}
                              className={cn(
                                'flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm',
                                answers[q.id] === oi && 'border-primary bg-primary/5',
                              )}
                            >
                              <input
                                type="radio"
                                name={`mw-${q.id}`}
                                checked={answers[q.id] === oi}
                                onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                                className="size-4 accent-primary"
                              />
                              <span>{opt}</span>
                            </label>
                          ))}
                        </div>
                      </li>
                    ))}
                  </ol>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setPhase('idle')}>
                      Cancel
                    </Button>
                    <Button disabled={Object.keys(answers).length < activeTask.questions.length} onClick={submitQuestionnaire}>
                      Submit Training
                    </Button>
                  </div>
                </div>
              )}

              {phase === 'result' && evalResult && (
                <div className="flex flex-col gap-4">
                  {evalResult.passed ? (
                    <div className="flex flex-col gap-3 rounded-xl border-2 border-success/40 bg-success/10 p-6">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-2 text-base font-semibold text-success">
                          <Award className="size-5" />
                          Training Certificate Card
                        </span>
                        <StatusBadge tone="success">PASS · {evalResult.score}%</StatusBadge>
                      </div>
                      <p className="text-sm text-foreground">
                        This certifies that <strong>{activeTask.assignedTo}</strong> ({activeTask.department}) has successfully completed SOP reading and passed the automated evaluation for{' '}
                        <strong>
                          {activeTask.sopNumber} v{activeTask.sopVersion} — {activeTask.sopTitle}
                        </strong>
                        .
                      </p>
                      <dl className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                        <div>
                          <dt className="text-muted-foreground">Certificate No.</dt>
                          <dd className="font-mono font-semibold">{evalResult.certNo}</dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Evaluation Score</dt>
                          <dd className="font-semibold text-success">{evalResult.score}% (&gt; 80%)</dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Issued On</dt>
                          <dd className="font-semibold">{formatDate(new Date().toISOString())}</dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Evaluation Mode</dt>
                          <dd className="font-semibold">Automatic (System)</dd>
                        </div>
                      </dl>
                      <div className="flex justify-end gap-2 pt-2">
                        <Button size="sm" variant="outline" onClick={() => window.print()}>
                          Print Certificate Card
                        </Button>
                        <Button size="sm" onClick={() => setPhase('idle')}>
                          <CheckCircle2 className="mr-1.5 size-3.5" />
                          Done
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-5 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-destructive">Automatic Evaluation: {evalResult.score}% (Does not exceed 80%)</span>
                        <StatusBadge tone="danger">Not Certified</StatusBadge>
                      </div>
                      <p className="text-xs text-muted-foreground">Score must be greater than 80% to generate the Training Certificate Card. Pending next action.</p>
                      <div className="flex justify-end pt-2">
                        <Button size="sm" variant="outline" onClick={() => setPhase('idle')}>
                          Close
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </SectionCard>

        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {kpis.map((k) => (
            <li key={k.label}>
              <Link href={k.href} className="flex h-full flex-col gap-2 rounded-xl border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-accent/40">
                <span className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  {k.label}
                  <k.icon className="size-4" aria-hidden />
                </span>
                <span className={`text-2xl font-semibold tabular-nums ${k.tone ?? 'text-foreground'}`}>{k.value}</span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="grid gap-6 lg:grid-cols-3">
          <SectionCard title="Competency coverage" description="Certified ÷ required Document/SOP competencies across User Groups." className="lg:col-span-1">
            <div className="flex items-center gap-4">
              <CoverageRing percent={m.coverage.percent} />
              <dl className="flex flex-col gap-1 text-sm">
                <div className="flex gap-2">
                  <dt className="text-muted-foreground">Certified</dt>
                  <dd className="font-medium tabular-nums">{m.coverage.qualified}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-muted-foreground">Required</dt>
                  <dd className="font-medium tabular-nums">{m.coverage.required}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-muted-foreground">Skipped pool</dt>
                  <dd className="font-medium tabular-nums text-warning">{m.skippedPool}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-muted-foreground">Disqualified pool</dt>
                  <dd className="font-medium tabular-nums text-destructive">{m.disqualifiedPool}</dd>
                </div>
              </dl>
            </div>
            <ul className="flex flex-col gap-2.5">
              {sopCoverage.map((s) => (
                <li key={s.sop.id} className="flex flex-col gap-1">
                  <span className="flex justify-between gap-2 text-xs">
                    <span className="truncate">
                      <span className="font-mono">{s.sop.id}</span> <span className="text-muted-foreground">{s.sop.title}</span>
                    </span>
                    <span className="shrink-0 tabular-nums text-muted-foreground">
                      {s.qualified}/{s.required}
                    </span>
                  </span>
                  <span className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
                    <span className={`block h-full rounded-full ${s.percent >= 80 ? 'bg-success' : s.percent >= 50 ? 'bg-warning' : 'bg-destructive'}`} style={{ width: `${s.percent}%` }} />
                  </span>
                </li>
              ))}
            </ul>
            <Link href="/training/matrix" className="inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline">
              Open competency matrix
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </SectionCard>

          <SectionCard title="Overdue course sessions" description="Trainees past due date who are not yet certified or under evaluation." className="lg:col-span-2">
            {overdue.length === 0 ? (
              <p className="text-sm text-muted-foreground">No overdue course sessions.</p>
            ) : (
              <ul className="flex flex-col divide-y rounded-lg border border-destructive/30">
                {overdue.map((r) => (
                  <li key={r.key} className="flex flex-wrap items-center gap-3 border-l-4 border-l-destructive p-3">
                    <div className="flex min-w-0 flex-1 flex-col">
                      <Link href={`/training/${r.training.id}?employee=${r.employee.id}&tab=material`} className="truncate text-sm font-medium hover:underline">
                        {r.employee.name} · {r.training.title}
                      </Link>
                      <span className="text-xs text-muted-foreground">
                        <span className="font-mono">{r.training.sessionCode}</span> ({r.training.sessionMode}) · {r.employee.subGroup} · {r.assignee.status}
                      </span>
                    </div>
                    <TrainingDue training={r.training} assignee={r.assignee} />
                    <CompletionBadge status={completionStatus(r.training, r.assignee)} />
                  </li>
                ))}
              </ul>
            )}

            <div className="flex flex-col gap-3 pt-2">
              <h3 className="text-xs font-semibold text-muted-foreground">Trainees by Course Manager On-Line Flow stage</h3>
              <ul className="grid gap-2 sm:grid-cols-5">
                {[...stageCounts, { stage: 'Certified (PASS)', count: qualifiedCount }].map((s) => (
                  <li key={s.stage} className="flex flex-col gap-1.5 rounded-lg border p-3">
                    <span className="text-xs text-muted-foreground">{s.stage}</span>
                    <span className="text-lg font-semibold tabular-nums">{s.count}</span>
                    <span className="h-1 rounded-full bg-muted" aria-hidden>
                      <span className={`block h-full rounded-full ${s.stage === 'Certified (PASS)' ? 'bg-success' : 'bg-primary'}`} style={{ width: `${(s.count / maxStage) * 100}%` }} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </SectionCard>
        </div>
      </div>
    </>
  )
}

function CoverageRing({ percent }: { percent: number }) {
  const r = 15.9155
  const tone = percent >= 80 ? 'text-success' : percent >= 60 ? 'text-warning' : 'text-destructive'
  return (
    <svg viewBox="0 0 36 36" className="size-20 shrink-0" role="img" aria-label={`Competency coverage ${percent}%`}>
      <circle cx="18" cy="18" r={r} fill="none" className="stroke-muted" strokeWidth="3.5" />
      <circle cx="18" cy="18" r={r} fill="none" className={`stroke-current ${tone}`} strokeWidth="3.5" strokeDasharray={`${percent} 100`} strokeLinecap="round" transform="rotate(-90 18 18)" />
      <text x="18" y="21" textAnchor="middle" className="fill-foreground text-[8px] font-semibold">
        {percent}%
      </text>
    </svg>
  )
}