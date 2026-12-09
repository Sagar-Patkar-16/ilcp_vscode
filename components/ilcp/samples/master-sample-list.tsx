'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle2, Plus, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { DataTable } from '@/components/ilcp/data-table'
import { Mono } from '@/components/ilcp/samples/lims-kit'
import { SectionCard } from '@/components/ilcp/samples/sample-shared'
import { MasterStatus, RegistrationUnavailable, ScenarioSwitcher } from '@/components/ilcp/samples/master-sample-shared'
import { formatDate } from '@/lib/format'
import { materialLabel } from '@/lib/lims-data'
import { validateMaster, type MasterSample } from '@/lib/master-sample-data'
import { masterStore, submittedMasters, useMasterStore } from '@/lib/master-sample-store'

function Readiness({ m }: { m: MasterSample }) {
  const checks = validateMaster(m)
  const open = checks.filter((c) => !c.ok)
  if (m.status === 'Submitted') return <span className="text-xs text-muted-foreground">Submitted</span>
  if (!open.length)
    return (
      <span className="flex items-center gap-1.5 text-xs font-medium text-foreground">
        <CheckCircle2 className="size-3.5 text-success" aria-hidden />
        Ready to submit
      </span>
    )
  return <span className="text-xs text-destructive">{`${open.length} section${open.length > 1 ? 's' : ''} incomplete`}</span>
}

export function MasterSampleList() {
  const router = useRouter()
  const masters = useMasterStore((s) => s.masters)
  const submittedCount = useMasterStore((s) => submittedMasters(s).length)
  const [query, setQuery] = useState('')
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? masters.filter((m) => `${m.id} ${m.name} ${m.productMaterial} ${m.businessAssociate} ${m.sampleType}`.toLowerCase().includes(q)) : masters
  }, [masters, query])

  return (
    <>
      <ScenarioSwitcher className="mb-0" />
      {submittedCount ? (
        <Alert className="border-success/40 bg-success/10">
          <CheckCircle2 aria-hidden />
          <AlertTitle>Sample registration enabled</AlertTitle>
          <AlertDescription>
            {`${submittedCount} submitted master sample${submittedCount > 1 ? 's are' : ' is'} available for selection in Sample Registration.`}{' '}
            <Link href="/samples/new" className="font-medium text-primary underline-offset-2 hover:underline">
              Register a sample
            </Link>
          </AlertDescription>
        </Alert>
      ) : (
        <RegistrationUnavailable className="mb-0" />
      )}
      <SectionCard
        title="Master samples"
        description="Parent configuration records. Each one holds its basic details, test planning, worksheets, COA template and commercial master. Only submitted master samples can be used to register samples."
        action={
          <Button
            size="sm"
            onClick={() => {
              const id = masterStore.createMaster()
              router.push(`/samples/masters/${id}`)
            }}
          >
            <Plus data-icon="inline-start" />
            New master sample
          </Button>
        }
      >
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" aria-label="Search master samples" className="pl-8" />
          </div>
          <p className="text-xs text-muted-foreground tabular-nums" aria-live="polite">
            {rows.length} of {masters.length}
          </p>
        </div>
        <div className="overflow-x-auto">
          <DataTable
            caption="Master samples"
            rows={rows}
            getRowId={(m) => m.id}
            empty="No master samples match your search."
            columns={[
              {
                id: 'id',
                header: 'Master sample ID',
                sortValue: (m) => m.id,
                cell: (m) => (
                  <Link href={`/samples/masters/${m.id}`} className="font-mono text-xs font-medium text-primary underline-offset-4 hover:underline">
                    {m.id}
                  </Link>
                ),
              },
              { id: 'name', header: 'Master sample name', cell: (m) => <span className="font-medium text-foreground">{m.name || 'Untitled'}</span>, className: 'min-w-56' },
              { id: 'material', header: 'Product material', cell: (m) => (m.productMaterial ? materialLabel(m.productMaterial) : '—'), className: 'min-w-44' },
              { id: 'type', header: 'Sample type', cell: (m) => m.sampleType || '—' },
              { id: 'spec', header: 'Specification ID', cell: (m) => <Mono>{m.specificationId || '—'}</Mono> },
              { id: 'ba', header: 'Business associate', cell: (m) => m.businessAssociate || '—' },
              { id: 'plan', header: 'Test plan', cell: (m) => (m.testPlan ? <span className="flex flex-col"><Mono>{m.testPlan.id}</Mono><span className="text-xs text-muted-foreground">{`${m.testPlan.tests.length} tests`}</span></span> : '—') },
              { id: 'ready', header: 'Validation', cell: (m) => <Readiness m={m} /> },
              { id: 'status', header: 'Status', cell: (m) => <MasterStatus status={m.status} revision={m.revision} /> },
              { id: 'submitted', header: 'Submitted', cell: (m) => (m.submittedAt ? <span className="flex flex-col"><span>{formatDate(m.submittedAt)}</span><span className="text-xs text-muted-foreground">{m.submittedBy}</span></span> : '—') },
              {
                id: 'actions',
                header: 'Actions',
                className: 'w-px text-right',
                cell: (m) => (
                  <Button variant="ghost" size="sm" render={<Link href={`/samples/masters/${m.id}`} />} nativeButton={false}>
                    {m.status === 'Draft' ? 'Configure' : 'View'}
                  </Button>
                ),
              },
            ]}
          />
        </div>
      </SectionCard>
    </>
  )
}
