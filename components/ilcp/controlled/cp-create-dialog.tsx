// 'use client'

// import { useId, useState } from 'react'
// import { toast } from 'sonner'
// import { Button } from '@/components/ui/button'
// import { Checkbox } from '@/components/ui/checkbox'
// import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
// import { Field, FieldError, FieldLabel } from '@/components/ui/field'
// import { Input } from '@/components/ui/input'
// import { Textarea } from '@/components/ui/textarea'
// import { addDaysIso, CP_MODULES, createRequest, type CpModule, type CpRequest, type ProcessKey } from '@/lib/controlled-process'
// import { EsignModal, type EsignRequest } from '../qms/esign-modal'
// import { AttachmentPicker } from '../qms/qms-ui'
// import { SimpleSelect } from '../simple-select'
// import { FieldGrid, missingRequired, REVIEWER_OPTIONS, useCpAccess, type CpRecordContext } from './cp-fields'

// export interface CreateTarget {
//   process: ProcessKey
//   parent?: CpRequest
// }

// export function CpCreateDialog({ module, target, record, onClose, onCreated }: { module: CpModule; target: CreateTarget | null; record?: CpRecordContext; onClose: () => void; onCreated: (id: string) => void }) {
//   return (
//     <Dialog open={Boolean(target)} onOpenChange={(o) => !o && onClose()}>
//       {target && <CreateBody key={target.process + (target.parent?.id ?? '')} module={module} target={target} record={record} onClose={onClose} onCreated={onCreated} />}
//     </Dialog>
//   )
// }

// function CreateBody({ module, target, record, onClose, onCreated }: { module: CpModule; target: CreateTarget; record?: CpRecordContext; onClose: () => void; onCreated: (id: string) => void }) {
//   const cfg = CP_MODULES[module]
//   const { process, parent } = target
//   const { signer } = useCpAccess(module)
//   const id = useId()
//   const isRevision = process === 'revReq'
//   const isPrintLike = process === 'print' || process === 'reprint'
//   const defs = process === 'new' ? cfg.newFields : isRevision ? cfg.revisionFields : []

//   const [title, setTitle] = useState('')
//   const [fields, setFields] = useState<Record<string, string>>(() => {
//     if (isRevision && record) return { ...record.snapshot, currentVersion: String(record.version), currentStatus: record.status }
//     return {}
//   })
//   const [print, setPrint] = useState(() => ({
//     recordType: parent?.print?.recordType ?? '',
//     revision: parent?.print?.revision ?? (record ? String(record.version) : ''),
//     copies: '1',
//     purpose: '',
//     responsible: '',
//     distribution: parent?.print?.distribution ?? '',
//   }))
//   const [reason, setReason] = useState('')
//   const [toStatus, setToStatus] = useState('')
//   const [effectiveDate, setEffectiveDate] = useState(addDaysIso(1))
//   const [dueOn, setDueOn] = useState(addDaysIso(14))
//   const [training, setTraining] = useState(true)
//   const [attachments, setAttachments] = useState<string[]>([])
//   const [errors, setErrors] = useState<Record<string, string>>({})
//   const [esign, setEsign] = useState<EsignRequest | null>(null)

//   const currentStatus = record?.status ?? ''
//   const statusOptions = cfg.statuses.filter((s) => s !== currentStatus)

//   const create = () => {
//     const e: Record<string, string> = { ...missingRequired(defs, fields) }
//     if (!title.trim()) e.title = 'Enter a request title.'
//     if (isPrintLike) {
//       if (!print.recordType) e.recordType = 'Select the record type.'
//       const copies = Number(print.copies)
//       if (!Number.isInteger(copies) || copies < 1 || copies > 50) e.copies = 'Enter between 1 and 50 copies.'
//       if (!print.purpose.trim()) e.purpose = 'Enter the purpose of printing.'
//       if (!print.responsible.trim()) e.responsible = 'Enter the responsible person.'
//       if (!print.distribution.trim()) e.distribution = 'Enter the distribution location.'
//       if (process === 'reprint' && !reason.trim()) e.reason = 'Enter the reason for re-print.'
//     }
//     if (process === 'status') {
//       if (!toStatus) e.toStatus = 'Select the proposed status.'
//       if (!effectiveDate) e.effectiveDate = 'Enter the effective date.'
//       if (!reason.trim()) e.reason = 'Enter the reason for the status change.'
//     }
//     setErrors(e)
//     if (Object.keys(e).length) return
//     setEsign({
//       recordId: record?.id ?? 'NEW',
//       module: cfg.esign,
//       activity: `Create ${cfg.processTitles[process]} – ${title.trim()}`,
//       reasons: ['Request created as draft', 'Details entered are accurate'],
//       confirmLabel: 'Sign and create draft',
//       onSigned: (sig) => commit(sig.id),
//     })
//   }

//   const commit = (sigId: string) => {
//     const created = createRequest(
//       {
//         module,
//         process,
//         recordId: record?.id,
//         recordTitle: record?.title,
//         title: title.trim(),
//         fields: process === 'status' || process === 'reprint' ? { ...fields, reason } : fields,
//         attachments,
//         dueOn,
//         trainingRequired: process === 'new' || isRevision ? training : false,
//         version: isRevision && record ? record.version + 1 : isPrintLike && record ? record.version : undefined,
//         parentId: parent?.id,
//         print: isPrintLike ? { ...print, copies: Number(print.copies) } : undefined,
//         statusChange: process === 'status' ? { from: currentStatus, to: toStatus, effectiveDate } : undefined,
//       },
//       signer,
//     )
//     toast.success(`${created.id} created as draft`, { description: `Signed ${sigId}` })
//     onCreated(created.id)
//   }

//   const setP = (k: keyof typeof print) => (v: string) => setPrint((p) => ({ ...p, [k]: v }))

//   return (
//     <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
//       <DialogHeader>
//         <DialogTitle>{cfg.processTitles[process]}</DialogTitle>
//         <DialogDescription>
//           {record ? `Linked ${cfg.noun}: ${record.id} · ${record.title}. ` : ''}
//           {parent ? `Re-print of issued print request ${parent.id}. ` : ''}
//           The request is saved as a draft. Reviewers, approver and e-signature are captured on submission.
//         </DialogDescription>
//       </DialogHeader>

//       <div className="flex flex-col gap-5">
//         <Field data-invalid={Boolean(errors.title) || undefined}>
//           <FieldLabel htmlFor={`${id}-title`}>Request title</FieldLabel>
//           <Input id={`${id}-title`} value={title} onChange={(e) => setTitle(e.target.value)} aria-invalid={Boolean(errors.title) || undefined} />
//           {errors.title && <FieldError>{errors.title}</FieldError>}
//         </Field>

//         {defs.length > 0 && <FieldGrid defs={defs} values={fields} onChange={(k, v) => setFields((f) => ({ ...f, [k]: v }))} errors={errors} />}

//         {isPrintLike && (
//           <div className="grid gap-4 sm:grid-cols-2">
//             <Field data-invalid={Boolean(errors.recordType) || undefined}>
//               <FieldLabel htmlFor={`${id}-rt`}>Record type to print</FieldLabel>
//               <SimpleSelect id={`${id}-rt`} value={print.recordType} onChange={setP('recordType')} options={cfg.printRecordTypes} placeholder="Select" invalid={Boolean(errors.recordType)} disabled={Boolean(parent)} />
//               {errors.recordType && <FieldError>{errors.recordType}</FieldError>}
//             </Field>
//             <Field>
//               <FieldLabel htmlFor={`${id}-rev`}>Version / revision</FieldLabel>
//               <Input id={`${id}-rev`} value={print.revision} readOnly className="bg-muted/40" />
//             </Field>
//             <Field data-invalid={Boolean(errors.copies) || undefined}>
//               <FieldLabel htmlFor={`${id}-copies`}>Number of copies</FieldLabel>
//               <Input id={`${id}-copies`} type="number" min={1} max={50} value={print.copies} onChange={(e) => setP('copies')(e.target.value)} aria-invalid={Boolean(errors.copies) || undefined} />
//               {errors.copies && <FieldError>{errors.copies}</FieldError>}
//             </Field>
//             <Field data-invalid={Boolean(errors.responsible) || undefined}>
//               <FieldLabel htmlFor={`${id}-resp`}>Responsible person</FieldLabel>
//               <SimpleSelect id={`${id}-resp`} value={print.responsible} onChange={setP('responsible')} options={REVIEWER_OPTIONS} placeholder="Select" invalid={Boolean(errors.responsible)} />
//               {errors.responsible && <FieldError>{errors.responsible}</FieldError>}
//             </Field>
//             <Field data-invalid={Boolean(errors.purpose) || undefined} className="sm:col-span-2">
//               <FieldLabel htmlFor={`${id}-purpose`}>Purpose of printing</FieldLabel>
//               <Input id={`${id}-purpose`} value={print.purpose} onChange={(e) => setP('purpose')(e.target.value)} aria-invalid={Boolean(errors.purpose) || undefined} />
//               {errors.purpose && <FieldError>{errors.purpose}</FieldError>}
//             </Field>
//             <Field data-invalid={Boolean(errors.distribution) || undefined} className="sm:col-span-2">
//               <FieldLabel htmlFor={`${id}-dist`}>Distribution location</FieldLabel>
//               <Input id={`${id}-dist`} value={print.distribution} onChange={(e) => setP('distribution')(e.target.value)} aria-invalid={Boolean(errors.distribution) || undefined} />
//               {errors.distribution && <FieldError>{errors.distribution}</FieldError>}
//             </Field>
//           </div>
//         )}

//         {process === 'status' && (
//           <div className="grid gap-4 sm:grid-cols-2">
//             <Field>
//               <FieldLabel htmlFor={`${id}-from`}>Current status</FieldLabel>
//               <Input id={`${id}-from`} value={currentStatus} readOnly className="bg-muted/40" />
//             </Field>
//             <Field data-invalid={Boolean(errors.toStatus) || undefined}>
//               <FieldLabel htmlFor={`${id}-to`}>Proposed status</FieldLabel>
//               <SimpleSelect id={`${id}-to`} value={toStatus} onChange={setToStatus} options={statusOptions} placeholder="Select" invalid={Boolean(errors.toStatus)} />
//               {errors.toStatus && <FieldError>{errors.toStatus}</FieldError>}
//             </Field>
//             <Field data-invalid={Boolean(errors.effectiveDate) || undefined}>
//               <FieldLabel htmlFor={`${id}-eff`}>Effective date</FieldLabel>
//               <Input id={`${id}-eff`} type="date" value={effectiveDate} onChange={(e) => setEffectiveDate(e.target.value)} aria-invalid={Boolean(errors.effectiveDate) || undefined} />
//               {errors.effectiveDate && <FieldError>{errors.effectiveDate}</FieldError>}
//             </Field>
//           </div>
//         )}

//         {(process === 'status' || process === 'reprint') && (
//           <Field data-invalid={Boolean(errors.reason) || undefined}>
//             <FieldLabel htmlFor={`${id}-reason`}>{process === 'status' ? 'Reason for status change / inactivation' : 'Reason for re-print'}</FieldLabel>
//             <Textarea id={`${id}-reason`} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} aria-invalid={Boolean(errors.reason) || undefined} />
//             {errors.reason && <FieldError>{errors.reason}</FieldError>}
//           </Field>
//         )}

//         <div className="grid gap-4 sm:grid-cols-2">
//           <Field>
//             <FieldLabel htmlFor={`${id}-due`}>Target completion date</FieldLabel>
//             <Input id={`${id}-due`} type="date" value={dueOn} onChange={(e) => setDueOn(e.target.value)} />
//           </Field>
//           {(process === 'new' || isRevision) && (
//             <Field orientation="horizontal" className="self-end">
//               <Checkbox id={`${id}-training`} checked={training} onCheckedChange={(v) => setTraining(Boolean(v))} />
//               <FieldLabel htmlFor={`${id}-training`} className="font-normal">
//                 Training required before {cfg.publishVerb.toLowerCase()}
//               </FieldLabel>
//             </Field>
//           )}
//         </div>

//         <div className="flex flex-col gap-2">
//           <span className="text-sm font-medium">Supporting attachments</span>
//           <AttachmentPicker value={attachments} onChange={setAttachments} />
//         </div>
//       </div>

//       <DialogFooter>
//         <Button variant="outline" onClick={onClose}>
//           Cancel
//         </Button>
//         <Button onClick={create}>Create draft request</Button>
//       </DialogFooter>
//       <EsignModal request={esign} onClose={() => setEsign(null)} />
//     </DialogContent>
//   )
// }



'use client'

import { useId, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { addDaysIso, CP_MODULES, createRequest, type CpModule, type CpRequest, type ProcessKey } from '@/lib/controlled-process'
import { DOCUMENT_PREFIX } from '@/lib/document-workflow'
import type { DocumentType } from '@/lib/types'
import { EsignModal, type EsignRequest } from '../qms/esign-modal'
import { AttachmentPicker } from '../qms/qms-ui'
import { SimpleSelect } from '../simple-select'
import { useWorkspace } from '../workspace-store'
import { FieldGrid, missingRequired, REVIEWER_OPTIONS, useCpAccess, type CpRecordContext } from './cp-fields'

export interface CreateTarget {
  process: ProcessKey
  parent?: CpRequest
}

export function CpCreateDialog({ module, target, record, onClose, onCreated }: { module: CpModule; target: CreateTarget | null; record?: CpRecordContext; onClose: () => void; onCreated: (id: string) => void }) {
  return (
    <Dialog open={Boolean(target)} onOpenChange={(o) => !o && onClose()}>
      {target && <CreateBody key={target.process + (target.parent?.id ?? '')} module={module} target={target} record={record} onClose={onClose} onCreated={onCreated} />}
    </Dialog>
  )
}

function CreateBody({ module, target, record, onClose, onCreated }: { module: CpModule; target: CreateTarget; record?: CpRecordContext; onClose: () => void; onCreated: (id: string) => void }) {
  const cfg = CP_MODULES[module]
  const { documents } = useWorkspace()
  const { signer, isQa } = useCpAccess(module)
  const id = useId()
  const { parent } = target

  const isDmsNewOrRev = module === 'DMS' && (target.process === 'new' || target.process === 'revReq')
  const [docRequestKind, setDocRequestKind] = useState<'New Document' | 'Revision Document'>(target.process === 'revReq' ? 'Revision Document' : 'New Document')
  const [selectedDocId, setSelectedDocId] = useState<string>(record?.id ?? '')

  const activeProcess: ProcessKey = isDmsNewOrRev ? (docRequestKind === 'Revision Document' ? 'revReq' : 'new') : target.process
  const isRevision = activeProcess === 'revReq'
  const isPrintLike = activeProcess === 'print' || activeProcess === 'reprint'
  const defs = activeProcess === 'new' ? cfg.newFields : isRevision ? cfg.revisionFields : []

  const selectedDoc = documents.find((d) => d.id === selectedDocId)
  const effectiveRecord: CpRecordContext | undefined =
    record ??
    (selectedDoc
      ? {
          id: selectedDoc.id,
          title: selectedDoc.title,
          version: selectedDoc.revision,
          status: selectedDoc.status,
          snapshot: {
            docTitle: selectedDoc.title,
            docType: selectedDoc.type,
            department: selectedDoc.area,
            owner: selectedDoc.owner,
            currentSummary: selectedDoc.changeSummary,
          },
        }
      : undefined)

  const [title, setTitle] = useState(() => (isRevision && effectiveRecord ? `Revision request: ${effectiveRecord.id} – ${effectiveRecord.title}` : ''))
  // const [fields, setFields] = useState<Record<string, string>>(() => {
  //   if (isRevision && effectiveRecord) return { ...effectiveRecord.snapshot, currentVersion: String(effectiveRecord.version), currentStatus: effectiveRecord.status }
  //   return module === 'DMS' ? { preparer: signer.name } : {}
  // })

  const [fields, setFields] = useState<Record<string, string>>((): Record<string, string> => {
  if (isRevision && effectiveRecord) {
    return {
      ...effectiveRecord.snapshot,
      currentVersion: String(effectiveRecord.version),
      currentStatus: effectiveRecord.status,
    }
  }
  return module === 'DMS' ? { preparer: signer.name } : {}
})
  const [print, setPrint] = useState(() => ({
    recordType: parent?.print?.recordType ?? '',
    revision: parent?.print?.revision ?? (effectiveRecord ? String(effectiveRecord.version) : ''),
    copies: '1',
    purpose: '',
    responsible: '',
    distribution: parent?.print?.distribution ?? '',
  }))
  const [reason, setReason] = useState('')
  const [toStatus, setToStatus] = useState('')
  const [effectiveDate, setEffectiveDate] = useState(addDaysIso(1))
  const [dueOn, setDueOn] = useState(addDaysIso(14))
  const [training, setTraining] = useState(true)
  const [attachments, setAttachments] = useState<string[]>([])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [esign, setEsign] = useState<EsignRequest | null>(null)

  const currentStatus = effectiveRecord?.status ?? ''
  const statusOptions = cfg.statuses.filter((s) => s !== currentStatus)

  const handleRequestKindChange = (kind: string) => {
    const nextKind = kind === 'Revision Document' ? 'Revision Document' : 'New Document'
    setDocRequestKind(nextKind)
    setErrors({})
    if (nextKind === 'New Document') {
      setSelectedDocId('')
      setTitle('')
      setFields({ preparer: signer.name })
    } else if (effectiveRecord) {
      setTitle(`Revision request: ${effectiveRecord.id} – ${effectiveRecord.title}`)
      setFields({ ...effectiveRecord.snapshot, currentVersion: String(effectiveRecord.version), currentStatus: effectiveRecord.status })
    } else {
      setFields({})
    }
  }

  const handleSelectExistingDoc = (label: string) => {
    const docId = label.split(' · ')[0]
    const doc = documents.find((d) => d.id === docId)
    setSelectedDocId(doc?.id ?? '')
    if (doc) {
      setTitle(`Revision request: ${doc.id} – ${doc.title}`)
      setFields({
        docTitle: doc.title,
        docType: doc.type,
        department: doc.area,
        currentVersion: String(doc.revision),
        currentStatus: doc.status,
        owner: doc.owner,
        currentSummary: doc.changeSummary,
      })
    }
  }

  const handleFieldChange = (k: string, v: string) => {
    setFields((prev) => {
      const next = { ...prev, [k]: v }
      if (module === 'DMS' && activeProcess === 'new' && k === 'docType') {
        const prefix = DOCUMENT_PREFIX[v as DocumentType] ?? 'DOC'
        const maxNum = Math.max(0, ...documents.filter((d) => d.id.startsWith(`${prefix}-`)).map((d) => Number(d.id.split('-')[1]) || 0))
        next.proposedNumber = `${prefix}-${String(maxNum + 1).padStart(4, '0')}`
      }
      if (module === 'DMS' && activeProcess === 'new' && k === 'docTitle' && !title.trim()) {
        setTitle(`New ${next.docType || 'document'}: ${v}`)
      }
      return next
    })
  }

  const create = () => {
    const e: Record<string, string> = { ...missingRequired(defs, fields) }
    if (!title.trim()) e.title = 'Enter a request title.'
    if (isDmsNewOrRev && isRevision && !effectiveRecord) e.existingDoc = 'Select the existing document to revise.'
    if (isPrintLike) {
      if (!print.recordType) e.recordType = 'Select the record type.'
      const copies = Number(print.copies)
      if (!Number.isInteger(copies) || copies < 1 || copies > 50) e.copies = 'Enter between 1 and 50 copies.'
      if (!print.purpose.trim()) e.purpose = 'Enter the purpose of printing.'
      if (!print.responsible.trim()) e.responsible = 'Enter the responsible person.'
      if (!print.distribution.trim()) e.distribution = 'Enter the distribution location.'
      if (activeProcess === 'reprint' && !reason.trim()) e.reason = 'Enter the reason for re-print.'
    }
    if (activeProcess === 'status') {
      if (!toStatus) e.toStatus = 'Select the proposed status.'
      if (!effectiveDate) e.effectiveDate = 'Enter the effective date.'
      if (!reason.trim()) e.reason = 'Enter the reason for the status change.'
    }
    setErrors(e)
    if (Object.keys(e).length) return
    setEsign({
      recordId: effectiveRecord?.id ?? 'NEW',
      module: cfg.esign,
      activity: `Create ${cfg.processTitles[activeProcess]} – ${title.trim()}`,
      reasons: ['Request created as draft', 'Details entered are accurate'],
      confirmLabel: 'Sign and create draft',
      onSigned: (sig) => commit(sig.id),
    })
  }

  const commit = (sigId: string) => {
    const created = createRequest(
      {
        module,
        process: activeProcess,
        recordId: effectiveRecord?.id,
        recordTitle: effectiveRecord?.title,
        title: title.trim(),
        fields: activeProcess === 'status' || activeProcess === 'reprint' ? { ...fields, reason } : fields,
        attachments,
        dueOn,
        trainingRequired: activeProcess === 'new' || isRevision ? (module === 'DMS' ? (isQa ? training : true) : training) : false,
        version: isRevision && effectiveRecord ? effectiveRecord.version + 1 : isPrintLike && effectiveRecord ? effectiveRecord.version : undefined,
        parentId: parent?.id,
        print: isPrintLike ? { ...print, copies: Number(print.copies) } : undefined,
        statusChange: activeProcess === 'status' ? { from: currentStatus, to: toStatus, effectiveDate } : undefined,
      },
      signer,
    )
    toast.success(`${created.id} created as draft`, { description: `Signed ${sigId}` })
    onCreated(created.id)
  }

  const setP = (k: keyof typeof print) => (v: string) => setPrint((p) => ({ ...p, [k]: v }))
  const docOptions = documents.filter((d) => d.status !== 'Obsolete' && d.status !== 'Cancelled').map((d) => `${d.id} · ${d.title}`)
  const currentDocLabel = selectedDoc ? `${selectedDoc.id} · ${selectedDoc.title}` : ''

  return (
    <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
      <DialogHeader>
        <DialogTitle>{cfg.processTitles[activeProcess]}</DialogTitle>
        <DialogDescription>
          {effectiveRecord ? `Linked ${cfg.noun}: ${effectiveRecord.id} · ${effectiveRecord.title}. ` : ''}
          {parent ? `Re-print of issued print request ${parent.id}. ` : ''}
          The request is saved as a draft. Reviewers, approver and e-signature are captured on submission.
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-5">
        {isDmsNewOrRev && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor={`${id}-kind`}>Document request type</FieldLabel>
              <SimpleSelect id={`${id}-kind`} value={docRequestKind} onChange={handleRequestKindChange} options={['New Document', 'Revision Document']} placeholder="Select type" disabled={Boolean(record)} />
            </Field>
            {isRevision && !record && (
              <Field data-invalid={Boolean(errors.existingDoc) || undefined}>
                <FieldLabel htmlFor={`${id}-existing`}>Select existing document to revise</FieldLabel>
                <SimpleSelect id={`${id}-existing`} value={currentDocLabel} onChange={handleSelectExistingDoc} options={docOptions} placeholder="Choose document" invalid={Boolean(errors.existingDoc)} />
                {errors.existingDoc && <FieldError>{errors.existingDoc}</FieldError>}
              </Field>
            )}
          </div>
        )}

        <Field data-invalid={Boolean(errors.title) || undefined}>
          <FieldLabel htmlFor={`${id}-title`}>Request title</FieldLabel>
          <Input id={`${id}-title`} value={title} onChange={(e) => setTitle(e.target.value)} aria-invalid={Boolean(errors.title) || undefined} />
          {errors.title && <FieldError>{errors.title}</FieldError>}
        </Field>

        {defs.length > 0 && <FieldGrid defs={defs} values={fields} onChange={handleFieldChange} errors={errors} />}

        {isPrintLike && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field data-invalid={Boolean(errors.recordType) || undefined}>
              <FieldLabel htmlFor={`${id}-rt`}>Record type to print</FieldLabel>
              <SimpleSelect id={`${id}-rt`} value={print.recordType} onChange={setP('recordType')} options={cfg.printRecordTypes} placeholder="Select" invalid={Boolean(errors.recordType)} disabled={Boolean(parent)} />
              {errors.recordType && <FieldError>{errors.recordType}</FieldError>}
            </Field>
            <Field>
              <FieldLabel htmlFor={`${id}-rev`}>Version / revision</FieldLabel>
              <Input id={`${id}-rev`} value={print.revision} readOnly className="bg-muted/40" />
            </Field>
            <Field data-invalid={Boolean(errors.copies) || undefined}>
              <FieldLabel htmlFor={`${id}-copies`}>Number of copies</FieldLabel>
              <Input id={`${id}-copies`} type="number" min={1} max={50} value={print.copies} onChange={(e) => setP('copies')(e.target.value)} aria-invalid={Boolean(errors.copies) || undefined} />
              {errors.copies && <FieldError>{errors.copies}</FieldError>}
            </Field>
            <Field data-invalid={Boolean(errors.responsible) || undefined}>
              <FieldLabel htmlFor={`${id}-resp`}>Responsible person</FieldLabel>
              <SimpleSelect id={`${id}-resp`} value={print.responsible} onChange={setP('responsible')} options={REVIEWER_OPTIONS} placeholder="Select" invalid={Boolean(errors.responsible)} />
              {errors.responsible && <FieldError>{errors.responsible}</FieldError>}
            </Field>
            <Field data-invalid={Boolean(errors.purpose) || undefined} className="sm:col-span-2">
              <FieldLabel htmlFor={`${id}-purpose`}>Purpose of printing</FieldLabel>
              <Input id={`${id}-purpose`} value={print.purpose} onChange={(e) => setP('purpose')(e.target.value)} aria-invalid={Boolean(errors.purpose) || undefined} />
              {errors.purpose && <FieldError>{errors.purpose}</FieldError>}
            </Field>
            <Field data-invalid={Boolean(errors.distribution) || undefined} className="sm:col-span-2">
              <FieldLabel htmlFor={`${id}-dist`}>Distribution location</FieldLabel>
              <Input id={`${id}-dist`} value={print.distribution} onChange={(e) => setP('distribution')(e.target.value)} aria-invalid={Boolean(errors.distribution) || undefined} />
              {errors.distribution && <FieldError>{errors.distribution}</FieldError>}
            </Field>
          </div>
        )}

        {activeProcess === 'status' && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor={`${id}-from`}>Current status</FieldLabel>
              <Input id={`${id}-from`} value={currentStatus} readOnly className="bg-muted/40" />
            </Field>
            <Field data-invalid={Boolean(errors.toStatus) || undefined}>
              <FieldLabel htmlFor={`${id}-to`}>Proposed status</FieldLabel>
              <SimpleSelect id={`${id}-to`} value={toStatus} onChange={setToStatus} options={statusOptions} placeholder="Select" invalid={Boolean(errors.toStatus)} />
              {errors.toStatus && <FieldError>{errors.toStatus}</FieldError>}
            </Field>
            <Field data-invalid={Boolean(errors.effectiveDate) || undefined}>
              <FieldLabel htmlFor={`${id}-eff`}>Effective date</FieldLabel>
              <Input id={`${id}-eff`} type="date" value={effectiveDate} onChange={(e) => setEffectiveDate(e.target.value)} aria-invalid={Boolean(errors.effectiveDate) || undefined} />
              {errors.effectiveDate && <FieldError>{errors.effectiveDate}</FieldError>}
            </Field>
          </div>
        )}

        {(activeProcess === 'status' || activeProcess === 'reprint') && (
          <Field data-invalid={Boolean(errors.reason) || undefined}>
            <FieldLabel htmlFor={`${id}-reason`}>{activeProcess === 'status' ? 'Reason for status change / inactivation' : 'Reason for re-print'}</FieldLabel>
            <Textarea id={`${id}-reason`} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} aria-invalid={Boolean(errors.reason) || undefined} />
            {errors.reason && <FieldError>{errors.reason}</FieldError>}
          </Field>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor={`${id}-due`}>Target completion date</FieldLabel>
            <Input id={`${id}-due`} type="date" value={dueOn} onChange={(e) => setDueOn(e.target.value)} />
          </Field>
          {(activeProcess === 'new' || isRevision) && (module !== 'DMS' || isQa) && (
            <Field orientation="horizontal" className="self-end">
              <Checkbox id={`${id}-training`} checked={training} onCheckedChange={(v) => setTraining(Boolean(v))} />
              <FieldLabel htmlFor={`${id}-training`} className="font-normal">
                Training required before {cfg.publishVerb.toLowerCase()}
              </FieldLabel>
            </Field>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium">Supporting attachments</span>
          <AttachmentPicker value={attachments} onChange={setAttachments} />
        </div>
      </div>

      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={create}>Create draft request</Button>
      </DialogFooter>
      <EsignModal request={esign} onClose={() => setEsign(null)} />
    </DialogContent>
  )
}