'use client'

import { useId, useState, type ReactNode } from 'react'
import { ShieldCheck } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { recordSignature, type SignatureEvent, type Signer } from '@/lib/qms-flow'
import type { EsignModule } from '@/lib/esign-catalog'
import { SimpleSelect } from '../simple-select'
import { useRole } from '../role-store'

export function useSigner(): Signer & { canSign: boolean } {
  const { role, persona } = useRole()
  return { name: persona.name, userId: persona.userId, role, canSign: role !== 'Auditor' && role !== 'Viewer' }
}

export interface EsignRequest {
  recordId: string
  module?: EsignModule
  activity: string
  reasons: readonly string[]
  confirmLabel?: string
  destructive?: boolean
  /** Defaults to an optional "Comments" box; every signature can carry a comment. */
  commentLabel?: string
  commentRequired?: boolean
  /** Person picker inside the signature block, e.g. "Select reviewer". */
  selectPerson?: { label: string; options: string[]; initial?: string }
  /** Extra fields shown above the signature block, e.g. a transfer form. Return an error string to block. */
  extra?: ReactNode
  validateExtra?: () => string | null
  onSigned: (signature: SignatureEvent, comment: string, selectedPerson: string) => void
}

export function EsignModal({ request, onClose }: { request: EsignRequest | null; onClose: () => void }) {
  if (!request) return null
  return <EsignModalBody key={request.activity + request.recordId} request={request} onClose={onClose} />
}

function EsignModalBody({ request, onClose }: { request: EsignRequest; onClose: () => void }) {
  const id = useId()
  const signer = useSigner()
  const [reason, setReason] = useState(request.reasons.length === 1 ? request.reasons[0] : '')
  const [userId, setUserId] = useState('')
  const [password, setPassword] = useState('')
  const [comment, setComment] = useState('')
  const [person, setPerson] = useState(request.selectPerson?.initial ?? '')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [now] = useState(() => new Date())
  const commentLabel = request.commentLabel ?? 'Comments'

  const confirm = () => {
    const e: Record<string, string> = {}
    const extraError = request.validateExtra?.()
    if (extraError) e.extra = extraError
    if (request.selectPerson && !person) e.person = `${request.selectPerson.label} is required.`
    if (!reason) e.reason = 'Select the reason for signing.'
    if (request.commentRequired && !comment.trim()) e.comment = `${commentLabel} is required.`
    if (!userId.trim()) e.userId = 'Enter your user ID.'
    else if (userId.trim().toLowerCase() !== signer.userId.toLowerCase()) e.userId = 'User ID does not match the logged-in user.'
    if (!password) e.password = 'Enter your password.'
    setErrors(e)
    if (Object.keys(e).length) return
    const sig = recordSignature(request.recordId, request.activity, reason, signer, { module: request.module, comment: comment.trim() || undefined })
    request.onSigned(sig, comment.trim(), person)
    onClose()
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-primary" aria-hidden />
            {request.module ? `${request.module} · Electronic signature` : 'Electronic signature'}
          </DialogTitle>
          <DialogDescription>Confirm your identity to complete this action. The action is not applied until you sign.</DialogDescription>
        </DialogHeader>

        <form
          noValidate
          className="flex flex-col gap-5"
          onSubmit={(ev) => {
            ev.preventDefault()
            confirm()
          }}
        >
          {request.extra && (
            <div className="flex flex-col gap-3">
              {request.extra}
              {errors.extra && <p className="text-sm text-destructive">{errors.extra}</p>}
            </div>
          )}

          <dl className="grid grid-cols-1 gap-3 rounded-lg border bg-muted/40 p-3 text-sm sm:grid-cols-2">
            {request.module && (
              <div className="flex flex-col gap-0.5">
                <dt className="text-xs text-muted-foreground">Module</dt>
                <dd className="font-medium">{request.module}</dd>
              </div>
            )}
            <div className="flex flex-col gap-0.5">
              <dt className="text-xs text-muted-foreground">Record</dt>
              <dd className="font-medium">{request.recordId.startsWith('NEW') ? 'New record' : request.recordId}</dd>
            </div>
            <div className="flex flex-col gap-0.5 sm:col-span-2">
              <dt className="text-xs text-muted-foreground">Activity</dt>
              <dd className="font-medium">{request.activity}</dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-xs text-muted-foreground">Date and time</dt>
              <dd className="font-medium tabular-nums">
                {now.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-xs text-muted-foreground">Logged-in user</dt>
              <dd className="font-medium">
                {signer.name} · {signer.role}
              </dd>
            </div>
          </dl>

          <FieldGroup>
            {request.selectPerson && (
              <Field data-invalid={errors.person ? true : undefined}>
                <FieldLabel htmlFor={`${id}-person`}>{request.selectPerson.label}</FieldLabel>
                <SimpleSelect id={`${id}-person`} value={person} onChange={setPerson} options={request.selectPerson.options} placeholder="Select person" invalid={Boolean(errors.person)} />
                {errors.person ? <FieldError>{errors.person}</FieldError> : <FieldDescription>The record is routed to this person after you sign.</FieldDescription>}
              </Field>
            )}
            <Field data-invalid={errors.reason ? true : undefined}>
              <FieldLabel htmlFor={`${id}-reason`}>Reason for e-sign</FieldLabel>
              <SimpleSelect id={`${id}-reason`} value={reason} onChange={setReason} options={[...request.reasons]} placeholder="Select reason" invalid={Boolean(errors.reason)} />
              {errors.reason && <FieldError>{errors.reason}</FieldError>}
            </Field>
            <Field data-invalid={errors.comment ? true : undefined}>
              <FieldLabel htmlFor={`${id}-comment`}>
                {commentLabel}
                {!request.commentRequired && <span className="font-normal text-muted-foreground"> (optional)</span>}
              </FieldLabel>
              <Textarea id={`${id}-comment`} rows={3} value={comment} onChange={(e) => setComment(e.target.value)} aria-invalid={errors.comment ? true : undefined} />
              {errors.comment && <FieldError>{errors.comment}</FieldError>}
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={errors.userId ? true : undefined}>
                <FieldLabel htmlFor={`${id}-user`}>User ID</FieldLabel>
                <Input id={`${id}-user`} autoComplete="username" value={userId} onChange={(e) => setUserId(e.target.value)} aria-invalid={errors.userId ? true : undefined} />
                {errors.userId ? <FieldError>{errors.userId}</FieldError> : <FieldDescription>Demo user ID: {signer.userId}</FieldDescription>}
              </Field>
              <Field data-invalid={errors.password ? true : undefined}>
                <FieldLabel htmlFor={`${id}-password`}>Password</FieldLabel>
                <Input id={`${id}-password`} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={errors.password ? true : undefined} />
                {errors.password && <FieldError>{errors.password}</FieldError>}
              </Field>
            </div>
          </FieldGroup>

          <Alert>
            <AlertDescription className="text-xs">
              Prototype: the password is not verified against an identity provider and is never stored or written to the audit trail. This is not a Part 11-compliant signature until it is connected to authenticated backend services.
            </AlertDescription>
          </Alert>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant={request.destructive ? 'destructive' : 'default'}>
              {request.confirmLabel ?? 'Confirm'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
