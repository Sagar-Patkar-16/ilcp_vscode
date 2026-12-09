import { daysUntil } from './format'
import type { FailureMode, RiskAssessment, RiskLevel, RiskStatus } from './types'

export const RISK_STAGES: RiskStatus[] = ['Draft', 'Risk analysis', 'QA review', 'Effective']

export const SCORE_SCALE = [1, 2, 3, 4, 5] as const

export const SCORE_LABELS = {
  severity: ['Negligible', 'Minor', 'Moderate', 'Major', 'Critical'],
  occurrence: ['Remote', 'Unlikely', 'Occasional', 'Likely', 'Frequent'],
  detection: ['Almost certain', 'High', 'Moderate', 'Low', 'Undetectable'],
} as const

/** RPN thresholds on the 1–125 scale (5 × 5 × 5). */
export const RPN_THRESHOLDS = { high: 40, medium: 15 }

export const rpnLevel = (rpn: number): RiskLevel => (rpn >= RPN_THRESHOLDS.high ? 'High' : rpn >= RPN_THRESHOLDS.medium ? 'Medium' : 'Low')

export const initialRpn = (f: FailureMode) => f.severity * f.occurrence * f.detection

export const residualRpn = (f: FailureMode) =>
  f.residualOccurrence && f.residualDetection ? f.severity * f.residualOccurrence * f.residualDetection : undefined

export const currentRpn = (f: FailureMode) => residualRpn(f) ?? initialRpn(f)

export const unmitigatedHighRisks = (r: RiskAssessment) => r.failureModes.filter((f) => rpnLevel(initialRpn(f)) === 'High' && residualRpn(f) === undefined)

export const residualHighRisks = (r: RiskAssessment) => r.failureModes.filter((f) => rpnLevel(currentRpn(f)) === 'High')

const LEVEL_ORDER: RiskLevel[] = ['Low', 'Medium', 'High']

export function highestRiskLevel(r: RiskAssessment): RiskLevel | undefined {
  if (r.failureModes.length === 0) return undefined
  return r.failureModes.map((f) => rpnLevel(currentRpn(f))).reduce((a, b) => (LEVEL_ORDER.indexOf(b) > LEVEL_ORDER.indexOf(a) ? b : a))
}

export const riskLevelRank = (level?: RiskLevel) => (level ? LEVEL_ORDER.indexOf(level) : -1)

export type RiskTransitionKey = 'start-analysis' | 'submit-review' | 'approve' | 'return-analysis' | 'periodic-review' | 'retire' | 'cancel'

export interface RiskTransition {
  key: RiskTransitionKey
  label: string
  to: RiskStatus
  tone: 'default' | 'outline' | 'destructive'
  confirmTitle: string
  confirmDescription: string
  commentLabel?: string
  approval?: { role: string; decision: 'Approved' | 'Rejected' }
  blockedReason?: (r: RiskAssessment) => string | null
}

const SIGNATURE_NOTE = 'Part 11 e-signature capture (re-authentication and signature meaning) is planned and not yet enforced.'
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

const cancel: RiskTransition = {
  key: 'cancel',
  label: 'Cancel assessment',
  to: 'Cancelled',
  tone: 'destructive',
  confirmTitle: 'Cancel this risk assessment?',
  confirmDescription: 'The record will be locked as Cancelled. A justification is required and will be written to the audit trail.',
  commentLabel: 'Cancellation justification',
}

export const RISK_TRANSITIONS: Record<RiskStatus, RiskTransition[]> = {
  Draft: [
    {
      key: 'start-analysis',
      label: 'Start risk analysis',
      to: 'Risk analysis',
      tone: 'default',
      confirmTitle: 'Start risk analysis?',
      confirmDescription: 'The scope is fixed and the team can score failure modes and define mitigations.',
    },
    cancel,
  ],
  'Risk analysis': [
    {
      key: 'submit-review',
      label: 'Submit for QA review',
      to: 'QA review',
      tone: 'default',
      confirmTitle: 'Submit for QA review?',
      confirmDescription: 'The risk register becomes read-only while QA reviews the residual risk.',
      blockedReason: (r) => {
        if (r.failureModes.length === 0) return 'Add at least one failure mode before submitting for review.'
        const open = unmitigatedHighRisks(r).length
        return open > 0 ? `${plural(open, 'high-risk failure mode')} still need${open === 1 ? 's' : ''} a mitigation and residual score.` : null
      },
    },
    cancel,
  ],
  'QA review': [
    {
      key: 'approve',
      label: 'Accept residual risk',
      to: 'Effective',
      tone: 'default',
      confirmTitle: 'Accept residual risk?',
      confirmDescription: `The assessment becomes effective and the next periodic review is scheduled. ${SIGNATURE_NOTE}`,
      commentLabel: 'Risk acceptance rationale',
      approval: { role: 'QA approver · risk acceptance', decision: 'Approved' },
      blockedReason: (r) => {
        const high = residualHighRisks(r).length
        return high > 0 ? `Residual risk is still High for ${plural(high, 'failure mode')}. Return the assessment for further mitigation.` : null
      },
    },
    {
      key: 'return-analysis',
      label: 'Return for analysis',
      to: 'Risk analysis',
      tone: 'outline',
      confirmTitle: 'Return for further analysis?',
      confirmDescription: 'Explain what needs to change. The owner can update the risk register and resubmit.',
      commentLabel: 'Reason for return',
      approval: { role: 'QA approver · risk acceptance', decision: 'Rejected' },
    },
  ],
  Effective: [
    {
      key: 'periodic-review',
      label: 'Start periodic review',
      to: 'Risk analysis',
      tone: 'default',
      confirmTitle: 'Start a periodic review?',
      confirmDescription: 'A new revision is opened. Rescore each failure mode against current process knowledge, then resubmit for QA review.',
      commentLabel: 'Review trigger',
    },
    {
      key: 'retire',
      label: 'Retire assessment',
      to: 'Retired',
      tone: 'outline',
      confirmTitle: 'Retire this risk assessment?',
      confirmDescription: 'Use this when the process, system or equipment is decommissioned. The record will be locked.',
      commentLabel: 'Retirement justification',
    },
  ],
  Retired: [],
  Cancelled: [],
}

export const isRiskOpen = (status: RiskStatus) => status !== 'Retired' && status !== 'Cancelled'

export const isRiskRegisterEditable = (status: RiskStatus) => status === 'Draft' || status === 'Risk analysis'

export const isReviewOverdue = (r: RiskAssessment) => r.status === 'Effective' && Boolean(r.nextReviewOn) && daysUntil(r.nextReviewOn!) < 0

export function addMonths(iso: string, months: number) {
  const date = new Date(iso)
  date.setUTCMonth(date.getUTCMonth() + months)
  return date.toISOString()
}

export function linkedRecordHref(id: string) {
  if (id.startsWith('DEV-')) return `/quality/deviations/${id}`
  if (id.startsWith('CAPA-')) return `/quality/capa/${id}`
  if (id.startsWith('CC-')) return `/quality/change-control/${id}`
  if (id.startsWith('RA-')) return `/quality/risk-management/${id}`
  if (id.startsWith('INC-')) return `/quality/incidents/${id}`
  if (id.startsWith('CMP-')) return `/quality/complaints/${id}`
  if (id.startsWith('NC-')) return `/quality/non-conformance/${id}`
  if (/^(SOP|WI|POL|FRM|SPEC|AM)-\d{4}$/.test(id)) return `/documents/${id}`
  return undefined
}
