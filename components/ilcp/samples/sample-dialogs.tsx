'use client'

import { useId, useState } from 'react'
import { toast } from 'sonner'
import { Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { SimpleSelect } from '@/components/ilcp/simple-select'
import { SampleLabel, staticNotice } from '@/components/ilcp/samples/sample-shared'
import { useSampleEsign } from '@/components/ilcp/samples/sample-esign'
import { ESIGN } from '@/lib/esign-catalog'
import { DEMO_TODAY } from '@/lib/format'
import { ANALYSTS, SAMPLE_PRIORITIES, type Sample } from '@/lib/sample-data'

export type SampleDialog = 'allocate' | 'transfer' | 'disposal' | 'label' | null

function FormDialog({
  open,
  onOpenChange,
  title,
  description,
  submitLabel,
  onSubmit,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  submitLabel: string
  onSubmit: () => void
  children: React.ReactNode
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            onSubmit()
            onOpenChange(false)
          }}
        >
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          <FieldGroup className="grid gap-4 sm:grid-cols-2">{children}</FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{submitLabel}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function SampleDialogs({ sample, open, onOpenChange }: { sample: Sample; open: SampleDialog; onOpenChange: (dialog: SampleDialog) => void }) {
  const uid = useId()
  const [analyst, setAnalyst] = useState(sample.assignedAnalyst ?? '')
  const [priority, setPriority] = useState<string>(sample.priority)
  const [disposalMethod, setDisposalMethod] = useState('')
  const now = DEMO_TODAY.slice(0, 16)
  const close = (o: boolean) => !o && onOpenChange(null)
  const { sign, modal } = useSampleEsign()

  return (
    <>
      {modal}
      <FormDialog
        open={open === 'allocate'}
        onOpenChange={close}
        title={sample.assignedAnalyst ? `Reassign ${sample.id}` : `Allocate ${sample.id}`}
        description="Assign an analyst, confirm the requested tests and set the due date. You sign the allocation next."
        submitLabel={sample.assignedAnalyst ? 'Reassign' : 'Allocate analyst'}
        onSubmit={() =>
          sign({
            ...ESIGN.sample.allocate,
            recordId: sample.id,
            activity: `${sample.assignedAnalyst ? 'Reassign' : 'Allocate'} sample to ${analyst || 'analyst'}`,
            confirmLabel: 'Sign and allocate',
            onSigned: () => toast.success(staticNotice(`${sample.id} allocated to ${analyst || 'analyst'}`)),
          })
        }
      >
        <Field>
          <FieldLabel htmlFor={`${uid}-analyst`}>Analyst</FieldLabel>
          <SimpleSelect id={`${uid}-analyst`} value={analyst} onChange={setAnalyst} options={ANALYSTS} placeholder="Select analyst" />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${uid}-priority`}>Priority</FieldLabel>
          <SimpleSelect id={`${uid}-priority`} value={priority} onChange={setPriority} options={SAMPLE_PRIORITIES} placeholder="Select" />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${uid}-due`}>Due date</FieldLabel>
          <Input id={`${uid}-due`} type="date" defaultValue={sample.dueDate.slice(0, 10)} />
        </Field>
        <Field className="sm:col-span-2">
          <FieldLabel>Requested tests</FieldLabel>
          <ul className="flex flex-wrap gap-1.5">
            {sample.requestedTests.map((t) => (
              <li key={t} className="rounded-md border bg-muted/50 px-2 py-0.5 text-xs">
                {t}
              </li>
            ))}
          </ul>
        </Field>
        <Field className="sm:col-span-2">
          <FieldLabel htmlFor={`${uid}-notes`}>Assignment notes</FieldLabel>
          <Textarea id={`${uid}-notes`} rows={2} defaultValue={sample.allocation?.notes} />
        </Field>
      </FormDialog>

      <FormDialog
        open={open === 'transfer'}
        onOpenChange={close}
        title="Record custody transfer"
        description={`Log a movement of ${sample.id} between custodians or locations.`}
        submitLabel="Record transfer"
        onSubmit={() =>
          sign({
            ...ESIGN.sample.transfer,
            recordId: sample.id,
            confirmLabel: 'Sign and record',
            onSigned: () => toast.success(staticNotice('Custody transfer recorded')),
          })
        }
      >
        <Field>
          <FieldLabel htmlFor={`${uid}-from`}>From custodian</FieldLabel>
          <Input id={`${uid}-from`} defaultValue={sample.custodian} />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${uid}-to`}>To custodian</FieldLabel>
          <Input id={`${uid}-to`} placeholder="Name or store" />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${uid}-loc`}>To location</FieldLabel>
          <Input id={`${uid}-loc`} placeholder="Room · rack · shelf" />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${uid}-at`}>Transfer date and time</FieldLabel>
          <Input id={`${uid}-at`} type="datetime-local" defaultValue={now} />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${uid}-qty`}>Quantity transferred</FieldLabel>
          <Input id={`${uid}-qty`} placeholder={`e.g. 20 ${sample.unit}`} />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${uid}-cond`}>Condition on transfer</FieldLabel>
          <Input id={`${uid}-cond`} placeholder="Sealed, intact…" />
        </Field>
        <Field className="sm:col-span-2">
          <FieldLabel htmlFor={`${uid}-reason`}>Transfer reason</FieldLabel>
          <Textarea id={`${uid}-reason`} rows={2} />
        </Field>
      </FormDialog>

      <FormDialog
        open={open === 'disposal'}
        onOpenChange={close}
        title={`Record disposal of ${sample.id}`}
        description="Disposal is irreversible. The authorised person's signature is applied when the record is saved."
        submitLabel="Record disposal"
        onSubmit={() =>
          sign({
            ...ESIGN.sample.disposal,
            recordId: sample.id,
            destructive: true,
            confirmLabel: 'Sign and dispose',
            onSigned: () => toast.success(staticNotice(`Disposal of ${sample.id} recorded`)),
          })
        }
      >
        <Field className="sm:col-span-2">
          <FieldLabel htmlFor={`${uid}-method`}>Disposal method</FieldLabel>
          <SimpleSelect
            id={`${uid}-method`}
            value={disposalMethod}
            onChange={setDisposalMethod}
            options={['Incineration', 'Autoclave then bio-waste', 'Chemical neutralisation', 'Return to vendor', 'Shred and recycle']}
            placeholder="Select method"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${uid}-ddate`}>Disposal date</FieldLabel>
          <Input id={`${uid}-ddate`} type="date" defaultValue={DEMO_TODAY.slice(0, 10)} />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${uid}-dqty`}>Quantity disposed</FieldLabel>
          <Input id={`${uid}-dqty`} defaultValue={sample.retention.quantity} />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${uid}-auth`}>Authorised person</FieldLabel>
          <Input id={`${uid}-auth`} defaultValue="Dr. Arjun Menon" />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${uid}-wit`}>Witness</FieldLabel>
          <Input id={`${uid}-wit`} />
        </Field>
        <Field className="sm:col-span-2">
          <FieldLabel htmlFor={`${uid}-dnotes`}>Notes</FieldLabel>
          <Textarea id={`${uid}-dnotes`} rows={2} />
        </Field>
      </FormDialog>

      <Dialog open={open === 'label'} onOpenChange={close}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Label preview · {sample.id}</DialogTitle>
            <DialogDescription>Static preview. The QR code and barcode are placeholders.</DialogDescription>
          </DialogHeader>
          <div className="flex justify-center py-2">
            <SampleLabel sample={sample} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(null)}>
              Close
            </Button>
            <Button
              onClick={() => {
                toast.success(staticNotice(`Label for ${sample.id} sent to printer`))
                onOpenChange(null)
              }}
            >
              <Printer data-icon="inline-start" />
              Print label
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
