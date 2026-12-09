import { QA_APPROVER } from './demo-data'
import { EVENT_KINDS, EVENT_STAGES } from './event-workflow'
import { addDays } from './format'
import type { ApprovalRecord, AuditEntry, EventStatus, QualityEvent } from './types'

type EventSeed = Omit<QualityEvent, 'approvals' | 'audit' | 'dueOn' | 'reportedBy' | 'occurredOn' | 'linkedRecords' | 'reportedOn'> & {
  reportedOn: string
  reportedBy: string
  linkedRecords?: string[]
  terminalNote?: string
}

const seeds: EventSeed[] = [
  {
    id: 'INC-2026-0035',
    kind: 'Incident',
    title: 'Purified water TOC result above alert limit',
    description: 'Online TOC analyzer on the purified water loop reported 420 ppb at user point UP-07 during routine monitoring.',
    severity: 'Critical',
    status: 'Reported',
    area: 'Utilities',
    owner: 'L. Wilson',
    reportedBy: 'J. Morris',
    reportedOn: '2026-10-12',
    immediateAction: 'User point UP-07 closed. Manufacturing suite 2 notified to use alternative points.',
  },
  {
    id: 'INC-2026-0034',
    kind: 'Incident',
    title: 'Gowning room pressure cascade alarm',
    description: 'Differential pressure between gowning room and Grade C corridor dropped below 10 Pa for 4 minutes.',
    severity: 'Minor',
    status: 'Triage',
    area: 'Manufacturing suite 2',
    owner: 'A. Patel',
    reportedBy: 'Sarah Miller',
    reportedOn: '2026-10-09',
    immediateAction: 'Door interlock checked. No production in progress at the time of the alarm.',
  },
  {
    id: 'INC-2026-0033',
    kind: 'Incident',
    title: 'Analytical balance failed daily calibration check',
    description: 'Balance QC-BAL-04 failed the 200 g check weight by 0.6 mg during the daily performance check.',
    severity: 'Major',
    status: 'Investigation',
    area: 'QC laboratory',
    owner: 'R. Chen',
    reportedBy: 'R. Chen',
    reportedOn: '2026-10-02',
    immediateAction: 'Balance tagged out of use. Results generated since the last passing check placed on hold.',
  },
  {
    id: 'INC-2026-0032',
    kind: 'Incident',
    title: 'Stability chamber door left ajar overnight',
    description: 'Stability chamber SC-03 door was found not fully latched at the start of the morning shift.',
    severity: 'Major',
    status: 'Escalated',
    area: 'QC laboratory',
    owner: 'A. Patel',
    reportedBy: 'L. Wilson',
    reportedOn: '2026-10-05',
    immediateAction: 'Door closed and chamber recovery monitored. Samples segregated pending assessment.',
    linkedRecords: ['DEV-2026-0142'],
    terminalNote: 'Chamber excursion confirmed in data logger. Escalated to DEV-2026-0142.',
  },
  {
    id: 'INC-2026-0031',
    kind: 'Incident',
    title: 'Spill of cleaning agent in packaging corridor',
    description: 'Approximately 2 L of diluted detergent spilled from a cleaning trolley in the packaging corridor.',
    severity: 'Minor',
    status: 'Closed',
    area: 'Packaging line 1',
    owner: 'L. Wilson',
    reportedBy: 'J. Morris',
    reportedOn: '2026-09-12',
    immediateAction: 'Spill contained and cleaned per SOP-EHS-014. No product or materials exposed.',
    terminalNote: 'No product contact. Closed with no quality impact.',
  },
  {
    id: 'CMP-2026-0021',
    kind: 'Complaint',
    title: 'Suspected adverse reaction following administration',
    description: 'Healthcare professional reports skin rash in a patient within 24 hours of the first dose.',
    severity: 'Critical',
    status: 'Investigation',
    area: 'QC laboratory',
    owner: 'Sarah Miller',
    reportedBy: 'D. Okafor',
    reportedOn: '2026-10-07',
    product: 'Cardivex 25 mg capsules',
    batch: 'B26-0855',
    customer: 'St. Mary Regional Hospital',
    channel: 'Pharmacovigilance',
    reportable: true,
    reportabilityRationale: 'Suspected serious adverse reaction. Forwarded to pharmacovigilance for expedited reporting assessment.',
  },
  {
    id: 'CMP-2026-0020',
    kind: 'Complaint',
    title: 'Broken tablets found in blister pack',
    description: 'Pharmacy reports two cavities in one blister containing broken tablets. Retained sample requested.',
    severity: 'Major',
    status: 'Investigation',
    area: 'Packaging line 1',
    owner: 'L. Wilson',
    reportedBy: 'J. Morris',
    reportedOn: '2026-10-01',
    product: 'Amlorex 10 mg tablets',
    batch: 'B26-0918',
    customer: 'MedSupply Distribution GmbH',
    channel: 'Distributor',
  },
  {
    id: 'CMP-2026-0019',
    kind: 'Complaint',
    title: 'Unusual odor reported for oral solution',
    description: 'Patient reports a sour odor on opening a new bottle. Bottle within expiry and stored as labeled.',
    severity: 'Major',
    status: 'Triage',
    area: 'Manufacturing suite 2',
    owner: 'J. Morris',
    reportedBy: 'Sarah Miller',
    reportedOn: '2026-10-10',
    product: 'Velatrin oral solution',
    batch: 'B26-0874',
    customer: 'Patient (via pharmacy)',
    channel: 'Customer service line',
  },
  {
    id: 'CMP-2026-0018',
    kind: 'Complaint',
    title: 'Patient information leaflet missing from carton',
    description: 'Customer reports a carton received without the patient information leaflet.',
    severity: 'Minor',
    status: 'QA review',
    area: 'Packaging line 1',
    owner: 'A. Patel',
    reportedBy: 'J. Morris',
    reportedOn: '2026-09-22',
    product: 'Cardivex 25 mg capsules',
    batch: 'B26-0855',
    customer: 'Northgate Pharmacy',
    channel: 'Email',
    reportable: false,
    reportabilityRationale: 'Packaging defect without patient harm. Not reportable under local requirements.',
    responseSummary: 'Apology letter sent with replacement pack and leaflet. Investigation outcome to follow.',
    responseSentOn: '2026-10-06T14:00:00.000Z',
  },
  {
    id: 'CMP-2026-0017',
    kind: 'Complaint',
    title: 'Outer carton damaged on delivery',
    description: 'Wholesaler received a shipper with crushed outer cartons. Inner packs intact.',
    severity: 'Minor',
    status: 'Closed',
    area: 'Warehouse',
    owner: 'J. Morris',
    reportedBy: 'A. Patel',
    reportedOn: '2026-09-08',
    product: 'Amlorex 10 mg tablets',
    batch: 'B26-0790',
    customer: 'Central Pharma Wholesale',
    channel: 'Distributor',
    reportable: false,
    reportabilityRationale: 'Transport damage, no product quality impact.',
    responseSummary: 'Carrier claim raised. Replacement stock dispatched.',
    responseSentOn: '2026-09-15T10:00:00.000Z',
    terminalNote: 'Root cause attributed to carrier handling. No further action.',
  },
  {
    id: 'NC-2026-0047',
    kind: 'Non-conformance',
    title: 'Bulk granulate held beyond validated hold time',
    description: 'Granulate for batch B26-0880 held 8 hours beyond the validated 72-hour hold time due to a press breakdown.',
    severity: 'Major',
    status: 'Reported',
    area: 'Manufacturing suite 2',
    owner: 'J. Morris',
    reportedBy: 'J. Morris',
    reportedOn: '2026-10-11',
    product: 'Velatrin oral solution',
    batch: 'B26-0880',
    material: 'Bulk granulate',
    quantity: '120 kg',
  },
  {
    id: 'NC-2026-0046',
    kind: 'Non-conformance',
    title: 'API assay out of specification on incoming inspection',
    description: 'Incoming lot of active ingredient assayed at 96.8% against a specification of 98.0–102.0%.',
    severity: 'Critical',
    status: 'Triage',
    area: 'QC laboratory',
    owner: 'R. Chen',
    reportedBy: 'R. Chen',
    reportedOn: '2026-10-08',
    material: 'Amlodipine besylate API',
    batch: 'AP-26-311',
    quantity: '25 kg',
    supplier: 'Zentra Fine Chemicals',
  },
  {
    id: 'NC-2026-0045',
    kind: 'Non-conformance',
    title: 'Excipient lot fails particle size specification',
    description: 'D90 particle size result of 212 µm exceeds the 180 µm upper limit for incoming excipient.',
    severity: 'Major',
    status: 'Investigation',
    area: 'Warehouse',
    owner: 'A. Patel',
    reportedBy: 'R. Chen',
    reportedOn: '2026-09-29',
    material: 'Microcrystalline cellulose PH-102',
    batch: 'MC-26-0442',
    quantity: '480 kg',
    supplier: 'Excipia Ltd',
  },
  {
    id: 'NC-2026-0044',
    kind: 'Non-conformance',
    title: 'Blister foil received with print registration defects',
    description: 'Visual inspection found misregistered print on 3 of 12 reels of lidding foil.',
    severity: 'Minor',
    status: 'QA review',
    area: 'Packaging line 1',
    owner: 'L. Wilson',
    reportedBy: 'L. Wilson',
    reportedOn: '2026-09-25',
    material: 'Printed aluminium lidding foil',
    batch: 'PF-26-1180',
    quantity: '3 reels',
    supplier: 'FlexiPack Solutions',
    disposition: 'Return to supplier',
    dispositionRationale: 'Defect is cosmetic but affects legibility of the batch code. Supplier agreed to replace reels.',
  },
  {
    id: 'NC-2026-0043',
    kind: 'Non-conformance',
    title: 'Label stock received at superseded revision',
    description: 'Carton labels received at revision 04; revision 05 has been effective since August.',
    severity: 'Minor',
    status: 'Closed',
    area: 'Warehouse',
    owner: 'A. Patel',
    reportedBy: 'J. Morris',
    reportedOn: '2026-09-04',
    material: 'Carton label, Cardivex 25 mg',
    batch: 'LB-26-0907',
    quantity: '20,000 labels',
    supplier: 'PrintRight Labels',
    disposition: 'Reject and destroy',
    dispositionRationale: 'Superseded artwork cannot be used. Destruction witnessed and documented.',
    terminalNote: 'Destruction certificate filed. Supplier corrective action requested.',
  },
]

function pathFor(status: EventStatus, closedFromTriage: boolean): EventStatus[] {
  if (status === 'Escalated') return ['Reported', 'Triage', 'Escalated']
  if (status === 'Cancelled') return ['Reported', 'Cancelled']
  if (status === 'Closed' && closedFromTriage) return ['Reported', 'Triage', 'Closed']
  return EVENT_STAGES.slice(0, EVENT_STAGES.indexOf(status) + 1)
}

function build(seed: EventSeed): QualityEvent {
  const { terminalNote, linkedRecords = [], ...rest } = seed
  const start = `${seed.reportedOn}T08:30:00.000Z`
  const closedFromTriage = seed.kind === 'Incident' && seed.status === 'Closed'
  const path = pathFor(seed.status, closedFromTriage)
  const audit: AuditEntry[] = path.map((stage, i) => ({
    id: `${seed.id}-a${i}`,
    timestamp: addDays(start, i * 2),
    user: stage === 'Closed' ? QA_APPROVER : i === 0 ? seed.reportedBy : seed.owner,
    action: i === 0 ? 'Record created' : `Status changed to ${stage}`,
    toStatus: stage,
    detail: i === path.length - 1 && i > 0 ? terminalNote : undefined,
  }))
  if (seed.reportable !== undefined) {
    audit.push({
      id: `${seed.id}-ar`,
      timestamp: addDays(start, 2.5),
      user: seed.owner,
      action: `Reportability: ${seed.reportable ? 'Reportable' : 'Not reportable'}`,
      detail: seed.reportabilityRationale,
    })
  }
  if (seed.disposition) {
    audit.push({ id: `${seed.id}-ad`, timestamp: addDays(start, 4.5), user: seed.owner, action: `Disposition recorded: ${seed.disposition}`, detail: seed.dispositionRationale })
  }
  if (seed.responseSentOn) {
    audit.push({ id: `${seed.id}-as`, timestamp: seed.responseSentOn, user: seed.owner, action: 'Customer response sent', detail: seed.responseSummary })
  }
  audit.sort((a, b) => b.timestamp.localeCompare(a.timestamp))

  const approvals: ApprovalRecord[] =
    seed.status === 'Closed'
      ? [{ id: `${seed.id}-ap`, role: closedFromTriage ? 'QA approver · triage closure' : 'QA approver', approver: QA_APPROVER, decision: 'Approved', date: audit[0].timestamp, comment: terminalNote ?? 'Investigation accepted.' }]
      : []

  return {
    ...rest,
    reportedOn: start,
    occurredOn: addDays(start, -1),
    dueOn: addDays(start, EVENT_KINDS[seed.kind].dueDays[seed.severity]),
    linkedRecords,
    approvals,
    audit,
  }
}

export const demoEvents: QualityEvent[] = seeds.map(build)
