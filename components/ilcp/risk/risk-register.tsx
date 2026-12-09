'use client'

import { useState } from 'react'
import { ListPlus, ShieldPlus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { initialRpn, isRiskRegisterEditable, residualRpn, rpnLevel } from '@/lib/risk-workflow'
import type { FailureMode, RiskAssessment } from '@/lib/types'
import { RiskLevelBadge, StatusBadge } from '../status-badge'
import { useWorkspace } from '../workspace-store'
import { FailureModeDialog } from './failure-mode-dialog'
import { MitigationDialog } from './mitigation-dialog'

function Scores({ s, o, d }: { s: number; o: number; d: number }) {
  return (
    <span className="whitespace-nowrap font-mono text-xs text-muted-foreground" aria-label={`Severity ${s}, occurrence ${o}, detection ${d}`}>
      {s} × {o} × {d}
    </span>
  )
}

export function RiskRegister({ risk }: { risk: RiskAssessment }) {
  const { addFailureMode, removeFailureMode, setMitigation } = useWorkspace()
  const [adding, setAdding] = useState(false)
  const [mitigating, setMitigating] = useState<FailureMode | null>(null)
  const editable = isRiskRegisterEditable(risk.status)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          {editable
            ? 'Score each failure mode (RPN = S × O × D). High-risk modes need a mitigation before QA review.'
            : 'The risk register is read-only at this stage.'}
        </p>
        {editable && risk.failureModes.length > 0 && (
          <Button variant="outline" size="sm" onClick={() => setAdding(true)}>
            <ListPlus data-icon="inline-start" />
            Add failure mode
          </Button>
        )}
      </div>

      {risk.failureModes.length === 0 ? (
        <Empty className="border border-dashed py-10">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ListPlus />
            </EmptyMedia>
            <EmptyTitle>No failure modes yet</EmptyTitle>
            <EmptyDescription>{editable ? 'Add the first failure mode to start building the FMEA register.' : 'This assessment has no failure modes.'}</EmptyDescription>
          </EmptyHeader>
          {editable && (
            <EmptyContent>
              <Button onClick={() => setAdding(true)}>Add failure mode</Button>
            </EmptyContent>
          )}
        </Empty>
      ) : (
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Failure mode</TableHead>
                <TableHead className="hidden xl:table-cell">Current controls</TableHead>
                <TableHead>Inherent</TableHead>
                <TableHead>Mitigation and residual</TableHead>
                {editable && (
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {risk.failureModes.map((f) => {
                const inherent = initialRpn(f)
                const residual = residualRpn(f)
                const needsMitigation = rpnLevel(inherent) === 'High' && residual === undefined
                return (
                  <TableRow key={f.id} className="align-top">
                    <TableCell className="min-w-56 whitespace-normal">
                      <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{f.step}</span>
                      <p className="font-medium">{f.failureMode}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        <span className="font-medium text-foreground">Effect:</span> {f.effect}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        <span className="font-medium text-foreground">Cause:</span> {f.cause}
                      </p>
                    </TableCell>
                    <TableCell className="hidden max-w-52 whitespace-normal text-xs text-muted-foreground xl:table-cell">{f.currentControls}</TableCell>
                    <TableCell>
                      <div className="flex flex-col items-start gap-1.5">
                        <RiskLevelBadge level={rpnLevel(inherent)} rpn={inherent} />
                        <Scores s={f.severity} o={f.occurrence} d={f.detection} />
                      </div>
                    </TableCell>
                    <TableCell className="min-w-48 whitespace-normal">
                      {residual !== undefined ? (
                        <div className="flex flex-col items-start gap-1.5">
                          <p className="text-xs">{f.mitigation}</p>
                          <RiskLevelBadge level={rpnLevel(residual)} rpn={residual} />
                          <Scores s={f.severity} o={f.residualOccurrence!} d={f.residualDetection!} />
                        </div>
                      ) : needsMitigation ? (
                        <StatusBadge tone="danger">Mitigation required</StatusBadge>
                      ) : (
                        <span className="text-xs text-muted-foreground">Accepted with current controls</span>
                      )}
                    </TableCell>
                    {editable && (
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          <Button variant={needsMitigation ? 'default' : 'ghost'} size="sm" onClick={() => setMitigating(f)}>
                            <ShieldPlus data-icon="inline-start" />
                            {f.mitigation ? 'Edit' : 'Mitigate'}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Remove failure mode: ${f.failureMode}`}
                            onClick={() => {
                              removeFailureMode(risk.id, f.id)
                              toast.success('Failure mode removed')
                            }}
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <FailureModeDialog
        open={adding}
        onOpenChange={setAdding}
        onSubmit={(input) => {
          addFailureMode(risk.id, input)
          toast.success('Failure mode added to the register')
        }}
      />
      {mitigating && (
        <MitigationDialog
          failureMode={mitigating}
          onOpenChange={(o) => !o && setMitigating(null)}
          onSubmit={(input) => {
            setMitigation(risk.id, mitigating.id, input)
            toast.success('Mitigation recorded')
          }}
        />
      )}
    </div>
  )
}
