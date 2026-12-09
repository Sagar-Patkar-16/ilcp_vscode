import { QA_APPROVER } from './demo-data'
import { addDays } from './format'
import { addMonths, RISK_STAGES } from './risk-workflow'
import type { ApprovalRecord, AuditEntry, FailureMode, RiskAssessment, RiskStatus } from './types'

export const REVIEW_INTERVALS = ['12 months', '24 months', '36 months'] as const

type FailureModeSeed = [
  step: string,
  failureMode: string,
  effect: string,
  cause: string,
  controls: string,
  severity: number,
  occurrence: number,
  detection: number,
  mitigation?: string,
  residualOccurrence?: number,
  residualDetection?: number,
]

interface RiskSeed {
  id: string
  title: string
  scope: string
  area: string
  owner: string
  createdOn: string
  status: RiskStatus
  revision: number
  reviewIntervalMonths: number
  linkedRecords: string[]
  failureModes: FailureModeSeed[]
  terminalNote?: string
}

const seeds: RiskSeed[] = [
  {
    id: 'RA-2026-0024',
    title: 'Cold chain storage: temperature excursion risk',
    scope: 'Receipt, storage and dispatch of 2–8 °C finished product in warehouse cold rooms CR-1 and CR-2, including alarm response outside business hours.',
    area: 'Warehouse',
    owner: 'J. Morris',
    createdOn: '2026-09-22T10:00:00.000Z',
    status: 'Risk analysis',
    revision: 1,
    reviewIntervalMonths: 12,
    linkedRecords: ['DEV-2026-0142'],
    failureModes: [
      ['Storage', 'Cold room compressor failure', 'Product exposed above 8 °C', 'Single compressor without redundancy', 'BMS high-temperature alarm', 5, 3, 4],
      ['Alarm response', 'Out-of-hours alarm not acknowledged', 'Delayed transfer of product', 'Call-out rota not kept current', 'Weekly alarm test', 4, 3, 3, 'Automated escalation to second on-call after 15 minutes', 1, 2],
      ['Dispatch', 'Shipper packed with incorrectly conditioned gel packs', 'Excursion during transit', 'Conditioning time not recorded', 'Visual check by packer', 4, 2, 4, 'Add conditioning timer and record to dispatch checklist', 1, 2],
    ],
  },
  {
    id: 'RA-2026-0025',
    title: 'LIMS v8 upgrade: computerized system risk assessment',
    scope: 'Functional risk assessment for the LIMS v8 upgrade covering sample login, result entry, audit trail and electronic signatures.',
    area: 'QC laboratory',
    owner: 'R. Chen',
    createdOn: '2026-09-02T09:00:00.000Z',
    status: 'QA review',
    revision: 1,
    reviewIntervalMonths: 24,
    linkedRecords: ['CC-2026-0039'],
    failureModes: [
      ['Result entry', 'Calculation configured incorrectly after migration', 'Incorrect reportable result', 'Custom calculations rebuilt manually', 'Second-person review of results', 5, 3, 3, 'Scripted verification of every migrated calculation in OQ', 1, 2],
      ['Audit trail', 'Audit trail disabled for configuration changes', 'Loss of data integrity evidence', 'Vendor default settings', 'Periodic audit trail review', 5, 2, 4, 'Lock audit trail setting and verify in IQ', 1, 2],
      ['Sample login', 'Duplicate sample IDs generated', 'Results attributed to wrong sample', 'Sequence reset during migration', 'Barcode scan at receipt', 4, 2, 2],
    ],
  },
  {
    id: 'RA-2026-0021',
    title: 'Aseptic filling line 2: process FMEA',
    scope: 'Aseptic filling of sterile vials on line 2 from vial depyrogenation through stoppering and capping.',
    area: 'Manufacturing suite 2',
    owner: 'A. Patel',
    createdOn: '2026-03-10T09:00:00.000Z',
    status: 'Effective',
    revision: 2,
    reviewIntervalMonths: 12,
    linkedRecords: ['CC-2026-0038', 'CAPA-2026-0058'],
    failureModes: [
      ['Depyrogenation', 'Tunnel temperature below set point', 'Endotoxin on vials', 'Heater element degradation', 'Continuous temperature monitoring', 5, 2, 2],
      ['Filling', 'Glove breach on isolator', 'Microbial contamination', 'Glove wear between changes', 'Visual glove inspection per shift', 5, 3, 3, 'Automated glove leak testing before each batch', 1, 2],
      ['Stoppering', 'Stopper not fully seated', 'Loss of container closure integrity', 'Stopper bowl misalignment', 'In-process checks every 30 minutes', 4, 2, 3, '100% camera inspection after stoppering', 2, 1],
      ['Environmental monitoring', 'Settle plate exposure time not met', 'Missed contamination signal', 'Manual timing by operator', 'EM review by microbiology', 3, 2, 3],
    ],
  },
  {
    id: 'RA-2026-0019',
    title: 'Purified water loop: system risk assessment',
    scope: 'Generation, storage and distribution of purified water, including sanitization cycles and point-of-use sampling.',
    area: 'Utilities',
    owner: 'L. Wilson',
    createdOn: '2024-07-15T09:00:00.000Z',
    status: 'Effective',
    revision: 1,
    reviewIntervalMonths: 24,
    linkedRecords: [],
    failureModes: [
      ['Distribution', 'Dead leg allows biofilm formation', 'Microbial counts above action limit', 'Legacy pipework design', 'Weekly point-of-use sampling', 4, 2, 3],
      ['Sanitization', 'Hot water sanitization temperature not reached', 'Ineffective sanitization', 'Heat exchanger fouling', 'Cycle temperature recorded', 4, 3, 3, 'Add low-temperature interlock that aborts and flags the cycle', 1, 2],
    ],
  },
  {
    id: 'RA-2026-0026',
    title: 'Packaging line 1: serialization risk assessment',
    scope: 'Serialization and aggregation of cartons on packaging line 1 for EU and US markets.',
    area: 'Packaging line 1',
    owner: 'Sarah Miller',
    createdOn: '2026-10-08T09:00:00.000Z',
    status: 'Draft',
    revision: 1,
    reviewIntervalMonths: 24,
    linkedRecords: [],
    failureModes: [],
  },
  {
    id: 'RA-2026-0012',
    title: 'Tablet press TP-04: equipment risk assessment',
    scope: 'Compression of immediate-release tablets on legacy rotary press TP-04.',
    area: 'Manufacturing suite 2',
    owner: 'J. Morris',
    createdOn: '2025-02-03T09:00:00.000Z',
    status: 'Retired',
    revision: 1,
    reviewIntervalMonths: 36,
    linkedRecords: [],
    failureModes: [['Compression', 'Punch wear causes weight variation', 'Out-of-specification tablet weight', 'Tooling beyond service life', 'In-process weight checks', 3, 3, 2]],
    terminalNote: 'TP-04 decommissioned and replaced by TP-07 under change control.',
  },
]

const STAGE_OFFSETS: Partial<Record<RiskStatus, number>> = { 'Risk analysis': 2, 'QA review': 12, Effective: 16, Retired: 400, Cancelled: 3 }

function stagesFor(status: RiskStatus): RiskStatus[] {
  if (status === 'Retired') return [...RISK_STAGES, 'Retired']
  if (status === 'Cancelled') return ['Draft', 'Cancelled']
  return RISK_STAGES.slice(0, RISK_STAGES.indexOf(status) + 1)
}

export const demoRisks: RiskAssessment[] = seeds.map((seed) => {
  const stages = stagesFor(seed.status)
  const stageDate = (stage: RiskStatus) => addDays(seed.createdOn, STAGE_OFFSETS[stage] ?? 0)
  const approvedOn = stages.includes('Effective') ? stageDate('Effective') : undefined

  const audit: AuditEntry[] = stages
    .map((stage, i) => ({
      id: `${seed.id}-audit-${i}`,
      timestamp: stageDate(stage),
      user: stage === 'Effective' ? QA_APPROVER : seed.owner,
      action: stage === 'Draft' ? 'Record created' : `Status changed to ${stage}`,
      toStatus: stage,
      detail: stage === 'Effective' ? 'Residual risk acceptable with mitigations in place.' : stage === 'Retired' || stage === 'Cancelled' ? seed.terminalNote : undefined,
    }))
    .reverse()

  const approvals: ApprovalRecord[] = approvedOn
    ? [{ id: `${seed.id}-approval-1`, role: 'QA approver · risk acceptance', approver: QA_APPROVER, decision: 'Approved', date: approvedOn, comment: 'Residual risk acceptable with mitigations in place.' }]
    : []

  const failureModes: FailureMode[] = seed.failureModes.map(([step, failureMode, effect, cause, currentControls, severity, occurrence, detection, mitigation, residualOccurrence, residualDetection], i) => ({
    id: `${seed.id}-fm-${i + 1}`,
    step,
    failureMode,
    effect,
    cause,
    currentControls,
    severity,
    occurrence,
    detection,
    mitigation,
    residualOccurrence,
    residualDetection,
  }))

  return {
    id: seed.id,
    title: seed.title,
    scope: seed.scope,
    area: seed.area,
    method: 'FMEA',
    status: seed.status,
    owner: seed.owner,
    createdBy: seed.owner,
    createdOn: seed.createdOn,
    revision: seed.revision,
    reviewIntervalMonths: seed.reviewIntervalMonths,
    nextReviewOn: approvedOn && seed.status === 'Effective' ? addMonths(approvedOn, seed.reviewIntervalMonths) : undefined,
    linkedRecords: seed.linkedRecords,
    failureModes,
    approvals,
    audit,
  }
})
