'use client'

import { useState } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { toast } from 'sonner'
import { Check, ExternalLink, Fingerprint, KeyRound, Lock, PenLine, Smartphone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { PageHeader } from '@/components/ilcp/page-header'
import { SimpleSelect } from '@/components/ilcp/simple-select'
import { Detail, ProposedTag, SectionCard, staticNotice } from '@/components/ilcp/ops/ops-shared'
import { EsignSubnav, MeaningBadge, PrototypeSignatureWarning, RequestStatusBadge, StepStatusBadge } from '@/components/ilcp/esign/esign-ui'
import { SIGNATURE_MEANINGS, getRequest, type ApprovalStep, type SignatureMeaning, type SignatureRequest } from '@/lib/esign-data'
import { DEMO_TODAY, formatDate, formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'

const FLOW = ['Approval request', 'Review record', 'Confirm identity', 'Signature reason', 'Signature summary', 'Audit trail entry'] as const
const ME = { name: 'Sarah Miller', userId: 'smiller', role: 'QA Manager' }

function FlowStepper({ current }: { current: number }) {
  return (
    <ol className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6" aria-label="Signature flow">
      {FLOW.map((label, i) => {
        const done = i < current
        const active = i === current
        return (
          <li key={label} aria-current={active ? 'step' : undefined} className={cn('flex items-center gap-2 rounded-lg border px-3 py-2 text-xs', active ? 'border-primary bg-primary/5 font-medium text-foreground' : done ? 'bg-card text-foreground' : 'bg-muted/40 text-muted-foreground')}>
            <span className={cn('flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold', done ? 'bg-success text-success-foreground' : active ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
              {done ? <Check className="size-3" aria-hidden /> : i + 1}
            </span>
            {label}
            {done && <span className="sr-only"> (completed)</span>}
          </li>
        )
      })}
    </ol>
  )
}

function ApprovalChain({ steps }: { steps: ApprovalStep[] }) {
  return (
    <ol className="flex flex-col">
      {steps.map((s, i) => (
        <li key={s.order} className="relative flex gap-3 pb-5 last:pb-0">
          {i < steps.length - 1 && <span aria-hidden className="absolute left-3 top-7 h-[calc(100%-1.5rem)] w-px bg-border" />}
          <span className={cn('z-10 flex size-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold', s.status === 'Signed' ? 'border-success bg-success text-success-foreground' : s.status === 'Rejected' ? 'border-destructive bg-destructive text-white' : s.status === 'Pending' ? 'border-warning bg-warning/15 text-warning' : 'bg-muted text-muted-foreground')}>
            {s.order}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-medium">{s.role}</span>
              <span className="text-muted-foreground">{`· ${s.signer}`}</span>
              <StepStatusBadge status={s.status} />
            </span>
            <span className="text-xs text-muted-foreground">{s.signedAt ? `${s.meaning} · ${formatDateTime(s.signedAt)}${s.reason ? ` · “${s.reason}”` : ''}` : `Signature meaning: ${s.meaning}`}</span>
          </div>
        </li>
      ))}
    </ol>
  )
}

function IdentityDialog({ open, onOpenChange, onConfirm }: { open: boolean; onOpenChange: (o: boolean) => void; onConfirm: () => void }) {
  const [password, setPassword] = useState('')
  const [method, setMethod] = useState<'password' | 'otp' | 'biometric'>('password')
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Lock className="size-4" aria-hidden />
            Confirm your identity
          </DialogTitle>
          <DialogDescription>Re-enter your credentials to apply an electronic signature. Prototype: credentials are not checked.</DialogDescription>
        </DialogHeader>
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            onConfirm()
          }}
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sig-user">User ID</Label>
            <Input id="sig-user" value={ME.userId} readOnly className="font-mono" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sig-pass">Password</Label>
            <Input id="sig-pass" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Any value (prototype)" required />
          </div>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 flex items-center gap-2 text-sm font-medium">
              Second factor
              <ProposedTag />
            </legend>
            <div className="grid grid-cols-3 gap-2">
              {([
                ['password', 'None', KeyRound],
                ['otp', 'OTP', Smartphone],
                ['biometric', 'Biometric', Fingerprint],
              ] as const).map(([value, label, Icon]) => (
                <button key={value} type="button" aria-pressed={method === value} onClick={() => setMethod(value)} className={cn('flex flex-col items-center gap-1 rounded-lg border p-2.5 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring', method === value ? 'border-primary bg-primary/5 font-medium' : 'hover:bg-muted')}>
                  <Icon className="size-4" aria-hidden />
                  {label}
                </button>
              ))}
            </div>
            {method === 'otp' && (
              <div className="flex flex-col gap-1.5 rounded-lg border border-dashed p-3">
                <Label htmlFor="sig-otp" className="text-xs">One-time code sent to •••• 4821 (placeholder)</Label>
                <Input id="sig-otp" inputMode="numeric" maxLength={6} placeholder="000000" className="font-mono tracking-[0.4em]" />
              </div>
            )}
            {method === 'biometric' && (
              <div className="flex items-center gap-3 rounded-lg border border-dashed p-3 text-xs text-muted-foreground">
                <Fingerprint className="size-8 text-primary" aria-hidden />
                Fingerprint or face verification placeholder. No device is contacted.
              </div>
            )}
          </fieldset>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!password}>
              Confirm identity
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function EsignDetail({ id }: { id: string }) {
  const request = getRequest(id)
  if (!request) notFound()
  return <EsignFlow request={request} />
}

function EsignFlow({ request }: { request: SignatureRequest }) {
  const myStep = request.steps.find((s) => s.userId === ME.userId)
  const canSign = request.status === 'Pending my signature' && myStep?.status === 'Pending'
  const [step, setStep] = useState(canSign ? 0 : 4)
  const [reviewed, setReviewed] = useState(false)
  const [identityOpen, setIdentityOpen] = useState(false)
  const [decision, setDecision] = useState<'Approve' | 'Reject'>('Approve')
  const [meaning, setMeaning] = useState<string>(myStep?.meaning ?? 'Approved')
  const [reason, setReason] = useState('')
  const signedAt = DEMO_TODAY

  const finalMeaning = (decision === 'Reject' ? 'Rejected' : meaning) as SignatureMeaning
  const existing = myStep?.signedAt ? myStep : undefined
  const summary = canSign
    ? { signer: ME.name, userId: ME.userId, meaning: finalMeaning, at: signedAt, reason: reason || '—', decision }
    : existing
      ? { signer: existing.signer, userId: existing.userId, meaning: existing.meaning, at: existing.signedAt as string, reason: existing.reason ?? '—', decision: existing.status === 'Rejected' ? 'Reject' : 'Approve' }
      : undefined

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'E-signatures', href: '/e-signatures' }, { label: request.id }]}
        eyebrow={`${request.id} · ${request.recordType}`}
        title={request.title}
        description={`${request.recordId} · ${request.version} · Requested by ${request.requestedBy} on ${formatDate(request.requestedAt)} · Due ${formatDate(request.due)}`}
        meta={<RequestStatusBadge status={request.status} />}
        actions={
          <Button variant="outline" render={<Link href={request.href} />} nativeButton={false}>
            <ExternalLink data-icon="inline-start" />
            Open record
          </Button>
        }
      />
      <EsignSubnav />
      <div className="flex flex-col gap-6">
        <PrototypeSignatureWarning />
        <FlowStepper current={step} />

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="flex flex-col gap-6 lg:col-span-2">
            {step === 0 && (
              <SectionCard title="Approval request" description="You have been asked to sign this record.">
                <dl className="grid gap-4 sm:grid-cols-2">
                  <Detail label="Record">{`${request.recordType} · ${request.recordId}`}</Detail>
                  <Detail label="Version">{request.version}</Detail>
                  <Detail label="Module">{request.module}</Detail>
                  <Detail label="Your role">{myStep?.role ?? '—'}</Detail>
                  <Detail label="Requested signature meaning">{myStep ? <MeaningBadge meaning={myStep.meaning} /> : '—'}</Detail>
                  <Detail label="Due">{formatDate(request.due)}</Detail>
                  <Detail label="Purpose" className="sm:col-span-2">{request.summary}</Detail>
                </dl>
                <div className="flex justify-end">
                  <Button onClick={() => setStep(1)}>Review record</Button>
                </div>
              </SectionCard>
            )}

            {step === 1 && (
              <SectionCard title="Review record" description={`${request.recordId} · ${request.version}`}>
                <div className="flex flex-col gap-3 rounded-lg border bg-muted/30 p-4">
                  <p className="text-sm">{request.summary}</p>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Changes in this version</h3>
                  <ul className="flex list-disc flex-col gap-1 pl-5 text-sm">
                    {request.changes.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                  <Link href={request.href} className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
                    View full record
                    <ExternalLink className="size-3.5" aria-hidden />
                  </Link>
                </div>
                <div className="flex items-start gap-2">
                  <Checkbox id="sig-reviewed" checked={reviewed} onCheckedChange={(v) => setReviewed(Boolean(v))} />
                  <Label htmlFor="sig-reviewed" className="text-sm font-normal leading-snug">
                    {`I have reviewed ${request.recordId} ${request.version} in full and understand the meaning of my signature.`}
                  </Label>
                </div>
                <div className="flex justify-between gap-2">
                  <Button variant="outline" onClick={() => setStep(0)}>Back</Button>
                  <Button disabled={!reviewed} onClick={() => { setStep(2); setIdentityOpen(true) }}>
                    <PenLine data-icon="inline-start" />
                    Sign record
                  </Button>
                </div>
              </SectionCard>
            )}

            {step === 2 && (
              <SectionCard title="Confirm identity" description="Re-authentication is required at the point of signing.">
                <p className="text-sm text-muted-foreground">The identity confirmation dialog must be completed to continue.</p>
                <div className="flex justify-between gap-2">
                  <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
                  <Button onClick={() => setIdentityOpen(true)}>
                    <Lock data-icon="inline-start" />
                    Open identity check
                  </Button>
                </div>
              </SectionCard>
            )}

            {step === 3 && (
              <SectionCard title="Signature reason" description="Choose your decision and the meaning of this signature.">
                <fieldset className="flex flex-col gap-2">
                  <legend className="mb-1 text-sm font-medium">Approval decision</legend>
                  <div className="grid grid-cols-2 gap-2">
                    {(['Approve', 'Reject'] as const).map((d) => (
                      <button key={d} type="button" aria-pressed={decision === d} onClick={() => setDecision(d)} className={cn('rounded-lg border px-3 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring', decision === d ? (d === 'Approve' ? 'border-success bg-success/10 font-medium text-success' : 'border-destructive bg-destructive/10 font-medium text-destructive') : 'hover:bg-muted')}>
                        {d}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="sig-meaning">Signature meaning</Label>
                    <SimpleSelect id="sig-meaning" value={decision === 'Reject' ? 'Rejected' : meaning} onChange={setMeaning} options={SIGNATURE_MEANINGS.filter((m) => m !== 'Rejected')} placeholder="Meaning" disabled={decision === 'Reject'} />
                  </div>
                  <Detail label="Timestamp (applied at signing)">
                    <span className="font-mono text-sm">{`${formatDateTime(signedAt)} UTC`}</span>
                  </Detail>
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="sig-reason">{decision === 'Reject' ? 'Reason for rejection (required)' : 'Reason / comment (required)'}</Label>
                  <Textarea id="sig-reason" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Content reviewed and acceptance criteria met" />
                </div>
                <div className="flex justify-between gap-2">
                  <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
                  <Button disabled={!reason.trim()} variant={decision === 'Reject' ? 'destructive' : 'default'} onClick={() => setStep(4)}>
                    {decision === 'Reject' ? 'Apply rejection' : 'Apply signature'}
                  </Button>
                </div>
              </SectionCard>
            )}

            {step >= 4 && summary && (
              <SectionCard title="Signature summary" description="Signature manifestation as it would appear on the record and printouts.">
                <div className="flex flex-col gap-4 rounded-lg border-2 border-dashed border-primary/30 bg-primary/5 p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                    <PenLine className="size-4" aria-hidden />
                    Electronically signed (prototype manifestation)
                  </div>
                  <dl className="grid gap-4 sm:grid-cols-2">
                    <Detail label="Signer">{summary.signer}</Detail>
                    <Detail label="User ID"><span className="font-mono">{summary.userId}</span></Detail>
                    <Detail label="Meaning"><MeaningBadge meaning={summary.meaning} /></Detail>
                    <Detail label="Decision">{summary.decision}</Detail>
                    <Detail label="Date and time (UTC)"><span className="font-mono">{formatDateTime(summary.at)}</span></Detail>
                    <Detail label="Record / version">{`${request.recordId} · ${request.version}`}</Detail>
                    <Detail label="Reason" className="sm:col-span-2">{summary.reason}</Detail>
                  </dl>
                </div>
                {step === 4 && canSign && (
                  <div className="flex justify-end">
                    <Button onClick={() => { setStep(5); toast.success(staticNotice(`Signature recorded on ${request.recordId}`)) }}>View audit trail entry</Button>
                  </div>
                )}
                {!canSign && (
                  <div className="flex justify-end">
                    <Button variant="outline" onClick={() => setStep(5)}>View audit trail entry</Button>
                  </div>
                )}
              </SectionCard>
            )}

            {step >= 4 && !summary && (
              <SectionCard title="Signature summary">
                <p className="text-sm text-muted-foreground">You are not a signer on this request. The approval chain shows signatures applied by others.</p>
              </SectionCard>
            )}

            {step === 5 && summary && (
              <SectionCard title="Audit trail entry" description="Illustrative entry that would be written to the immutable audit trail.">
                <dl className="grid gap-4 rounded-lg border bg-muted/30 p-4 font-mono text-xs sm:grid-cols-2">
                  <Detail label="Event">E-SIGNATURE APPLIED</Detail>
                  <Detail label="Timestamp">{`${summary.at}`}</Detail>
                  <Detail label="User">{`${summary.userId} (${summary.signer})`}</Detail>
                  <Detail label="Record">{`${request.recordType} / ${request.recordId} / ${request.version}`}</Detail>
                  <Detail label="Meaning">{summary.meaning}</Detail>
                  <Detail label="Request">{request.id}</Detail>
                  <Detail label="Reason" className="sm:col-span-2">{summary.reason}</Detail>
                </dl>
                <div className="flex justify-end">
                  <Button variant="outline" render={<Link href="/settings/audit-trail" />} nativeButton={false}>Open audit trail viewer</Button>
                </div>
              </SectionCard>
            )}
          </div>

          <div className="flex flex-col gap-6">
            <SectionCard title="Multi-step approval" description={`${request.steps.filter((s) => s.status === 'Signed').length} of ${request.steps.length} signatures applied`}>
              <ApprovalChain steps={request.steps.map((s) => (s.userId === ME.userId && canSign && step >= 4 ? { ...s, status: decision === 'Reject' ? 'Rejected' : 'Signed', signedAt, meaning: finalMeaning, reason } : s))} />
            </SectionCard>
            <SectionCard title="Signer identity">
              <dl className="grid gap-3">
                <Detail label="Name">{ME.name}</Detail>
                <Detail label="User ID"><span className="font-mono">{ME.userId}</span></Detail>
                <Detail label="Role">{ME.role}</Detail>
                <Detail label="Site">Pune – Plant 1</Detail>
              </dl>
            </SectionCard>
          </div>
        </div>
      </div>
      <IdentityDialog
        open={identityOpen}
        onOpenChange={setIdentityOpen}
        onConfirm={() => {
          setIdentityOpen(false)
          setStep(3)
        }}
      />
    </>
  )
}
