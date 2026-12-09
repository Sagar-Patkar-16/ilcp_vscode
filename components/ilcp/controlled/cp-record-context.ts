import { currentRpn, highestRiskLevel } from '@/lib/risk-workflow'
import type { ControlledDocument, QualityEvent, RiskAssessment } from '@/lib/types'
import type { CpRecordContext } from './cp-fields'

export function documentContext(d: ControlledDocument): CpRecordContext {
  return {
    id: d.id,
    title: d.title,
    version: d.effectiveRevision ?? d.revision,
    status: d.status,
    snapshot: { docType: d.type, owner: d.owner, currentSummary: d.changeSummary },
  }
}

export function riskContext(r: RiskAssessment): CpRecordContext {
  const top = r.failureModes.length ? Math.max(...r.failureModes.map(currentRpn)) : undefined
  return {
    id: r.id,
    title: r.title,
    version: r.revision,
    status: r.status,
    snapshot: {
      currentAssessment: r.scope,
      currentScore: top !== undefined ? String(top) : 'Not scored',
      currentClass: highestRiskLevel(r) ?? 'Not classified',
      currentControls: r.failureModes.map((f) => `${f.failureMode}: ${f.currentControls}`).join('\n') || 'None recorded',
    },
  }
}

export function eventContext(e: QualityEvent): CpRecordContext {
  return {
    id: e.id,
    title: e.title,
    version: 1,
    status: e.status,
    snapshot: {
      customer: e.customer ?? '',
      currentDetails: e.description,
      currentDescription: e.description,
      currentResolution: e.responseSummary ?? '',
      currentInvestigation: e.immediateAction ?? '',
      currentCapa: e.linkedRecords.filter((l) => l.startsWith('CAPA')).join(', ') || 'None',
    },
  }
}
