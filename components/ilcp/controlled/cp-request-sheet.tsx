'use client'


import { useId, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { AlertTriangle, ArrowRightLeft, CheckCheck, Link2, MessageSquarePlus, Printer, ShieldCheck, UserRound } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
//import { Sheet, SheetContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/sheet'
import Link from 'next/link'
import { Upload } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import {
  acceptWork,
  addComment,
  approvalDecision,
  assignTraining,
  completeTraineeTraining,
  CP_MODULES,
  createRequest,
  DEPARTMENT_OPTIONS,
  displayStatus,
  executeStatusChange,
  getRequest,
  verifyTraining,
  isPreparation,
  isPrint,
  issuePrint,
  recordPublishing,
  recordTraining,
  reviewDecision,
  saveDraft,
  stagesFor,
  statusOf,
  submitForReview,
  transferReviewer,
  transferWork,
  useCp,
  type CpRequest,
  type CpStatus,
  type Reviewer,
} from '@/lib/controlled-process'
import { formatDate } from '@/lib/format'
import { EsignModal, type EsignRequest } from '../qms/esign-modal'
import { AssignmentHistory, AttachmentPicker, fmtDateTime, ReadValue } from '../qms/qms-ui'
import { SimpleSelect } from '../simple-select'
import { StatusBadge, type StatusTone } from '../status-badge'
import { WorkflowTimeline, type TimelineStep } from '../workflow-timeline'
import { DocFilePanel } from './cp-doc-file'
import { APPROVER_OPTIONS, FieldGrid, FieldsView, missingRequired, REVIEWER_OPTIONS, RiskScorePreview, useCpAccess } from './cp-fields'

const STATUS_TONES: Record<CpStatus, StatusTone> = {
  Draft: 'neutral',
  'In Preparation': 'info',
  'Modification Required': 'warning',
  'Pending Review': 'info',
  'Pending Approval': 'warning',
  'Pending Training': 'warning',
  'Pending Publishing': 'warning',
  'Pending Issue': 'warning',
  'Pending Execution': 'warning',
  Completed: 'success',
  Rejected: 'danger',
}

export function CpStatusBadge({ request }: { request: CpRequest }) {
  return <StatusBadge tone={STATUS_TONES[statusOf(request)]}>{displayStatus(request)}</StatusBadge>
}

const REVIEWER_TONES: Record<Reviewer['status'], StatusTone> = { Pending: 'neutral', Accepted: 'info', Completed: 'success', 'Modification Requested': 'warning', Rejected: 'danger' }

// export function CpRequestSheet({ requestId, onClose, onOpen, onReprint }: { requestId: string | null; onClose: () => void; onOpen: (id: string) => void; onReprint: (parent: CpRequest) => void }) {
//   const cp = useCp()
//   const request = requestId ? getRequest(cp, requestId) : undefined
//   return (
//     <Sheet open={Boolean(request)} onOpenChange={(o) => !o && onClose()}>
//       <SheetContent className="w-full overflow-y-auto data-[side=right]:sm:max-w-3xl">
//         {request && <SheetBody key={request.id} request={request} onOpen={onOpen} onReprint={onReprint} />}
//       </SheetContent>
//     </Sheet>
//   )
// }

export function CpRequestSheet({ requestId, onClose, onOpen, onReprint }: { requestId: string | null; onClose: () => void; onOpen: (id: string) => void; onReprint: (parent: CpRequest) => void }) {
  const cp = useCp()
  const request = requestId ? getRequest(cp, requestId) : undefined
  return (
    <Dialog open={Boolean(request)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] w-full overflow-y-auto sm:max-w-4xl">
        {request && <SheetBody key={request.id} request={request} onOpen={onOpen} onReprint={onReprint} />}
      </DialogContent>
    </Dialog>
  )
}

function Block({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 rounded-lg border p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  )
}

const DEPT_EMPLOYEES: Record<string, string[]> = {
  'Quality assurance': ['Sarah Miller', 'Sarah Chen', 'Neha Joshi'],
  'Quality control': ['Priya Nair', 'Arjun Rao', 'Ananya Desai', 'Rachel Chen'],
  Manufacturing: ['Vikram Shah', 'Rohit Kulkarni', 'J. Morris'],
  IT: ['A. Patel', 'D. Okafor'],
  'Regulatory affairs': ['Sarah Miller', 'Priya Nair'],
  Warehouse: ['J. Morris', 'Rohit Kulkarni'],
  'R&D': ['A. Patel', 'Rachel Chen'],
}
const ALL_DEPT_EMPLOYEES = [...new Set(Object.values(DEPT_EMPLOYEES).flat())]



function SheetBody({ request: r, onOpen, onReprint }: { request: CpRequest; onOpen: (id: string) => void; onReprint: (parent: CpRequest) => void }) {
  const cfg = CP_MODULES[r.module]
  const cp = useCp()
  // const { signer, canAct, isApprover } = useCpAccess(r.module)
  const { signer, canAct, isApprover, isQa } = useCpAccess(r.module)
  const [esign, setEsign] = useState<EsignRequest | null>(null)
  const sign = (activity: string, reasons: string[], opts: Omit<EsignRequest, 'recordId' | 'module' | 'activity' | 'reasons'>) => setEsign({ recordId: r.id, module: cfg.esign, activity: `${activity} – ${r.id}`, reasons, ...opts })

  const prep = isPreparation(r.process)
  const prepDefs = r.process === 'prep' ? cfg.prepFields : cfg.revPrepFields
  const editable = r.stage === 'draft' && canAct && (r.assignee === signer.name || isApprover)
  const [fields, setFields] = useState(r.fields)
  const [prepFields, setPrepFields] = useState(r.prepFields)
  const [attachments, setAttachments] = useState(r.attachments)
  const [reviewers, setReviewers] = useState<string[]>(r.reviewers.map((x) => x.name))
  const [approver, setApprover] = useState(r.approver)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [copyNumbers, setCopyNumbers] = useState('')
  const [comment, setComment] = useState('')
  const [recipient, setRecipient] = useState(r.print?.recipient ?? '')
  const ids = useId()
  const dms = r.module === 'DMS'
  const latestFile = r.files?.[r.files.length - 1]

  const [trRequired, setTrRequired] = useState(r.trainingRequired ? 'Yes' : '')
  const [trJustification, setTrJustification] = useState('')
  const [trDepts, setTrDepts] = useState<string[]>(() => (r.prepFields.impactedDepts || r.fields.impactedDepts || r.fields.department || '').split(',').map((s) => s.trim()).filter((d) => (DEPARTMENT_OPTIONS as readonly string[]).includes(d)))
  const [trainees, setTrainees] = useState<string[]>([])

  const allDeptsSelected = trDepts.length === DEPARTMENT_OPTIONS.length
const visibleEmployees = allDeptsSelected
  ? ALL_DEPT_EMPLOYEES
  : [...new Set(trDepts.flatMap((d) => DEPT_EMPLOYEES[d] ?? []))]

const handleToggleAllDepts = (checked: boolean) => {
  if (checked) {
    setTrDepts([...DEPARTMENT_OPTIONS])
    setTrainees(ALL_DEPT_EMPLOYEES)
  } else {
    setTrDepts([])
    setTrainees([])
  }
}

const handleToggleDept = (dept: string, checked: boolean) => {
  const nextDepts = checked ? [...trDepts, dept] : trDepts.filter((x) => x !== dept)
  setTrDepts(nextDepts)
  const nextEmps = [...new Set(nextDepts.flatMap((d) => DEPT_EMPLOYEES[d] ?? []))]
  setTrainees(nextEmps)
}

  const [trDue, setTrDue] = useState('')
  const [trMaterial, setTrMaterial] = useState('')
  const [pubNumber, setPubNumber] = useState(r.prepFields.docNumber || r.recordId || r.fields.proposedNumber || '')
  const [pubEffective, setPubEffective] = useState(r.prepFields.effectiveDate || new Date().toISOString().slice(0, 10))

  const reqDefs = r.process === 'new' ? cfg.newFields : r.process === 'revReq' ? cfg.revisionFields : []
  const parent = r.parentId ? getRequest(cp, r.parentId) : undefined
  const stages = stagesFor(r.process, r.module)
  const currentIdx = stages.findIndex((s) => s.key === r.stage)
  const lastDecision = r.history.find((h) => h.comment && (h.actionType === 'Reviewed' || h.actionType === 'Approved'))

  const steps: TimelineStep[] = stages.map((s, i) => {
    if (r.stage === 'rejected') return { label: s.label, state: i === 0 ? 'complete' : i === 1 ? 'terminated' : 'upcoming' }
    return { label: s.label, state: i < currentIdx || r.stage === 'done' ? 'complete' : i === currentIdx ? 'current' : 'upcoming' }
  })

  const save = () =>
    sign(prep ? 'Save preparation draft' : 'Save request draft', ['Draft saved', 'Changes entered are accurate'], {
      confirmLabel: 'Sign and save',
      onSigned: (sig) => {
        saveDraft(r.id, { fields, prepFields, attachments }, signer)
        toast.success('Draft saved', { description: `Signed ${sig.id}` })
      },
    })

  const comment_ = () =>
    sign('Add comment', ['Comment added to the record'], {
      confirmLabel: 'Sign and add',
      onSigned: (sig) => {
        addComment(r.id, `${comment.trim()} (e-signature ${sig.id})`, signer)
        setComment('')
        toast.success('Comment added', { description: `Signed ${sig.id}` })
      },
    })

  const submit = () => {
    const e = prep ? missingRequired(prepDefs, prepFields) : missingRequired(reqDefs, fields)
    if (!reviewers.length) e.reviewers = 'Select at least one reviewer.'
    if (!approver) e.approver = 'Select the approver.'
    if (reviewers.includes(approver)) e.approver = 'The approver must be independent of the reviewers.'
    if (prep && dms && !latestFile) e.docFile = 'Create or upload the Word document before submitting.'
    setErrors(e)
    if (Object.keys(e).length) return toast.error('Complete the required fields before submitting.')
    saveDraft(r.id, { fields, prepFields, attachments }, signer)
    sign(r.modificationRequired ? 'Resubmit for review' : prep ? 'Submit preparation for review' : 'Submit request for review', ['Submitted for review', 'Details verified as accurate and complete'], {
      confirmLabel: 'Sign and submit',
      onSigned: (sig, c) => {
        submitForReview(r.id, reviewers, approver, signer, sig.id, c)
        toast.success('Submitted for review')
      },
    })
  }

  const review = (rv: Reviewer, decision: 'accept' | 'complete' | 'modify' | 'reject') => {
    const labels = { accept: 'Accept review work', complete: 'Complete review', modify: 'Request modification', reject: 'Reject request' }
    sign(`${labels[decision]} (${rv.name})`, decision === 'complete' ? ['Review completed', 'Content reviewed and found acceptable'] : decision === 'accept' ? ['Review work accepted'] : decision === 'modify' ? ['Modification required before approval'] : ['Request rejected at review'], {
      confirmLabel: 'Sign',
      destructive: decision === 'reject',
      commentLabel: decision === 'modify' || decision === 'reject' ? 'Comments (required)' : 'Review comments',
      commentRequired: decision === 'modify' || decision === 'reject',
      onSigned: (sig, c) => {
        reviewDecision(r.id, rv.id, decision, c, signer, sig.id)
        toast.success(labels[decision])
      },
    })
  }

  const transferRv = (rv: Reviewer) =>
    sign(`Transfer review (${rv.name})`, ['Review work transferred'], {
      confirmLabel: 'Sign and transfer',
      commentLabel: 'Transfer reason and comments',
      commentRequired: true,
      selectPerson: { label: 'Transfer to', options: REVIEWER_OPTIONS.filter((n) => n !== rv.name && n !== r.approver && !r.reviewers.some((x) => x.name === n)) },
      extra: <TransferSummary current={rv.name} item="Review" />,
      onSigned: (sig, c, to) => {
        if (!to) return toast.error('Select the user to transfer to.')
        transferReviewer(r.id, rv.id, to, c, signer, sig.id)
        toast.success(`Review transferred to ${to}`)
      },
    })

  const approve = (decision: 'approve' | 'reject' | 'modify') =>
    sign(decision === 'approve' ? 'Approve' : decision === 'reject' ? 'Reject at approval' : 'Request modification at approval', decision === 'approve' ? ['Approved', 'Reviewed and approved as accurate and complete'] : decision === 'reject' ? ['Rejected at approval'] : ['Modification required before approval'], {
      confirmLabel: 'Sign',
      destructive: decision === 'reject',
      commentLabel: decision === 'approve' ? 'Approval comments' : 'Comments (required)',
      commentRequired: decision !== 'approve',
      onSigned: (sig, c) => {
        approvalDecision(r.id, decision, c, signer, sig.id)
        toast.success(decision === 'approve' ? 'Approved' : decision === 'reject' ? 'Rejected' : 'Returned for modification')
      },
    })

  const training = (outcome: 'Completed' | 'Not applicable') =>
    sign(outcome === 'Completed' ? 'Record training completion' : 'Mark training not applicable', outcome === 'Completed' ? ['Training completed for affected users'] : ['Training not applicable – justification recorded'], {
      confirmLabel: 'Sign',
      commentLabel: outcome === 'Completed' ? 'Training record reference / comments' : 'Justification (required)',
      commentRequired: outcome === 'Not applicable',
      onSigned: (sig, c) => {
        recordTraining(r.id, outcome, c, signer, sig.id)
        toast.success(outcome === 'Completed' ? 'Training recorded' : 'Training marked not applicable')
      },
    })

  const publish = (outcome: 'Published' | 'Not applicable') =>
    sign(outcome === 'Published' ? cfg.publishVerb : 'Mark publishing not applicable', outcome === 'Published' ? [`Approved version released – ${cfg.publishVerb.toLowerCase()}`] : ['Publishing not applicable – justification recorded'], {
      confirmLabel: 'Sign',
      commentLabel: outcome === 'Published' ? 'Comments' : 'Justification (required)',
      commentRequired: outcome === 'Not applicable',
      onSigned: (sig, c) => {
        recordPublishing(r.id, outcome, c, signer, sig.id)
        toast.success(outcome === 'Published' ? `Version ${r.version ?? 1} is now active` : 'Publishing marked not applicable')
      },
    })

  const planTraining = () => {
    const e: Record<string, string> = {}
    if (!trRequired) e.trRequired = 'State whether training is required.'
    if (trRequired === 'No' && !trJustification.trim()) e.trJustification = 'Justification is required when training is not required.'
    if (trRequired === 'Yes' && !trainees.length) e.trainees = 'Assign at least one employee.'
    if (trRequired === 'Yes' && !trDue) e.trDue = 'Set the training due date.'
    setErrors(e)
    if (Object.keys(e).length) return toast.error('Complete the training evaluation.')
    const required = trRequired === 'Yes'
    sign(required ? 'Assign training' : 'Record training not required', required ? ['Training assigned to impacted users'] : ['Training not required – justification recorded'], {
      confirmLabel: 'Sign',
      onSigned: (sig) => {
        assignTraining(r.id, { required, justification: required ? trJustification.trim() || undefined : trJustification.trim(), departments: trDepts, trainees: trainees.map((name) => ({ name, status: 'Pending' as const })), dueDate: trDue || undefined, material: trMaterial.trim() || undefined }, signer, sig.id)
        toast.success(required ? 'Training assigned' : 'Training recorded as not required')
      },
    })
  }

  const completeTrainee = (name: string) =>
    sign(`Record training completion (${name})`, ['Training completed and understood'], {
      confirmLabel: 'Sign',
      commentLabel: 'Training evidence (record / attendance reference)',
      commentRequired: true,
      onSigned: (sig, c) => {
        completeTraineeTraining(r.id, name, c, signer, sig.id)
        toast.success(`Training recorded for ${name}`)
      },
    })

  const verify = () =>
    sign('Verify training completion', ['Training completion verified'], {
      confirmLabel: 'Sign and verify',
      onSigned: (sig, c) => {
        verifyTraining(r.id, c, signer, sig.id)
        toast.success('Training verified – ready for publishing')
      },
    })

  const publishDms = () => {
    const e: Record<string, string> = {}
    if (!pubNumber.trim()) e.pubNumber = 'Confirm the document number.'
    if (!pubEffective) e.pubEffective = 'Confirm the effective date.'
    setErrors(e)
    if (Object.keys(e).length) return
    sign('Publish document', ['Approved document released as effective'], {
      confirmLabel: 'Sign and publish',
      extra: (
        <dl className="grid grid-cols-2 gap-3 rounded-lg border bg-muted/40 p-3 text-sm">
          <Meta label="Document number" value={pubNumber.trim()} />
          <Meta label="Revision" value={String(r.version ?? 1)} />
          <Meta label="Effective date" value={formatDate(pubEffective)} />
          <Meta label="Approved file" value={latestFile?.fileName ?? '—'} />
        </dl>
      ),
      onSigned: (sig, c) => {
        recordPublishing(r.id, 'Published', c, signer, sig.id, { docNumber: pubNumber.trim(), revision: r.version ?? 1, effectiveDate: pubEffective, fileName: latestFile?.fileName })
        toast.success(`${pubNumber.trim()} revision ${r.version ?? 1} is now effective`)
      },
    })
  }

  const execute = () =>
    sign('Execute inactivation', [`Document status changed to ${r.statusChange?.to ?? 'Inactive'} as approved`], {
      confirmLabel: 'Sign and execute',
      destructive: true,
      onSigned: (sig, c) => {
        executeStatusChange(r.id, c, signer, sig.id)
        toast.success(`Document is now ${r.statusChange?.to ?? 'Inactive'}`)
      },
    })

  const issue = () => {
    if (!copyNumbers.trim()) return setErrors({ copyNumbers: 'Enter the controlled copy numbers issued.' })
    setErrors({})
    sign('Issue printed copies', ['Controlled copies printed and issued'], {
      confirmLabel: 'Sign and issue',
      onSigned: (sig, c) => {
        issuePrint(r.id, copyNumbers.trim(), c, signer, sig.id, recipient.trim() || undefined)
        toast.success('Print issued')
      },
    })
  }

  const accept = () =>
    sign('Accept work', ['Work assignment accepted'], {
      confirmLabel: 'Sign and accept',
      onSigned: (sig) => {
        acceptWork(r.id, signer, sig.id)
        toast.success('Work accepted')
      },
    })

  const transfer = () =>
    sign('Transfer work', ['Work assignment transferred'], {
      confirmLabel: 'Sign and transfer',
      commentLabel: 'Transfer reason and comments',
      commentRequired: true,
      selectPerson: { label: 'Transfer to', options: REVIEWER_OPTIONS.filter((n) => n !== r.assignee) },
      extra: <TransferSummary current={r.assignee} item={cfg.processShort[r.process]} />,
      onSigned: (sig, c, to) => {
        if (!to) return toast.error('Select the user to transfer to.')
        transferWork(r.id, to, c, signer, sig.id)
        toast.success(`Work transferred to ${to}`)
      },
    })

  const startPreparation = () =>
    sign(r.process === 'new' ? 'Start document preparation' : 'Start revision preparation', ['Preparation started against approved request'], {
      confirmLabel: 'Sign and start',
      onSigned: () => openPreparation(),
    })

  const openPreparation = () => {
    const child = createRequest(
      {
        module: r.module,
        process: r.process === 'new' ? 'prep' : 'revPrep',
        recordId: r.recordId,
        recordTitle: r.recordTitle,
        title: r.process === 'new' ? `Preparation: ${r.title}` : `Revision ${r.version} preparation: ${r.title}`,
        fields: r.fields,
        attachments: [],
        dueOn: r.dueOn,
        trainingRequired: r.trainingRequired,
        version: r.process === 'new' ? 1 : r.version,
        parentId: r.id,
      },
      signer,
    )
    toast.success(`${child.id} opened for preparation`)
    onOpen(child.id)
  }

  return (
    <>
      <DialogHeader className="gap-2 border-b">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs text-muted-foreground">{r.id}</span>
          <CpStatusBadge request={r} />
          {r.version !== undefined && <StatusBadge tone="neutral">Version {r.version}</StatusBadge>}
        </div>
        <DialogTitle className="text-pretty">{r.title}</DialogTitle>
        <DialogDescription>
          {cfg.label} · {cfg.processTitles[r.process]}
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-4 px-4 pb-6">
        <WorkflowTimeline steps={steps} label={`${r.id} workflow`} />

        {r.modificationRequired && (
          <Alert>
            <AlertTriangle />
            <AlertTitle>Modification required</AlertTitle>
            <AlertDescription>{lastDecision?.comment ? `${lastDecision.user}: ${lastDecision.comment}` : 'Update the details and resubmit for review.'}</AlertDescription>
          </Alert>
        )}

        <dl className="grid gap-3 text-sm sm:grid-cols-4">
          <Meta label="Initiated by" value={`${r.initiator} · ${formatDate(r.createdAt)}`} />
          <Meta label="Target date" value={formatDate(r.dueOn)} />
          <Meta label="Approver" value={r.approver || 'Not yet assigned'} />
          <Meta label="Training" value={r.trainingRequired ? 'Required' : 'Not required'} />
        </dl>

        {(r.recordId || parent || r.childId) && (
          <div className="flex flex-wrap gap-2 text-sm">
            {r.recordId && (
              <span className="flex items-center gap-1.5 rounded-md border bg-muted/40 px-2 py-1">
                <Link2 className="size-3.5 text-muted-foreground" aria-hidden />
                Record <span className="font-mono">{r.recordId}</span>
              </span>
            )}
            {parent && (
              <Button size="sm" variant="outline" onClick={() => onOpen(parent.id)}>
                Source request {parent.id}
              </Button>
            )}
            {r.childId && (
              <Button size="sm" variant="outline" onClick={() => onOpen(r.childId!)}>
                {isPrint(r.process) ? 'Re-print' : 'Preparation'} {r.childId}
              </Button>
            )}
          </div>
        )}

        <Block
          title="Work assignment"
          action={
            canAct &&
            r.stage !== 'done' &&
            r.stage !== 'rejected' && (
              <div className="flex gap-2">
                {r.assignee === signer.name && r.assignmentStatus !== 'Accepted' && (
                  <Button size="sm" variant="outline" onClick={accept}>
                    <CheckCheck data-icon="inline-start" />
                    Accept work
                  </Button>
                )}
                {(r.assignee === signer.name || isApprover) && (
                  <Button size="sm" variant="ghost" onClick={transfer}>
                    <ArrowRightLeft data-icon="inline-start" />
                    Transfer work
                  </Button>
                )}
              </div>
            )
          }
        >
          <div className="flex items-center gap-2 text-sm">
            <UserRound className="size-4 text-muted-foreground" aria-hidden />
            <span className="font-medium">{r.assignee}</span>
            <StatusBadge tone={r.assignmentStatus === 'Accepted' ? 'success' : r.assignmentStatus === 'Transferred' ? 'info' : 'neutral'}>{r.assignmentStatus}</StatusBadge>
          </div>
          <AssignmentHistory history={r.assignmentHistory} />
        </Block>

        <Block title={prep ? 'Approved request (source)' : 'Request details'}>
          {editable && !prep && reqDefs.length > 0 ? (
            <FieldGrid defs={reqDefs} values={fields} onChange={(k, v) => setFields((f) => ({ ...f, [k]: v }))} errors={errors} />
          ) : r.print && !r.fields.reason ? null : (
            <FieldsView defs={[...(prep && r.process === 'prep' ? cfg.newFields : prep ? cfg.revisionFields : reqDefs), { key: 'reason', label: 'Reason', kind: 'textarea' as const, wide: true }].filter((d, i, a) => a.findIndex((x) => x.key === d.key) === i)} values={r.fields} />
          )}
          {r.print && (
            <div className="grid gap-4 sm:grid-cols-3">
              <ReadValue label="Record type" value={r.print.recordType} />
              <ReadValue label="Version / revision" value={r.print.revision} />
              <ReadValue label="Copies" value={String(r.print.copies)} />
              <ReadValue label="Responsible person" value={r.print.responsible} />
              <ReadValue label="Purpose" value={r.print.purpose} />
              <ReadValue label="Distribution" value={r.print.distribution} />
              {r.print.destination && <ReadValue label="Print destination" value={r.print.destination} />}
              {r.print.recipient && <ReadValue label="Recipient" value={r.print.recipient} />}
              {r.print.originalCopies !== undefined && <ReadValue label="Original copies" value={String(r.print.originalCopies)} />}
              {r.print.originalCopies !== undefined && <ReadValue label="Total copies" value={String(r.print.originalCopies + r.print.copies)} />}
              {r.print.approvedCopies !== undefined && <ReadValue label="Approved copies" value={String(r.print.approvedCopies)} />}
              {r.print.copyNumbers && <ReadValue label="Issued copy numbers" value={`${r.print.copyNumbers} · ${fmtDateTime(r.print.issuedAt!)}${r.print.printedBy ? ` · ${r.print.printedBy}` : ''}`} />}
            </div>
          )}
          {r.statusChange && (
            <div className="grid gap-4 sm:grid-cols-3">
              <ReadValue label="Current status" value={r.statusChange.from} />
              <ReadValue label="Requested status" value={r.statusChange.to} />
              <ReadValue label="Effective date" value={formatDate(r.statusChange.effectiveDate)} />
              {r.statusChange.executedAt && <ReadValue label="Executed" value={`${fmtDateTime(r.statusChange.executedAt)} · ${r.statusChange.executedBy}`} />}
            </div>
          )}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-muted-foreground">Supporting attachments</span>
            <AttachmentPicker value={attachments} onChange={setAttachments} disabled={!editable} />
          </div>
        </Block>

        {prep && (
          <Block title={r.process === 'prep' ? `${cfg.noun[0].toUpperCase()}${cfg.noun.slice(1)} preparation` : `Revision ${r.version} preparation`}>
            {r.module === 'Risk' && <RiskScorePreview values={editable ? prepFields : r.prepFields} />}
            {editable ? <FieldGrid defs={prepDefs} values={prepFields} onChange={(k, v) => setPrepFields((f) => ({ ...f, [k]: v }))} errors={errors} /> : <FieldsView defs={prepDefs} values={r.prepFields} />}
          </Block>
        )}

        {prep && dms && (
          <Block title="Document file">
            <DocFilePanel key={r.files?.length ?? 0} request={r} editable={editable} actor={signer} />
            {errors.docFile && <p className="text-sm text-destructive">{errors.docFile}</p>}
          </Block>
        )}

        {editable && (
          <Block title={r.modificationRequired ? 'Resubmit for review' : 'Submit for review'}>
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 text-sm font-medium">Reviewers</legend>
              <div className="grid gap-2 sm:grid-cols-3">
                {REVIEWER_OPTIONS.map((name) => (
                  <Field key={name} orientation="horizontal">
                    <Checkbox id={`${ids}-${name}`} checked={reviewers.includes(name)} onCheckedChange={(v) => setReviewers((list) => (v ? [...list, name] : list.filter((n) => n !== name)))} />
                    <FieldLabel htmlFor={`${ids}-${name}`} className="font-normal">
                      {name}
                    </FieldLabel>
                  </Field>
                ))}
              </div>
              {errors.reviewers && <p className="text-sm text-destructive">{errors.reviewers}</p>}
            </fieldset>
            <Field data-invalid={Boolean(errors.approver) || undefined} className="sm:max-w-xs">
              <FieldLabel htmlFor={`${ids}-approver`}>Approver</FieldLabel>
              <SimpleSelect id={`${ids}-approver`} value={approver} onChange={setApprover} options={APPROVER_OPTIONS} placeholder="Select approver" invalid={Boolean(errors.approver)} />
              {errors.approver && <FieldError>{errors.approver}</FieldError>}
            </Field>
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="outline" onClick={save}>
                Save draft
              </Button>
              <Button onClick={submit}>
                <ShieldCheck data-icon="inline-start" />
                {r.modificationRequired ? 'Resubmit for review' : 'Submit for review'}
              </Button>
            </div>
          </Block>
        )}

        {r.reviewers.length > 0 && (
          <Block title="Reviews">
            <ul className="flex flex-col gap-3">
              {r.reviewers.map((rv) => {
                const mayAct = r.stage === 'review' && canAct && (rv.name === signer.name || isApprover) && rv.status !== 'Completed'
                return (
                  <li key={rv.id} className="flex flex-col gap-2 rounded-md border bg-muted/30 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="font-medium">{rv.name}</span>
                        <StatusBadge tone={REVIEWER_TONES[rv.status]}>{rv.status}</StatusBadge>
                        {rv.at && <span className="text-xs text-muted-foreground">{fmtDateTime(rv.at)}</span>}
                      </div>
                      {mayAct && (
                        <div className="flex flex-wrap gap-1.5">
                          {rv.status === 'Pending' && (
                            <Button size="sm" variant="outline" onClick={() => review(rv, 'accept')}>
                              Accept work
                            </Button>
                          )}
                          <Button size="sm" onClick={() => review(rv, 'complete')}>
                            Complete review
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => review(rv, 'modify')}>
                            Request modification
                          </Button>
                          <Button size="sm" variant="outline" className="text-destructive" onClick={() => review(rv, 'reject')}>
                            Reject
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => transferRv(rv)}>
                            <ArrowRightLeft data-icon="inline-start" />
                            Transfer
                          </Button>
                        </div>
                      )}
                    </div>
                    {rv.comment && <p className="text-sm text-muted-foreground">{rv.comment}</p>}
                    {rv.history.length > 1 && <AssignmentHistory history={rv.history} />}
                  </li>
                )
              })}
            </ul>
            {r.stage === 'review' && <p className="text-xs text-muted-foreground">Approval opens only after every assigned reviewer has completed their review.</p>}
          </Block>
        )}

        {(r.stage === 'approval' || r.approval) && (
          <Block title="Approval">
            {r.approval ? (
              <Decision label={r.approval.outcome} by={r.approval.by} at={r.approval.at} comment={r.approval.comment} />
            ) : (
              <p className="text-sm text-muted-foreground">Awaiting approval by {r.approver}.</p>
            )}
            {r.stage === 'approval' && isApprover && (
              <div className="flex flex-wrap justify-end gap-2">
                <Button variant="outline" className="text-destructive" onClick={() => approve('reject')}>
                  Reject
                </Button>
                <Button variant="outline" onClick={() => approve('modify')}>
                  Request modification
                </Button>
                <Button onClick={() => approve('approve')}>
                  <ShieldCheck data-icon="inline-start" />
                  Approve
                </Button>
              </div>
            )}
          </Block>
        )}

        {prep && dms && (r.stage === 'training' || r.trainingPlan || r.training) && (
          <Block title="Training">
            {r.trainingPlan ? (
              <div className="flex flex-col gap-3 text-sm">
                <dl className="grid gap-3 sm:grid-cols-4">
                  <Meta label="Training required" value={r.trainingPlan.required ? 'Yes' : 'No'} />
                  <Meta label="Due date" value={r.trainingPlan.dueDate ? formatDate(r.trainingPlan.dueDate) : '—'} />
                  <Meta label="Assigned by" value={`${r.trainingPlan.assignedBy} · ${formatDate(r.trainingPlan.assignedAt)}`} />
                  <Meta label="Departments" value={r.trainingPlan.departments.join(', ') || '—'} />
                </dl>
                {r.trainingPlan.required && (
  <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border bg-muted/40 px-3 py-2">
    <span className="text-xs text-muted-foreground">
      Training assigned in DMS. Upload this training package directly into TMS to schedule the session.
    </span>
    <Button
  size="sm"
  render={
    <Link
      href={`/training/new?doc=${encodeURIComponent(r.recordId || r.prepFields.docNumber || r.fields.proposedNumber || r.id)}&title=${encodeURIComponent(r.fields.docTitle || r.title)}&dept=${encodeURIComponent(r.trainingPlan.departments.join(', ') || r.fields.department || '')}`}
    />
  }
  nativeButton={false}
>
  <Upload data-icon="inline-start" />
  Upload in TMS
</Button>
  </div>
)}


                {r.trainingPlan.justification && <ReadValue label="Justification" value={r.trainingPlan.justification} />}
                {r.trainingPlan.material && <ReadValue label="Training material" value={r.trainingPlan.material} />}
                {r.trainingPlan.trainees.length > 0 && (
                  <ul className="flex flex-col divide-y rounded-md border">
                    {r.trainingPlan.trainees.map((t) => (
                      <li key={t.name} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                        <span className="flex flex-col">
                          <span className="flex items-center gap-2 font-medium">
                            {t.name}
                            <StatusBadge tone={t.status === 'Completed' ? 'success' : 'warning'}>{t.status}</StatusBadge>
                          </span>
                          {t.completedAt && (
                            <span className="text-xs text-muted-foreground">
                              {fmtDateTime(t.completedAt)}
                              {t.evidence ? ` · Evidence: ${t.evidence}` : ''}
                            </span>
                          )}
                        </span>
                        {r.stage === 'training' && t.status === 'Pending' && canAct && (t.name === signer.name || isApprover) && (
                          <Button size="sm" variant="outline" onClick={() => completeTrainee(t.name)}>
                            Record completion
                          </Button>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
                {r.training && <Decision label={r.training.outcome === 'Completed' ? 'Training completion verified' : 'Training not required'} by={r.training.by} at={r.training.at} comment={r.training.comment} />}
                {r.stage === 'training' && isApprover && (
                  <div className="flex flex-col items-end gap-1">
                    <Button disabled={!r.trainingPlan.trainees.every((t) => t.status === 'Completed')} onClick={verify}>
                      <ShieldCheck data-icon="inline-start" />
                      Verify training completion
                    </Button>
                    {!r.trainingPlan.trainees.every((t) => t.status === 'Completed') && <p className="text-xs text-muted-foreground">Publishing stays blocked until every assigned employee has completed training.</p>}
                  </div>
                )}
              </div>
            ) : r.stage === 'training' && isQa ? (
              <div className="flex flex-col gap-4">
                <Field data-invalid={Boolean(errors.trRequired) || undefined} className="sm:max-w-xs">
                  <FieldLabel htmlFor={`${ids}-trreq`}>Training required</FieldLabel>
                  <SimpleSelect id={`${ids}-trreq`} value={trRequired} onChange={setTrRequired} options={['Yes', 'No']} placeholder="Select" invalid={Boolean(errors.trRequired)} />
                  {errors.trRequired && <FieldError>{errors.trRequired}</FieldError>}
                </Field>
                <Field data-invalid={Boolean(errors.trJustification) || undefined}>
                  <FieldLabel htmlFor={`${ids}-trjust`}>{trRequired === 'No' ? 'Justification (required)' : 'Training reason'}</FieldLabel>
                  <Textarea id={`${ids}-trjust`} rows={2} value={trJustification} onChange={(e) => setTrJustification(e.target.value)} aria-invalid={Boolean(errors.trJustification) || undefined} />
                  {errors.trJustification && <FieldError>{errors.trJustification}</FieldError>}
                </Field>
                {trRequired === 'Yes' && (
                  <>
                    {/* <fieldset className="flex flex-col gap-2">
                      <legend className="mb-2 text-sm font-medium">Impacted departments</legend>
                      <div className="grid gap-2 sm:grid-cols-3">
                        {DEPARTMENT_OPTIONS.map((d) => (
                          <Field key={d} orientation="horizontal">
                            <Checkbox id={`${ids}-dept-${d}`} checked={trDepts.includes(d)} onCheckedChange={(v) => setTrDepts((l) => (v ? [...l, d] : l.filter((x) => x !== d)))} />
                            <FieldLabel htmlFor={`${ids}-dept-${d}`} className="font-normal">
                              {d}
                            </FieldLabel>
                          </Field>
                        ))}
                      </div>
                    </fieldset>
                    <fieldset className="flex flex-col gap-2">
                      <legend className="mb-2 text-sm font-medium">Assign training to</legend>
                      <div className="grid gap-2 sm:grid-cols-3">
                        {REVIEWER_OPTIONS.map((n) => (
                          <Field key={n} orientation="horizontal">
                            <Checkbox id={`${ids}-tr-${n}`} checked={trainees.includes(n)} onCheckedChange={(v) => setTrainees((l) => (v ? [...l, n] : l.filter((x) => x !== n)))} />
                            <FieldLabel htmlFor={`${ids}-tr-${n}`} className="font-normal">
                              {n}
                            </FieldLabel>
                          </Field>
                        ))}
                      </div>
                      {errors.trainees && <p className="text-sm text-destructive">{errors.trainees}</p>}
                    </fieldset> */}

                    <fieldset className="flex flex-col gap-2">
  <legend className="mb-2 text-sm font-medium">Impacted departments</legend>
  <div className="grid gap-2 sm:grid-cols-3">
    <Field orientation="horizontal">
      <Checkbox id={`${ids}-dept-all`} checked={allDeptsSelected} onCheckedChange={(v) => handleToggleAllDepts(Boolean(v))} />
      <FieldLabel htmlFor={`${ids}-dept-all`} className="font-medium">
        All departments
      </FieldLabel>
    </Field>
    {DEPARTMENT_OPTIONS.map((d) => (
      <Field key={d} orientation="horizontal">
        <Checkbox id={`${ids}-dept-${d}`} checked={trDepts.includes(d)} onCheckedChange={(v) => handleToggleDept(d, Boolean(v))} />
        <FieldLabel htmlFor={`${ids}-dept-${d}`} className="font-normal">
          {d}
        </FieldLabel>
      </Field>
    ))}
  </div>
</fieldset>
<fieldset className="flex flex-col gap-2">
  <legend className="mb-2 text-sm font-medium">
    Assign training to {visibleEmployees.length > 0 && <span className="font-normal text-muted-foreground">({trainees.length} selected)</span>}
  </legend>
  {visibleEmployees.length === 0 ? (
    <p className="text-xs text-muted-foreground">Select one or more impacted departments (or All departments) to view and auto-select employees.</p>
  ) : (
    <div className="grid gap-2 sm:grid-cols-3">
      {visibleEmployees.map((n) => (
        <Field key={n} orientation="horizontal">
          <Checkbox id={`${ids}-tr-${n}`} checked={trainees.includes(n)} onCheckedChange={(v) => setTrainees((l) => (v ? [...l, n] : l.filter((x) => x !== n)))} />
          <FieldLabel htmlFor={`${ids}-tr-${n}`} className="font-normal">
            {n}
          </FieldLabel>
        </Field>
      ))}
    </div>
  )}
  {errors.trainees && <p className="text-sm text-destructive">{errors.trainees}</p>}
</fieldset>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field data-invalid={Boolean(errors.trDue) || undefined}>
                        <FieldLabel htmlFor={`${ids}-trdue`}>Training due date</FieldLabel>
                        <Input id={`${ids}-trdue`} type="date" value={trDue} onChange={(e) => setTrDue(e.target.value)} aria-invalid={Boolean(errors.trDue) || undefined} />
                        {errors.trDue && <FieldError>{errors.trDue}</FieldError>}
                      </Field>
                      <Field>
                        <FieldLabel htmlFor={`${ids}-trmat`}>Training material</FieldLabel>
                        <Input id={`${ids}-trmat`} placeholder="e.g. Read and understand the approved document" value={trMaterial} onChange={(e) => setTrMaterial(e.target.value)} />
                      </Field>
                    </div>
                  </>
                )}
                <div className="flex justify-end">
                  <Button onClick={planTraining}>
                    <ShieldCheck data-icon="inline-start" />
                    {trRequired === 'No' ? 'Record not required' : 'Assign training'}
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Awaiting training evaluation by {r.assignee}.</p>
            )}
          </Block>
        )}

        {prep && !dms && (r.stage === 'training' || r.training) && (
          <Block title="Training">
            {r.training ? (
              <Decision label={`Training ${r.training.outcome.toLowerCase()}`} by={r.training.by} at={r.training.at} comment={r.training.comment} />
            ) : (
              <p className="text-sm text-muted-foreground">
                {r.trainingRequired ? `Training is required before the ${cfg.noun} can be ${cfg.publishVerb.toLowerCase()}ed.` : 'Training was not marked as required. Record completion, or mark it not applicable with a justification.'}
              </p>
            )}
            {r.stage === 'training' && canAct && (r.assignee === signer.name || isApprover) && (
              <div className="flex flex-wrap justify-end gap-2">
                {!r.trainingRequired && (
                  <Button variant="outline" onClick={() => training('Not applicable')}>
                    Mark not applicable
                  </Button>
                )}
                <Button onClick={() => training('Completed')}>
                  <ShieldCheck data-icon="inline-start" />
                  Record training complete
                </Button>
              </div>
            )}
          </Block>
        )}

        {prep && (r.stage === 'publishing' || r.publishing) && (
          <Block title="Publishing / activation">
            {r.publishing ? (
              <Decision
                label={r.publishing.outcome !== 'Published' ? 'Publishing not applicable' : r.publishDetails ? `${r.publishDetails.docNumber} revision ${r.publishDetails.revision} effective ${formatDate(r.publishDetails.effectiveDate)}` : `Version ${r.version ?? 1} published / active`}
                by={r.publishing.by}
                at={r.publishing.at}
                comment={r.publishing.comment}
              />
            ) : (
              <p className="text-sm text-muted-foreground">
                The approved version becomes the {dms ? 'effective' : 'active'} version once published.{r.process === 'revPrep' && dms ? ' The previous revision is then marked Superseded.' : ''} Earlier versions are retained in the version history.
              </p>
            )}
            {r.stage === 'publishing' && isApprover && dms && (
              <div className="flex flex-col gap-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field data-invalid={Boolean(errors.pubNumber) || undefined}>
                    <FieldLabel htmlFor={`${ids}-pubno`}>Confirm document number</FieldLabel>
                    <Input id={`${ids}-pubno`} value={pubNumber} readOnly={Boolean(r.recordId)} onChange={(e) => setPubNumber(e.target.value)} aria-invalid={Boolean(errors.pubNumber) || undefined} />
                    {errors.pubNumber && <FieldError>{errors.pubNumber}</FieldError>}
                  </Field>
                  <Field data-invalid={Boolean(errors.pubEffective) || undefined}>
                    <FieldLabel htmlFor={`${ids}-pubeff`}>Confirm effective date</FieldLabel>
                    <Input id={`${ids}-pubeff`} type="date" value={pubEffective} onChange={(e) => setPubEffective(e.target.value)} aria-invalid={Boolean(errors.pubEffective) || undefined} />
                    {errors.pubEffective && <FieldError>{errors.pubEffective}</FieldError>}
                  </Field>
                  <ReadValue label="Version / revision" value={String(r.version ?? 1)} />
                  <ReadValue label="Approved document file" value={latestFile ? `${latestFile.fileName} (iteration ${latestFile.iteration})` : '—'} />
                </div>
                <div className="flex justify-end">
                  <Button onClick={publishDms}>
                    <ShieldCheck data-icon="inline-start" />
                    Publish document
                  </Button>
                </div>
              </div>
            )}
            {r.stage === 'publishing' && isApprover && !dms && (
              <div className="flex flex-wrap justify-end gap-2">
                {r.module !== 'DMS' && (
                  <Button variant="outline" onClick={() => publish('Not applicable')}>
                    Mark not applicable
                  </Button>
                )}
                <Button onClick={() => publish('Published')}>
                  <ShieldCheck data-icon="inline-start" />
                  {cfg.publishVerb}
                </Button>
              </div>
            )}
          </Block>
        )}

        {r.stage === 'issue' && (canAct && (r.assignee === signer.name || isApprover)) && (
          <Block title="Print issue">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={Boolean(errors.copyNumbers) || undefined}>
                <FieldLabel htmlFor={`${ids}-copies`}>Controlled copy numbers</FieldLabel>
                <Input id={`${ids}-copies`} placeholder="e.g. CC-001 to CC-003" value={copyNumbers} onChange={(e) => setCopyNumbers(e.target.value)} aria-invalid={Boolean(errors.copyNumbers) || undefined} />
                {errors.copyNumbers && <FieldError>{errors.copyNumbers}</FieldError>}
              </Field>
              <Field>
                <FieldLabel htmlFor={`${ids}-recipient`}>Issued to (recipient)</FieldLabel>
                <Input id={`${ids}-recipient`} value={recipient} onChange={(e) => setRecipient(e.target.value)} />
              </Field>
            </div>
            <div className="flex justify-end">
              <Button onClick={issue}>
                <Printer data-icon="inline-start" />
                Issue {r.print?.copies} cop{r.print?.copies === 1 ? 'y' : 'ies'}
              </Button>
            </div>
          </Block>
        )}

        {r.stage === 'execution' && r.statusChange && (
          <Block title="Inactivation execution">
            <p className="text-sm text-muted-foreground">
              The request is approved. The document status changes from {r.statusChange.from} to {r.statusChange.to} only when this step is executed. The document, its revisions and its print history are retained.
            </p>
            {isApprover && (
              <div className="flex justify-end">
                <Button variant="destructive" onClick={execute}>
                  <ShieldCheck data-icon="inline-start" />
                  Execute status change
                </Button>
              </div>
            )}
          </Block>
        )}

        {r.stage === 'done' && canAct && !r.childId && (r.process === 'new' || r.process === 'revReq') && (
          <Alert>
            <CheckCheck />
            <AlertTitle>Request approved</AlertTitle>
            <AlertDescription className="flex flex-col items-start gap-2">
              {r.process === 'new' ? `Preparation of the new ${cfg.noun} can now begin.` : `Preparation of revision ${r.version} can now begin. The current version stays active until the revision is published.`}
              <Button size="sm" onClick={startPreparation}>
                {r.process === 'new' ? 'Start preparation' : 'Start revision preparation'}
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {r.stage === 'done' && canAct && r.process === 'print' && (
          <div className="flex justify-end">
            <Button variant="outline" onClick={() => onReprint(r)}>
              <Printer data-icon="inline-start" />
              Raise re-print request
            </Button>
          </div>
        )}

        {r.previousVersions.length > 0 && (
          <Block title="Previous submissions">
            <ul className="flex flex-col gap-2 text-sm">
              {r.previousVersions.map((v, i) => (
                <li key={v.at} className="rounded-md border bg-muted/30 p-3">
                  <span className="font-medium">Submission {i + 1}</span>
                  <span className="text-muted-foreground"> · {fmtDateTime(v.at)} · {v.reason}</span>
                  <div className="mt-2">
                    <FieldsView defs={prep ? prepDefs : reqDefs} values={prep ? v.prepFields : v.fields} />
                  </div>
                </li>
              ))}
            </ul>
          </Block>
        )}

        <Block title="Audit trail">
          {canAct && (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <Field className="flex-1">
                <FieldLabel htmlFor={`${ids}-comment`}>Add comment</FieldLabel>
                <Textarea id={`${ids}-comment`} rows={2} value={comment} onChange={(e) => setComment(e.target.value)} />
              </Field>
              <Button
                variant="outline"
                disabled={!comment.trim()}
                onClick={comment_}
              >
                <MessageSquarePlus data-icon="inline-start" />
                Add
              </Button>
            </div>
          )}
          <CpAuditTable request={r} />
        </Block>
      </div>
      <EsignModal request={esign} onClose={() => setEsign(null)} />
    </>
  )
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  )
}

function Decision({ label, by, at, comment }: { label: string; by: string; at: string; comment?: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-md border bg-muted/30 p-3 text-sm">
      <span className="flex items-center gap-1.5 font-medium">
        <ShieldCheck className="size-4 text-primary" aria-hidden />
        {label}
      </span>
      <span className="text-xs text-muted-foreground">
        {by} · {fmtDateTime(at)}
      </span>
      {comment && <p className="text-muted-foreground">{comment}</p>}
    </div>
  )
}

function TransferSummary({ current, item }: { current: string; item: string }) {
  return (
    <dl className="grid grid-cols-2 gap-3 rounded-lg border bg-muted/40 p-3 text-sm">
      <div>
        <dt className="text-xs text-muted-foreground">Current assigned user</dt>
        <dd className="font-medium">{current}</dd>
      </div>
      <div>
        <dt className="text-xs text-muted-foreground">Work item</dt>
        <dd className="font-medium">{item}</dd>
      </div>
    </dl>
  )
}

export function CpAuditTable({ request }: { request: CpRequest }) {
  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date and time</TableHead>
            <TableHead>User</TableHead>
            <TableHead>Action</TableHead>
            <TableHead>Status change</TableHead>
            <TableHead>Comments / reason</TableHead>
            <TableHead>E-signature</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {request.history.map((h) => (
            <TableRow key={h.id}>
              <TableCell className="text-xs whitespace-nowrap tabular-nums">{fmtDateTime(h.at)}</TableCell>
              <TableCell className="text-xs">
                <span className="font-medium">{h.user}</span>
                <span className="block text-muted-foreground">{h.role}</span>
              </TableCell>
              <TableCell className="max-w-64 text-xs whitespace-normal">
                <span className="font-medium">{h.actionType}</span>
                <span className="block text-muted-foreground">{h.activity}</span>
                {(h.version || h.relatedId) && (
                  <span className="block text-muted-foreground">
                    {h.version && `Version ${h.version}`}
                    {h.version && h.relatedId && ' · '}
                    {h.relatedId && `Related ${h.relatedId}`}
                  </span>
                )}
              </TableCell>
              <TableCell className="text-xs whitespace-nowrap">{h.fromStatus || h.toStatus ? `${h.fromStatus ?? '—'} → ${h.toStatus ?? '—'}` : '—'}</TableCell>
              <TableCell className="max-w-56 text-xs whitespace-normal text-muted-foreground">{h.reason || h.comment || '—'}</TableCell>
              <TableCell className="font-mono text-xs">{h.signatureId ? h.signatureId.slice(0, 14) : '—'}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
