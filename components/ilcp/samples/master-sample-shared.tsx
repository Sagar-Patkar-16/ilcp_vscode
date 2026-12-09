'use client'

import Link from 'next/link'
import { Lock, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Pill } from '@/components/ilcp/samples/lims-kit'
import { cn } from '@/lib/utils'
import { masterStore, submittedMasters, useMasterStore, type Scenario } from '@/lib/master-sample-store'

export const REGISTRATION_UNAVAILABLE = 'Sample Registration is currently unavailable. Please create and submit a Master Sample before registering a sample.'

const SCENARIOS: { value: Scenario; label: string; hint: string }[] = [
  { value: 'A', label: 'A · No submitted master', hint: 'All master samples in Draft. Registration locked.' },
  { value: 'B', label: 'B · Master submitted', hint: 'MS-26-001 submitted. Registration enabled.' },
  { value: 'C', label: 'C · Sample registered', hint: 'SMP-26-0149 registered from MS-26-001.' },
]

export function ScenarioSwitcher({ className }: { className?: string }) {
  const scenario = useMasterStore((s) => s.scenario)
  const active = SCENARIOS.find((s) => s.value === scenario)
  return (
    <div className={cn('mb-6 flex flex-col gap-2 rounded-lg border border-dashed bg-muted/30 px-4 py-3 sm:flex-row sm:items-center sm:justify-between', className)}>
      <div className="flex flex-col">
        <span className="text-xs font-medium text-foreground">Demo scenario</span>
        <span className="text-xs text-muted-foreground" aria-live="polite">
          {active?.hint} Local state only; resets on reload.
        </span>
      </div>
      <div role="radiogroup" aria-label="Demo scenario" className="flex flex-wrap gap-1.5">
        {SCENARIOS.map((s) => (
          <button
            key={s.value}
            type="button"
            role="radio"
            aria-checked={scenario === s.value}
            onClick={() => masterStore.setScenario(s.value)}
            className={cn('rounded-md border px-2.5 py-1 text-xs font-medium transition-colors', scenario === s.value ? 'border-primary bg-primary/10 text-foreground' : 'bg-background text-muted-foreground hover:bg-muted')}
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export function useRegistrationEnabled() {
  return useMasterStore((s) => submittedMasters(s).length > 0)
}

export function RegistrationUnavailable({ className }: { className?: string }) {
  return (
    <Alert className={cn('mb-6 border-warning/40 bg-warning/10', className)}>
      <Lock aria-hidden />
      <AlertTitle>Sample registration locked</AlertTitle>
      <AlertDescription>
        <p>{REGISTRATION_UNAVAILABLE}</p>
        <Link href="/samples/masters?tab=master-samples" className="font-medium text-primary underline-offset-2 hover:underline">
          Go to master samples
        </Link>
      </AlertDescription>
    </Alert>
  )
}

export function RegisterSampleButton({ label = 'Register sample' }: { label?: string }) {
  const enabled = useRegistrationEnabled()
  if (!enabled) {
    return (
      <Button disabled aria-describedby="register-locked-hint" title={REGISTRATION_UNAVAILABLE}>
        <Lock data-icon="inline-start" />
        {label}
        <span id="register-locked-hint" className="sr-only">
          {REGISTRATION_UNAVAILABLE}
        </span>
      </Button>
    )
  }
  return (
    <Button render={<Link href="/samples/new" />} nativeButton={false}>
      <Plus data-icon="inline-start" />
      {label}
    </Button>
  )
}

export function MasterStatus({ status, revision }: { status: 'Draft' | 'Submitted'; revision: number }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <Pill value={status} />
      <span className="text-xs text-muted-foreground tabular-nums">Rev {revision}</span>
    </span>
  )
}

export function useSampleMaster(sampleId: string) {
  return useMasterStore((s) => {
    const link = s.sampleMasters[sampleId]
    if (!link) return undefined
    const master = s.masters.find((m) => m.id === link.masterId)
    return master ? { master, revision: link.revision } : undefined
  })
}
