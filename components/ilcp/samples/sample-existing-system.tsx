'use client'

import Link from 'next/link'
import { useState } from 'react'
import { toast } from 'sonner'
import { GitPullRequestArrow, History, Pencil, RefreshCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { baselineFor, CC_STAGES, CC_TONES, currentStageIndex, emptyExisting, linkedChanges, markAppliedToSample, saveBaseline, useChangeFlowState, type ChangeFlow, type ExistingSystem } from '@/lib/change-flow'
import { ESIGN } from '@/lib/esign-catalog'
import { DEMO_TODAY, formatDate } from '@/lib/format'
import { logFlow } from '@/lib/qms-flow'
import type { Sample } from '@/lib/sample-data'
import { ExistingSystemEditor } from '../change-control/change-sections'
import { useSigner } from '../qms/esign-modal'
import { fmtDateTime } from '../qms/qms-ui'
import { StatusBadge } from '../status-badge'
import { SectionCard } from './sample-shared'
import { useSampleEsign } from './sample-esign'

const stageLabel = (f: ChangeFlow) => {
  const i = currentStageIndex(f.status)
  return i < 0 ? f.status : i >= CC_STAGES.length ? 'Completed' : `${i + 1}. ${CC_STAGES[i]}`
}
const canApply = (f: ChangeFlow) => !f.appliedToSample && ['Change Request Approved', 'Pending Effectiveness Check', 'Effectiveness Review', 'Pending Closure', 'Closed'].includes(f.status)

export function ExistingSystemPanel({ sample }: { sample: Sample }) {
  const flow = useChangeFlowState()
  const signer = useSigner()
  const { sign, modal } = useSampleEsign()
  const baseline = baselineFor(flow, sample.id)
  const [draft, setDraft] = useState<ExistingSystem | null>(null)
  const [showHistory, setShowHistory] = useState(false)
  const linked = linkedChanges(flow, sample.id)

  const startEdit = () =>
    setDraft(baseline?.current ?? { ...emptyExisting(), department: sample.department, storage: sample.storageCondition })

  const save = () => {
    if (!draft) return
    if (!draft.description.trim()) {
      toast.error('Enter the existing system / current state description.')
      return
    }
    sign({
      ...ESIGN.sample.existingSystem,
      recordId: sample.id,
      onSigned: (sig, comment) => {
        saveBaseline(sample.id, { ...draft, recordedBy: signer.name, recordedOn: DEMO_TODAY.slice(0, 10) }, signer.name, comment || sig.reason, sig.id)
        logFlow({ recordId: sample.id, user: signer.name, role: signer.role, action: 'Existing system / current state saved', detail: comment || undefined, signatureId: sig.id })
        setDraft(null)
        toast.success('Existing system saved')
      },
    })
  }

  const apply = (f: ChangeFlow) =>
    sign({
      ...ESIGN.sample.applyChange,
      recordId: sample.id,
      activity: `Apply approved change ${f.id} to the sample process baseline`,
      commentLabel: 'Summary of the controlled update',
      commentRequired: true,
      confirmLabel: 'Sign and apply',
      onSigned: (sig, comment) => {
        const cur = baseline?.current ?? emptyExisting()
        saveBaseline(
          sample.id,
          {
            ...cur,
            description: f.proposed.proposedState || f.proposed.detail || cur.description,
            limitations: '',
            sopRef: cur.sopRef,
            recordedBy: signer.name,
            recordedOn: DEMO_TODAY.slice(0, 10),
          },
          signer.name,
          `Updated under ${f.id}: ${comment}`,
          sig.id,
        )
        markAppliedToSample(f.id, signer.name)
        logFlow({ recordId: f.id, user: signer.name, role: signer.role, action: `Approved change applied to sample ${sample.id}`, detail: comment, signatureId: sig.id })
        toast.success(`Sample baseline updated under ${f.id}`)
      },
    })

  return (
    <div className="flex flex-col gap-6">
      <SectionCard
        title="Existing system / current state"
        description="Baseline of how this sample is handled today. It prepopulates the existing system section of any change request raised from this sample."
        action={
          draft ? null : (
            <div className="flex flex-wrap gap-2">
              {baseline && baseline.history.length > 0 && (
                <Button size="sm" variant="outline" onClick={() => setShowHistory((v) => !v)} aria-expanded={showHistory}>
                  <History data-icon="inline-start" />
                  History ({baseline.history.length})
                </Button>
              )}
              {signer.canSign && (
                <Button size="sm" variant="outline" onClick={startEdit}>
                  <Pencil data-icon="inline-start" />
                  {baseline ? 'Edit' : 'Record current state'}
                </Button>
              )}
            </div>
          )
        }
      >
        {draft ? (
          <>
            <ExistingSystemEditor value={draft} onChange={setDraft} sampleType={sample.sampleType} showRecordMeta />
            <div className="flex justify-end gap-2 border-t pt-4">
              <Button variant="outline" onClick={() => setDraft(null)}>
                Cancel
              </Button>
              <Button onClick={save}>Sign and save</Button>
            </div>
          </>
        ) : baseline ? (
          <ExistingSystemEditor value={baseline.current} onChange={() => {}} readOnly sampleType={sample.sampleType} showRecordMeta />
        ) : (
          <Empty className="border border-dashed py-10">
            <EmptyHeader>
              <EmptyTitle>No current state recorded</EmptyTitle>
              <EmptyDescription>Record the existing process before raising a change request so the change has a documented baseline.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}

        {showHistory && baseline && !draft && (
          <ol className="flex flex-col gap-3 border-l pl-4">
            {baseline.history.map((h) => (
              <li key={h.id} className="flex flex-col gap-0.5 text-xs">
                <span className="font-medium text-foreground">{h.note}</span>
                <span className="text-muted-foreground">
                  {h.by} · {fmtDateTime(h.at)} · previous description: {h.snapshot.description || '—'}
                </span>
              </li>
            ))}
          </ol>
        )}
      </SectionCard>

      <SectionCard
        title="Linked change requests"
        description="Change requests raised against this sample. Sample fields change only through the controlled update after approval."
        action={
          signer.canSign && (
            <Button size="sm" render={<Link href={`/quality/change-control/new?sample=${encodeURIComponent(sample.id)}`} />} nativeButton={false}>
              <GitPullRequestArrow data-icon="inline-start" />
              Raise change request
            </Button>
          )
        }
      >
        {linked.length === 0 ? (
          <p className="text-sm text-muted-foreground">No change requests are linked to this sample.</p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Change request</TableHead>
                  <TableHead>Initiated</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Current stage</TableHead>
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {linked.map((f) => (
                  <TableRow key={f.id}>
                    <TableCell className="min-w-48">
                      <span className="font-mono text-xs">{f.id}</span>
                      <span className="block text-sm font-medium">{f.proposed.title}</span>
                      <span className="block text-xs text-muted-foreground">Sample {f.linkedSample?.id}</span>
                    </TableCell>
                    <TableCell className="text-xs whitespace-nowrap">
                      {formatDate(f.initiatedOn)}
                      <span className="block text-muted-foreground">{f.initiator}</span>
                    </TableCell>
                    <TableCell>
                      <StatusBadge tone={CC_TONES[f.status]}>{f.status}</StatusBadge>
                    </TableCell>
                    <TableCell className="text-xs">{stageLabel(f)}</TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-2">
                        {canApply(f) && signer.canSign && (
                          <Button size="sm" variant="outline" onClick={() => apply(f)}>
                            <RefreshCcw data-icon="inline-start" />
                            Apply approved change
                          </Button>
                        )}
                        {f.appliedToSample && <span className="self-center text-xs text-muted-foreground">Applied {formatDate(f.appliedToSample.at)}</span>}
                        <Button size="sm" variant="ghost" render={<Link href={`/quality/change-control/${f.id}`} />} nativeButton={false}>
                          View
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </SectionCard>
      {modal}
    </div>
  )
}
