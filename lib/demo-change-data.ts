import { CHANGE_STAGES } from './change-workflow'
import { QA_APPROVER } from './demo-data'
import { addDays } from './format'
import type { ApprovalRecord, AuditEntry, ChangeCategory, ChangeRequest, ChangeStatus, ImpactFunction, ImpactLevel, Severity } from './types'

export const IMPACT_FUNCTIONS: ImpactFunction[] = ['Quality assurance', 'Production', 'QC laboratory', 'Engineering', 'Validation', 'Regulatory affairs']

export const CHANGE_CATEGORIES: ChangeCategory[] = ['Process', 'Equipment', 'Facility', 'Computerized system', 'Material or supplier', 'Document']

export const DEFAULT_ASSESSORS: Record<ImpactFunction, string> = {
  'Quality assurance': 'D. Okafor',
  Production: 'J. Morris',
  'QC laboratory': 'R. Chen',
  Engineering: 'L. Wilson',
  Validation: 'A. Patel',
  'Regulatory affairs': 'Sarah Miller',
}

interface ChangeSeed {
  id: string
  title: string
  description: string
  justification: string
  category: ChangeCategory
  classification: Severity
  status: ChangeStatus
  area: string
  owner: string
  requestedOn: string
  targetInDays: number
  regulatoryImpact: boolean
  impacts: [ImpactFunction, ImpactLevel | null, string?][]
  tasks: [string, string, number][]
  completedTasks: number
  terminalNote?: string
}

const seeds: ChangeSeed[] = [
  {
    id: 'CC-2026-0039',
    title: 'Relocate stability chamber 4 to QC annex',
    description: 'Move stability chamber SC-04 from the main QC laboratory to the new QC annex to free bench space for the HPLC expansion.',
    justification: 'The current location blocks installation of two additional HPLC systems approved in the 2026 capital plan.',
    category: 'Facility',
    classification: 'Major',
    status: 'Draft',
    area: 'QC laboratory',
    owner: 'R. Chen',
    requestedOn: '2026-10-09',
    targetInDays: 60,
    regulatoryImpact: false,
    impacts: [['Quality assurance', null], ['QC laboratory', null], ['Engineering', null], ['Validation', null]],
    tasks: [],
    completedTasks: 0,
  },
  {
    id: 'CC-2026-0038',
    title: 'Widen blister sealing temperature range',
    description: 'Change the validated sealing temperature range on packaging line 1 from 180-190 °C to 175-195 °C for the new foil supplier.',
    justification: 'The new lidding foil seals reliably at a lower temperature. The current range causes nuisance line stops.',
    category: 'Process',
    classification: 'Critical',
    status: 'Impact assessment',
    area: 'Packaging line 1',
    owner: 'J. Morris',
    requestedOn: '2026-10-01',
    targetInDays: 75,
    regulatoryImpact: true,
    impacts: [
      ['Production', 'Medium', 'Line setup and operator training required. No change to throughput.'],
      ['Engineering', 'Low', 'Heater controller supports the range without hardware changes.'],
      ['Validation', null],
      ['Regulatory affairs', null],
    ],
    tasks: [
      ['Execute seal integrity study at range limits', 'A. Patel', 30],
      ['Update batch packaging record BPR-PL1-07', 'J. Morris', 40],
    ],
    completedTasks: 0,
  },
  {
    id: 'CC-2026-0036',
    title: 'Qualify alternate supplier for microcrystalline cellulose',
    description: 'Add a second approved supplier for microcrystalline cellulose (MCC PH-102) used in three tablet products.',
    justification: 'Single-source risk. The current supplier had two delayed shipments in Q3.',
    category: 'Material or supplier',
    classification: 'Major',
    status: 'Approval',
    area: 'Warehouse',
    owner: 'A. Patel',
    requestedOn: '2026-09-15',
    targetInDays: 90,
    regulatoryImpact: true,
    impacts: [
      ['Quality assurance', 'Medium', 'Supplier audit and quality agreement required before first use.'],
      ['QC laboratory', 'Medium', 'Full monograph testing on three lots, then reduced testing.'],
      ['Production', 'Low', 'Comparability batch on one product before broader use.'],
      ['Regulatory affairs', 'High', 'Variation filing required for two markets.'],
    ],
    tasks: [
      ['Complete supplier quality audit', 'D. Okafor', 30],
      ['Test three qualification lots', 'R. Chen', 45],
      ['Manufacture comparability batch', 'J. Morris', 60],
      ['Submit regulatory variations', 'Sarah Miller', 75],
    ],
    completedTasks: 0,
  },
  {
    id: 'CC-2026-0034',
    title: 'Update cleaning SOP for Manufacturing suite 2',
    description: 'Revise SOP MFG-210 to add a second rinse and visual inspection step after campaign changeover.',
    justification: 'Raised from CAPA-2026-0058 following residue findings on the granulator bowl.',
    category: 'Document',
    classification: 'Minor',
    status: 'Closure review',
    area: 'Manufacturing suite 2',
    owner: 'J. Morris',
    requestedOn: '2026-08-28',
    targetInDays: 45,
    regulatoryImpact: false,
    impacts: [
      ['Quality assurance', 'Low', 'Procedural change only. Existing cleaning validation remains valid.'],
      ['Production', 'Low', 'Adds approximately 20 minutes per changeover.'],
    ],
    tasks: [
      ['Revise and approve SOP MFG-210', 'J. Morris', 14],
      ['Train suite 2 operators on revised SOP', 'L. Wilson', 21],
    ],
    completedTasks: 2,
  },
  {
    id: 'CC-2026-0031',
    title: 'Replace chromatography data system on QC HPLCs',
    description: 'Migrate six HPLC systems from the legacy chromatography data system to the validated enterprise CDS.',
    justification: 'The legacy CDS reaches end of vendor support in March 2027 and lacks audit trail review features.',
    category: 'Computerized system',
    classification: 'Major',
    status: 'Implementation',
    area: 'QC laboratory',
    owner: 'R. Chen',
    requestedOn: '2026-09-02',
    targetInDays: 90,
    regulatoryImpact: false,
    impacts: [
      ['Quality assurance', 'Medium', 'Audit trail review process to be updated.'],
      ['QC laboratory', 'High', 'Analyst retraining and method migration for 42 methods.'],
      ['Validation', 'High', 'CSV per GAMP 5 category 4 with data migration verification.'],
    ],
    tasks: [
      ['Approve validation plan and URS', 'A. Patel', 14],
      ['Migrate and verify methods', 'R. Chen', 50],
      ['Execute PQ and approve summary report', 'A. Patel', 70],
    ],
    completedTasks: 1,
  },
  {
    id: 'CC-2026-0029',
    title: 'Update label printer firmware',
    description: 'Apply vendor firmware 4.2 to the four label printers on packaging line 1.',
    justification: 'Vendor recommended update for improved barcode print quality.',
    category: 'Equipment',
    classification: 'Minor',
    status: 'Rejected',
    area: 'Packaging line 1',
    owner: 'L. Wilson',
    requestedOn: '2026-08-19',
    targetInDays: 30,
    regulatoryImpact: false,
    impacts: [
      ['Engineering', 'Low', 'Standard firmware update procedure.'],
      ['Validation', 'High', 'Firmware changes print engine. Full requalification of label verification needed.'],
    ],
    tasks: [['Install firmware on all printers', 'L. Wilson', 10]],
    completedTasks: 0,
    terminalNote: 'Benefit does not justify requalification effort. Revisit with the 2027 printer replacement.',
  },
  {
    id: 'CC-2026-0027',
    title: 'Upgrade warehouse temperature monitoring sensors',
    description: 'Replace 24 wired temperature sensors in the warehouse with calibrated wireless sensors on the existing monitoring system.',
    justification: 'Wired sensors have had repeated connection faults, causing data gaps in the storage temperature record.',
    category: 'Equipment',
    classification: 'Minor',
    status: 'Closed',
    area: 'Warehouse',
    owner: 'L. Wilson',
    requestedOn: '2026-07-21',
    targetInDays: 45,
    regulatoryImpact: false,
    impacts: [
      ['Engineering', 'Low', 'Same sensor model family. No change to alarm logic.'],
      ['Validation', 'Medium', 'Installation and operational verification for each sensor.'],
    ],
    tasks: [
      ['Install and calibrate sensors', 'L. Wilson', 20],
      ['Execute IQ/OQ and update system inventory', 'A. Patel', 30],
    ],
    completedTasks: 2,
  },
]

function buildAudit(seed: ChangeSeed, base: string): AuditEntry[] {
  const entries: AuditEntry[] = [{ id: `${seed.id}-a0`, timestamp: base, user: seed.owner, action: 'Record created', toStatus: 'Draft' }]
  const target = seed.status === 'Rejected' ? 'Approval' : seed.status === 'Cancelled' ? 'Draft' : seed.status
  const reached = CHANGE_STAGES.indexOf(target)
  for (let i = 1; i <= reached; i++) {
    const stage = CHANGE_STAGES[i]
    entries.push({
      id: `${seed.id}-a${i}`,
      timestamp: addDays(base, i * 4),
      user: stage === 'Implementation' || stage === 'Closed' ? QA_APPROVER : seed.owner,
      action: `Status changed to ${stage}`,
      toStatus: stage,
    })
  }
  if (seed.status === 'Rejected') {
    entries.push({
      id: `${seed.id}-ax`,
      timestamp: addDays(base, (reached + 1) * 4),
      user: QA_APPROVER,
      action: 'Status changed to Rejected',
      toStatus: 'Rejected',
      detail: seed.terminalNote,
    })
  }
  return entries.reverse()
}

function buildApprovals(seed: ChangeSeed, base: string): ApprovalRecord[] {
  const index = CHANGE_STAGES.indexOf(seed.status)
  const approvals: ApprovalRecord[] = []
  if (index >= CHANGE_STAGES.indexOf('Implementation')) {
    approvals.push({ id: `${seed.id}-p1`, role: 'Change control board', approver: QA_APPROVER, decision: 'Approved', date: addDays(base, 12), comment: 'Impact assessed by all functions. Plan is adequate.' })
  }
  if (seed.status === 'Closed') {
    approvals.push({ id: `${seed.id}-p2`, role: 'QA approver · closure', approver: QA_APPROVER, decision: 'Approved', date: addDays(base, 20), comment: 'Implemented as approved. Records updated.' })
  }
  if (seed.status === 'Rejected') {
    approvals.push({ id: `${seed.id}-p1`, role: 'Change control board', approver: QA_APPROVER, decision: 'Rejected', date: addDays(base, 12), comment: seed.terminalNote ?? '' })
  }
  return approvals
}

export const demoChanges: ChangeRequest[] = seeds.map((seed) => {
  const base = `${seed.requestedOn}T09:00:00.000Z`
  return {
    id: seed.id,
    title: seed.title,
    description: seed.description,
    justification: seed.justification,
    category: seed.category,
    classification: seed.classification,
    status: seed.status,
    area: seed.area,
    owner: seed.owner,
    requestedBy: seed.owner,
    requestedOn: base,
    targetDate: addDays(base, seed.targetInDays),
    regulatoryImpact: seed.regulatoryImpact,
    impacts: seed.impacts.map(([fn, level, rationale]) => ({
      function: fn,
      assessor: DEFAULT_ASSESSORS[fn],
      ...(level ? { level, rationale, assessedOn: addDays(base, 6) } : {}),
    })),
    tasks: seed.tasks.map(([description, owner, dueInDays], i) => ({
      id: `${seed.id}-t${i + 1}`,
      description,
      owner,
      dueOn: addDays(base, dueInDays),
      ...(i < seed.completedTasks ? { completedOn: addDays(base, dueInDays - 1), completedBy: owner } : {}),
    })),
    approvals: buildApprovals(seed, base),
    audit: buildAudit(seed, base),
  }
})
