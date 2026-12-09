'use client'

import { useId, useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { SimpleSelect } from '@/components/ilcp/simple-select'
import { formatDate, DEMO_TODAY } from '@/lib/format'
import { SIGNATURE_MEANINGS, type Sop } from '@/lib/sop-data'

export function SopEsignDialog({
  sop,
  open,
  onOpenChange,
  signer,
  action,
  defaultMeaning = SIGNATURE_MEANINGS[0],
  onSigned,
}: {
  sop: Sop
  open: boolean
  onOpenChange: (open: boolean) => void
  signer: string
  action: string
  defaultMeaning?: string
  onSigned: () => void
}) {
  const id = useId()
  const [meaning, setMeaning] = useState<string>(defaultMeaning)
  const [password, setPassword] = useState('')
  const [comment, setComment] = useState('')
  const [attested, setAttested] = useState(false)
  const valid = password.length > 0 && attested && meaning.length > 0

  const reset = (next: boolean) => {
    if (!next) {
      setPassword('')
      setComment('')
      setAttested(false)
      setMeaning(defaultMeaning)
    }
    onOpenChange(next)
  }

  return (
    <Dialog open={open} onOpenChange={reset}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-primary" aria-hidden />
            Electronic signature
          </DialogTitle>
          <DialogDescription>
            {action} {sop.number} version {sop.version}. Signing is equivalent to your handwritten signature (21 CFR Part 11).
          </DialogDescription>
        </DialogHeader>

        <dl className="grid grid-cols-2 gap-3 rounded-lg border bg-muted/40 p-3 text-xs">
          <div className="flex flex-col gap-0.5">
            <dt className="text-muted-foreground">Signer</dt>
            <dd className="font-medium text-foreground">{signer}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-muted-foreground">Signing date</dt>
            <dd className="font-medium text-foreground">{formatDate(DEMO_TODAY)}</dd>
          </div>
          <div className="col-span-2 flex flex-col gap-0.5">
            <dt className="text-muted-foreground">Record</dt>
            <dd className="font-medium text-foreground">
              {sop.number} · {sop.title}
            </dd>
          </div>
        </dl>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (!valid) return
            onSigned()
            reset(false)
          }}
          className="flex flex-col gap-4"
        >
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor={`${id}-meaning`}>Meaning of signature</FieldLabel>
              <SimpleSelect id={`${id}-meaning`} value={meaning} onChange={setMeaning} options={[...SIGNATURE_MEANINGS]} placeholder="Select meaning" />
            </Field>
            <Field>
              <FieldLabel htmlFor={`${id}-user`}>User ID</FieldLabel>
              <Input id={`${id}-user`} value={signer.toLowerCase().replace(/[^a-z]+/g, '.').replace(/^\.|\.$/g, '')} readOnly />
            </Field>
            <Field>
              <FieldLabel htmlFor={`${id}-password`}>Password</FieldLabel>
              <Input id={`${id}-password`} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <FieldDescription>Static preview: any value is accepted and nothing is verified.</FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor={`${id}-comment`}>Comment (optional)</FieldLabel>
              <Textarea id={`${id}-comment`} rows={2} value={comment} onChange={(e) => setComment(e.target.value)} />
            </Field>
            <Field orientation="horizontal">
              <Checkbox id={`${id}-attest`} checked={attested} onCheckedChange={(v) => setAttested(Boolean(v))} />
              <FieldLabel htmlFor={`${id}-attest`} className="font-normal leading-snug">
                I confirm I have read this document and that this signature applies to it.
              </FieldLabel>
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => reset(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!valid}>
              Sign and confirm
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
