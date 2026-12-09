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
import { EsignModal, type EsignRequest } from '../qms/esign-modal'
import { AttachmentPicker } from '../qms/qms-ui'
import { SimpleSelect } from '../simple-select'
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
  const { process, parent } = target
  const { signer } = useCpAccess(module)
  const id = useId()
  const isRevision = process === 'revReq'
  const isPrintLike = process === 'print' || process === 'reprint'
  const defs = process === 'new' ? cfg.newFields : isRevision ? cfg.revisionFields : []

  const [title, setTitle] = useState('')
  const [fields, setFields] = useState<Record<string, string>>(() => {
    if (isRevision && record) return { ...record.snapshot, currentVersion: String(record.version), currentStatus: record.status }
    return {}
  })
  const [print, setPrint] = useState(() => ({
    recordType: parent?.print?.recordType ?? '',
    revision: parent?.print?.revision ?? (record ? String(record.version) : ''),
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

  const currentStatus = record?.status ?? ''
  const statusOptions = cfg.statuses.filter((s) => s !== currentStatus)

  const create = () => {
    const e: Record<string, string> = { ...missingRequired(defs, fields) }
    if (!title.trim()) e.title = 'Enter a request title.'
    if (isPrintLike) {
      if (!print.recordType) e.recordType = 'Select the record type.'
      const copies = Number(print.copies)
      if (!Number.isInteger(copies) || copies < 1 || copies > 50) e.copies = 'Enter between 1 and 50 copies.'
      if (!print.purpose.trim()) e.purpose = 'Enter the purpose of printing.'
      if (!print.responsible.trim()) e.responsible = 'Enter the responsible person.'
      if (!print.distribution.trim()) e.distribution = 'Enter the distribution location.'
      if (process === 'reprint' && !reason.trim()) e.reason = 'Enter the reason for re-print.'
    }
    if (process === 'status') {
      if (!toStatus) e.toStatus = 'Select the proposed status.'
      if (!effectiveDate) e.effectiveDate = 'Enter the effective date.'
      if (!reason.trim()) e.reason = 'Enter the reason for the status change.'
    }
    setErrors(e)
    if (Object.keys(e).length) return
    setEsign({
      recordId: record?.id ?? 'NEW',
      module: cfg.esign,
      activity: `Create ${cfg.processTitles[process]} – ${title.trim()}`,
      reasons: ['Request created as draft', 'Details entered are accurate'],
      confirmLabel: 'Sign and create draft',
      onSigned: (sig) => commit(sig.id),
    })
  }

  const commit = (sigId: string) => {
    const created = createRequest(
      {
        module,
        process,
        recordId: record?.id,
        recordTitle: record?.title,
        title: title.trim(),
        fields: process === 'status' || process === 'reprint' ? { ...fields, reason } : fields,
        attachments,
        dueOn,
        trainingRequired: process === 'new' || isRevision ? training : false,
        version: isRevision && record ? record.version + 1 : isPrintLike && record ? record.version : undefined,
        parentId: parent?.id,
        print: isPrintLike ? { ...print, copies: Number(print.copies) } : undefined,
        statusChange: process === 'status' ? { from: currentStatus, to: toStatus, effectiveDate } : undefined,
      },
      signer,
    )
    toast.success(`${created.id} created as draft`, { description: `Signed ${sigId}` })
    onCreated(created.id)
  }

  const setP = (k: keyof typeof print) => (v: string) => setPrint((p) => ({ ...p, [k]: v }))

  return (
    <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
      <DialogHeader>
        <DialogTitle>{cfg.processTitles[process]}</DialogTitle>
        <DialogDescription>
          {record ? `Linked ${cfg.noun}: ${record.id} · ${record.title}. ` : ''}
          {parent ? `Re-print of issued print request ${parent.id}. ` : ''}
          The request is saved as a draft. Reviewers, approver and e-signature are captured on submission.
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-5">
        <Field data-invalid={Boolean(errors.title) || undefined}>
          <FieldLabel htmlFor={`${id}-title`}>Request title</FieldLabel>
          <Input id={`${id}-title`} value={title} onChange={(e) => setTitle(e.target.value)} aria-invalid={Boolean(errors.title) || undefined} />
          {errors.title && <FieldError>{errors.title}</FieldError>}
        </Field>

        {defs.length > 0 && <FieldGrid defs={defs} values={fields} onChange={(k, v) => setFields((f) => ({ ...f, [k]: v }))} errors={errors} />}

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

        {process === 'status' && (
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

        {(process === 'status' || process === 'reprint') && (
          <Field data-invalid={Boolean(errors.reason) || undefined}>
            <FieldLabel htmlFor={`${id}-reason`}>{process === 'status' ? 'Reason for status change / inactivation' : 'Reason for re-print'}</FieldLabel>
            <Textarea id={`${id}-reason`} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} aria-invalid={Boolean(errors.reason) || undefined} />
            {errors.reason && <FieldError>{errors.reason}</FieldError>}
          </Field>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor={`${id}-due`}>Target completion date</FieldLabel>
            <Input id={`${id}-due`} type="date" value={dueOn} onChange={(e) => setDueOn(e.target.value)} />
          </Field>
          {(process === 'new' || isRevision) && (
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
