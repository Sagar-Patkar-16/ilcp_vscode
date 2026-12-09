import { QA_APPROVER } from './demo-data'
import { DEFAULT_REVIEWERS } from './document-workflow'
import type { AuditEntry, ControlledDocument, DocumentReview, DocumentRevision } from './types'

let seq = 0
const audit = (timestamp: string, user: string, action: string, extra?: Partial<AuditEntry>): AuditEntry => ({
  id: `doc-audit-${seq++}`,
  timestamp,
  user,
  action,
  ...extra,
})

type Seed = Omit<ControlledDocument, 'reviews' | 'history' | 'approvals' | 'audit' | 'linkedRecords'> & {
  linkedRecords?: string[]
  reviews?: DocumentReview[]
  history?: DocumentRevision[]
  lastApprovedOn?: string
}

const pendingReviews = () => DEFAULT_REVIEWERS.map((r) => ({ ...r }))

function build(seed: Seed): ControlledDocument {
  const { lastApprovedOn, ...rest } = seed
  const entries: AuditEntry[] = [audit(seed.createdOn, seed.author, `${seed.revision > 1 || seed.effectiveRevision ? `Revision ${seed.revision} started` : 'Document created'}`, { toStatus: 'Draft', detail: seed.changeSummary })]
  const approvals: ControlledDocument['approvals'] = []

  for (const h of seed.history ?? []) {
    if (lastApprovedOn && h.revision === seed.revision) continue
    approvals.push({ id: `doc-appr-${seq++}`, role: 'Document approver', approver: h.approvedBy, decision: 'Approved', date: h.effectiveOn, comment: `Rev ${String(h.revision).padStart(2, '0')}: ${h.changeSummary}` })
  }

  if (['In review', 'Approval', 'Approved', 'Effective', 'Obsolete'].includes(seed.status)) {
    entries.push(audit(seed.createdOn.replace('T09', 'T14'), seed.author, 'Status changed to In review', { toStatus: 'In review' }))
  }
  for (const r of seed.reviews ?? []) {
    if (r.decision && r.date) entries.push(audit(r.date, r.reviewer, `Review recorded: ${r.decision}`, { detail: r.comment }))
  }
  if (['Approval', 'Approved', 'Effective', 'Obsolete'].includes(seed.status)) {
    const sent = lastApprovedOn ?? seed.effectiveOn ?? seed.createdOn
    entries.push(audit(sent, seed.owner, 'Status changed to Approval', { toStatus: 'Approval' }))
  }
  if (lastApprovedOn && ['Approved', 'Effective', 'Obsolete'].includes(seed.status)) {
    approvals.push({ id: `doc-appr-${seq++}`, role: 'Document approver', approver: QA_APPROVER, decision: 'Approved', date: lastApprovedOn, comment: seed.changeSummary })
    entries.push(audit(lastApprovedOn, QA_APPROVER, 'Status changed to Approved', { toStatus: 'Approved', detail: 'Revision approved.' }))
  }
  if (seed.effectiveOn && (seed.status === 'Effective' || seed.status === 'Obsolete')) {
    entries.push(audit(seed.effectiveOn, seed.owner, 'Status changed to Effective', { toStatus: 'Effective' }))
  }

  return {
    ...rest,
    linkedRecords: seed.linkedRecords ?? [],
    reviews: seed.reviews ?? pendingReviews(),
    history: seed.history ?? [],
    approvals,
    audit: entries.sort((a, b) => b.timestamp.localeCompare(a.timestamp)),
  }
}

export const demoDocuments: ControlledDocument[] = [
  build({
    id: 'SOP-0012',
    title: 'Cleaning and sanitization of Manufacturing suite 2 equipment',
    type: 'SOP',
    status: 'Draft',
    revision: 4,
    effectiveRevision: 3,
    area: 'Manufacturing suite 2',
    owner: 'L. Wilson',
    author: 'L. Wilson',
    purpose: 'Define the cleaning and sanitization steps for granulation and compression equipment in Manufacturing suite 2 to prevent cross-contamination between products.',
    scope: 'Applies to the high-shear granulator, fluid bed dryer and rotary tablet press in Manufacturing suite 2. Excludes portable equipment cleaned in the wash bay.',
    changeSummary: 'Add the validated alkaline detergent concentration and an extended rinse step, per CC-2026-0034.',
    createdOn: '2026-10-06T09:00:00.000Z',
    effectiveOn: '2025-11-03T09:00:00.000Z',
    reviewIntervalMonths: 24,
    nextReviewOn: '2027-11-03T09:00:00.000Z',
    trainingRequired: true,
    linkedRecords: ['CC-2026-0034'],
    history: [
      { revision: 1, changeSummary: 'Initial issue.', approvedBy: QA_APPROVER, effectiveOn: '2021-04-12T09:00:00.000Z', supersededOn: '2023-06-01T09:00:00.000Z' },
      { revision: 2, changeSummary: 'Added visual inspection acceptance criteria.', approvedBy: QA_APPROVER, effectiveOn: '2023-06-01T09:00:00.000Z', supersededOn: '2025-11-03T09:00:00.000Z' },
      { revision: 3, changeSummary: 'Aligned hold times with the cleaning validation report.', approvedBy: QA_APPROVER, effectiveOn: '2025-11-03T09:00:00.000Z' },
    ],
  }),
  build({
    id: 'SOP-0031',
    title: 'Operation and system suitability of QC HPLC systems',
    type: 'SOP',
    status: 'In review',
    revision: 2,
    effectiveRevision: 1,
    area: 'QC laboratory',
    owner: 'R. Chen',
    author: 'R. Chen',
    purpose: 'Describe the operation, system suitability testing and audit trail review for HPLC systems used in release testing.',
    scope: 'All HPLC systems in the QC laboratory connected to the chromatography data system.',
    changeSummary: 'Update login, sequence and audit trail review steps for the new chromatography data system (CC-2026-0031).',
    createdOn: '2026-09-28T09:00:00.000Z',
    effectiveOn: '2024-02-19T09:00:00.000Z',
    reviewIntervalMonths: 24,
    nextReviewOn: '2026-02-19T09:00:00.000Z',
    trainingRequired: true,
    linkedRecords: ['CC-2026-0031'],
    reviews: [
      { reviewer: 'Priya Raman', role: 'QA reviewer', decision: 'Accepted', comment: 'Audit trail review frequency matches the data integrity policy.', date: '2026-10-08T11:20:00.000Z' },
      { reviewer: 'Marcus Lee', role: 'Subject matter expert' },
    ],
    history: [{ revision: 1, changeSummary: 'Initial issue.', approvedBy: QA_APPROVER, effectiveOn: '2024-02-19T09:00:00.000Z' }],
  }),
  build({
    id: 'AM-0018',
    title: 'Assay and related substances of paracetamol 500 mg tablets by HPLC',
    type: 'Analytical method',
    status: 'Approval',
    revision: 1,
    area: 'QC laboratory',
    owner: 'A. Patel',
    author: 'A. Patel',
    purpose: 'Validated HPLC method for assay and related substances testing of paracetamol 500 mg tablets.',
    scope: 'Release and stability testing of paracetamol 500 mg tablets, all strengths of the commercial pack.',
    changeSummary: 'Initial issue following method validation report MVR-2026-011.',
    createdOn: '2026-09-15T09:00:00.000Z',
    lastApprovedOn: '2026-10-09T10:00:00.000Z',
    reviewIntervalMonths: 36,
    trainingRequired: true,
    reviews: [
      { reviewer: 'Priya Raman', role: 'QA reviewer', decision: 'Accepted', comment: 'Validation references are complete.', date: '2026-10-02T15:05:00.000Z' },
      { reviewer: 'R. Chen', role: 'Subject matter expert', decision: 'Accepted', comment: 'System suitability limits verified against the validation data.', date: '2026-10-06T09:40:00.000Z' },
    ],
  }),
  build({
    id: 'WI-0044',
    title: 'Blister sealing setup and changeover on Packaging line 1',
    type: 'Work instruction',
    status: 'Approved',
    revision: 3,
    effectiveRevision: 2,
    area: 'Packaging line 1',
    owner: 'J. Morris',
    author: 'J. Morris',
    purpose: 'Step-by-step setup of sealing temperature, dwell time and pressure on the Packaging line 1 blister machine.',
    scope: 'Blister machine on Packaging line 1 for all PVC/aluminium formats.',
    changeSummary: 'Widen the sealing temperature range to 185–200 °C per CC-2026-0038.',
    createdOn: '2026-09-20T09:00:00.000Z',
    lastApprovedOn: '2026-10-06T16:00:00.000Z',
    plannedEffectiveOn: '2026-10-20T09:00:00.000Z',
    effectiveOn: '2025-05-12T09:00:00.000Z',
    reviewIntervalMonths: 24,
    nextReviewOn: '2027-05-12T09:00:00.000Z',
    trainingRequired: true,
    linkedRecords: ['CC-2026-0038'],
    reviews: [
      { reviewer: 'Priya Raman', role: 'QA reviewer', decision: 'Accepted', date: '2026-09-29T10:00:00.000Z' },
      { reviewer: 'Marcus Lee', role: 'Subject matter expert', decision: 'Accepted', comment: 'Matches the seal integrity study.', date: '2026-10-01T13:30:00.000Z' },
    ],
    history: [
      { revision: 1, changeSummary: 'Initial issue.', approvedBy: QA_APPROVER, effectiveOn: '2023-01-16T09:00:00.000Z', supersededOn: '2025-05-12T09:00:00.000Z' },
      { revision: 2, changeSummary: 'Added changeover checklist for new blister formats.', approvedBy: QA_APPROVER, effectiveOn: '2025-05-12T09:00:00.000Z' },
    ],
  }),
  build({
    id: 'POL-0003',
    title: 'Data integrity and good documentation practice policy',
    type: 'Policy',
    status: 'Effective',
    revision: 5,
    effectiveRevision: 5,
    area: 'Quality assurance',
    owner: 'Sarah Miller',
    author: 'Sarah Miller',
    purpose: 'Set the site expectations for ALCOA+ data integrity and good documentation practice for paper and electronic records.',
    scope: 'All GxP records generated, processed or stored at the site.',
    changeSummary: 'Clarified audit trail review responsibilities.',
    createdOn: '2024-08-19T09:00:00.000Z',
    lastApprovedOn: '2024-09-23T09:00:00.000Z',
    effectiveOn: '2024-09-30T09:00:00.000Z',
    reviewIntervalMonths: 24,
    nextReviewOn: '2026-09-30T09:00:00.000Z',
    trainingRequired: true,
    reviews: [
      { reviewer: 'Priya Raman', role: 'QA reviewer', decision: 'Accepted', date: '2024-09-04T09:00:00.000Z' },
      { reviewer: 'Marcus Lee', role: 'Subject matter expert', decision: 'Accepted', date: '2024-09-06T09:00:00.000Z' },
    ],
    history: [
      { revision: 3, changeSummary: 'Added electronic records section.', approvedBy: QA_APPROVER, effectiveOn: '2020-10-05T09:00:00.000Z', supersededOn: '2022-09-26T09:00:00.000Z' },
      { revision: 4, changeSummary: 'Aligned with updated regulatory guidance on data integrity.', approvedBy: QA_APPROVER, effectiveOn: '2022-09-26T09:00:00.000Z', supersededOn: '2024-09-30T09:00:00.000Z' },
      { revision: 5, changeSummary: 'Clarified audit trail review responsibilities.', approvedBy: QA_APPROVER, effectiveOn: '2024-09-30T09:00:00.000Z' },
    ],
  }),
  build({
    id: 'SOP-0047',
    title: 'Environmental monitoring of grade C cleanroom areas',
    type: 'SOP',
    status: 'Effective',
    revision: 1,
    effectiveRevision: 1,
    area: 'Microbiology lab',
    owner: 'A. Patel',
    author: 'A. Patel',
    purpose: 'Define viable and non-viable monitoring locations, frequencies and alert and action limits for grade C areas.',
    scope: 'Grade C cleanrooms in Manufacturing suite 2 and the sterility testing suite.',
    changeSummary: 'Initial issue.',
    createdOn: '2025-09-22T09:00:00.000Z',
    lastApprovedOn: '2025-10-27T09:00:00.000Z',
    effectiveOn: '2025-11-02T09:00:00.000Z',
    reviewIntervalMonths: 12,
    nextReviewOn: '2026-11-02T09:00:00.000Z',
    trainingRequired: true,
    reviews: [
      { reviewer: 'Priya Raman', role: 'QA reviewer', decision: 'Accepted', date: '2025-10-08T09:00:00.000Z' },
      { reviewer: 'Marcus Lee', role: 'Subject matter expert', decision: 'Accepted', date: '2025-10-10T09:00:00.000Z' },
    ],
    history: [{ revision: 1, changeSummary: 'Initial issue.', approvedBy: QA_APPROVER, effectiveOn: '2025-11-02T09:00:00.000Z' }],
  }),
  build({
    id: 'SPEC-0009',
    title: 'Microcrystalline cellulose raw material specification',
    type: 'Specification',
    status: 'Effective',
    revision: 2,
    effectiveRevision: 2,
    area: 'Warehouse',
    owner: 'R. Chen',
    author: 'R. Chen',
    purpose: 'Acceptance criteria and test requirements for incoming microcrystalline cellulose.',
    scope: 'All approved suppliers of microcrystalline cellulose PH-102.',
    changeSummary: 'Added particle size distribution limits.',
    createdOn: '2026-01-12T09:00:00.000Z',
    lastApprovedOn: '2026-02-09T09:00:00.000Z',
    effectiveOn: '2026-02-16T09:00:00.000Z',
    reviewIntervalMonths: 36,
    nextReviewOn: '2029-02-16T09:00:00.000Z',
    trainingRequired: false,
    linkedRecords: ['CC-2026-0036'],
    reviews: [
      { reviewer: 'Priya Raman', role: 'QA reviewer', decision: 'Accepted', date: '2026-01-26T09:00:00.000Z' },
      { reviewer: 'Marcus Lee', role: 'Subject matter expert', decision: 'Accepted', date: '2026-01-28T09:00:00.000Z' },
    ],
    history: [{ revision: 1, changeSummary: 'Initial issue.', approvedBy: QA_APPROVER, effectiveOn: '2022-03-07T09:00:00.000Z', supersededOn: '2026-02-16T09:00:00.000Z' },
      { revision: 2, changeSummary: 'Added particle size distribution limits.', approvedBy: QA_APPROVER, effectiveOn: '2026-02-16T09:00:00.000Z' },
    ],
  }),
  build({
    id: 'SOP-0050',
    title: 'Deviation reporting and investigation',
    type: 'SOP',
    status: 'Draft',
    revision: 1,
    area: 'Quality assurance',
    owner: 'Sarah Miller',
    author: 'Sarah Miller',
    purpose: 'Describe how deviations are reported, classified, investigated and closed in the quality system.',
    scope: 'All GxP departments at the site.',
    changeSummary: 'Initial issue to replace the paper-based deviation procedure.',
    createdOn: '2026-10-09T09:00:00.000Z',
    reviewIntervalMonths: 24,
    trainingRequired: true,
  }),
  build({
    id: 'FRM-0102',
    title: 'Warehouse temperature excursion log',
    type: 'Form',
    status: 'Obsolete',
    revision: 2,
    effectiveRevision: 2,
    area: 'Warehouse',
    owner: 'J. Morris',
    author: 'J. Morris',
    purpose: 'Paper log for manually recording warehouse temperature excursions.',
    scope: 'Ambient and cold-room storage areas.',
    changeSummary: 'Added cold-room section.',
    createdOn: '2023-03-06T09:00:00.000Z',
    lastApprovedOn: '2023-03-27T09:00:00.000Z',
    effectiveOn: '2023-04-03T09:00:00.000Z',
    reviewIntervalMonths: 24,
    trainingRequired: false,
    linkedRecords: ['CC-2026-0027'],
    reviews: [
      { reviewer: 'Priya Raman', role: 'QA reviewer', decision: 'Accepted', date: '2023-03-15T09:00:00.000Z' },
      { reviewer: 'Marcus Lee', role: 'Subject matter expert', decision: 'Accepted', date: '2023-03-17T09:00:00.000Z' },
    ],
    history: [{ revision: 1, changeSummary: 'Initial issue.', approvedBy: QA_APPROVER, effectiveOn: '2020-06-01T09:00:00.000Z', supersededOn: '2023-04-03T09:00:00.000Z' },
      { revision: 2, changeSummary: 'Added cold-room section.', approvedBy: QA_APPROVER, effectiveOn: '2023-04-03T09:00:00.000Z', supersededOn: '2026-08-24T09:00:00.000Z' },
    ],
  }),
]

demoDocuments
  .find((d) => d.id === 'FRM-0102')!
  .audit.unshift({
    id: `doc-audit-${seq++}`,
    timestamp: '2026-08-24T09:00:00.000Z',
    user: 'J. Morris',
    action: 'Status changed to Obsolete',
    toStatus: 'Obsolete',
    detail: 'Replaced by the continuous temperature monitoring system (CC-2026-0027).',
  })
