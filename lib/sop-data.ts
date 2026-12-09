import { DEMO_TODAY, addDays, daysUntil } from '@/lib/format'

export const SOP_LIFECYCLE = ['Draft', 'Under Review', 'Approved', 'Issued', 'Under Revision', 'Obsolete'] as const
export type SopStatus = (typeof SOP_LIFECYCLE)[number]

export const SOP_DEPARTMENTS = ['Quality Assurance', 'Quality Control', 'Production', 'Engineering', 'Warehouse', 'Microbiology', 'Regulatory Affairs'] as const
export const SOP_CATEGORIES = ['Quality system', 'Analytical method', 'Manufacturing', 'Equipment', 'Safety', 'Administrative'] as const
export const SOP_SITES = ['Site A · Bengaluru', 'Site B · Hyderabad', 'Site C · Pune'] as const
export const SOP_PEOPLE = ['Dr. Meera Iyer', 'Rahul Menon', 'Priya Nair', 'Arjun Rao', 'Sarah Chen', 'Daniel Okafor', 'Kavya Reddy', 'Vikram Shah'] as const
export const SIGNATURE_MEANINGS = ['Approved — content is accurate and complete', 'Reviewed — technically verified', 'Authored — I am the author of this document'] as const

export type ReviewDecision = 'Pending' | 'Recommended' | 'Changes requested' | 'Rejected'
export type SignatureStatus = 'Not requested' | 'Awaiting signature' | 'Signed' | 'Declined'
export type TrainingStatus = 'Not started' | 'In progress' | 'Completed' | 'Overdue'

export interface DocRef {
  number: string
  title: string
}

export interface SopReview {
  id: string
  round: number
  reviewer: string
  role: string
  assignedAt: string
  completedAt?: string
  decision: ReviewDecision
  comment?: string
  rejectionReason?: string
}

export interface SopComment {
  id: string
  author: string
  section: string
  text: string
  at: string
  resolved: boolean
}

export interface SopApproval {
  approver: string
  role: string
  status: 'Not started' | 'Pending' | 'Approved' | 'Rejected'
  signature: SignatureStatus
  meaning?: string
  signedAt?: string
  comment?: string
}

export interface DistributionEntry {
  id: string
  recipient: string
  department: string
  copyType: 'Controlled copy' | 'Electronic' | 'Reference only'
  copyNumber?: string
  location: string
  status: 'Issued' | 'Pending' | 'Retrieved'
}

export interface TrainingEntry {
  id: string
  employee: string
  department: string
  role: string
  dueAt: string
  status: TrainingStatus
  acknowledgedAt?: string
}

export interface SopVersion {
  version: string
  state: 'Current' | 'Proposed' | 'Superseded' | 'Archived'
  effectiveDate?: string
  archivedAt?: string
  author: string
  changeSummary: string
}

export interface SopSection {
  heading: string
  body: string
}

export interface SopEvent {
  at: string
  actor: string
  action: string
  detail?: string
}

export interface SopObsolescence {
  reason: string
  replacement?: DocRef
  requestedBy: string
  approvedBy: string
  archivedAt: string
  retentionUntil: string
  archiveLocation: string
}

export interface Sop {
  id: string
  number: string
  title: string
  department: string
  version: string
  category: string
  author: string
  effectiveDate?: string
  reviewDate: string
  status: SopStatus
  reviewer: string
  approver: string
  owner: string
  purpose: string
  scope: string
  sites: string[]
  applicableDepartments: string[]
  revisionSummary: string
  relatedDocuments: DocRef[]
  attachment: { name: string; sizeKb: number; pages: number; uploadedAt: string }
  createdAt: string
  submittedAt?: string
  approvedAt?: string
  publishedAt?: string
  revisionStartedAt?: string
  controlledCopy: boolean
  sections: SopSection[]
  proposedSections?: SopSection[]
  revisionNotes?: string
  reviews: SopReview[]
  comments: SopComment[]
  approval: SopApproval
  distribution: DistributionEntry[]
  training: TrainingEntry[]
  versions: SopVersion[]
  events: SopEvent[]
  obsolete?: SopObsolescence
}

const d = (days: number) => addDays(DEMO_TODAY, days)

function standardSections(title: string, department: string): SopSection[] {
  return [
    { heading: '1. Purpose', body: `To define the procedure for ${title.toLowerCase()} so that activities are performed consistently and in compliance with cGMP requirements.` },
    { heading: '2. Scope', body: `Applies to all ${department} personnel and contract staff performing or supervising this activity at the listed sites.` },
    { heading: '3. Responsibilities', body: 'The department head ensures staff are trained. Operators follow this procedure. Quality Assurance verifies compliance during routine oversight.' },
    { heading: '4. Procedure', body: 'Prepare the required materials and records. Perform each step in sequence, recording observations contemporaneously. Escalate any departure from this procedure as a deviation.' },
    { heading: '5. Records', body: 'Completed records are reviewed by the supervisor within one working day and retained per the records retention schedule.' },
  ]
}

function defaultDistribution(department: string, issued: boolean): DistributionEntry[] {
  const status = issued ? 'Issued' : 'Pending'
  return [
    { id: 'dist-1', recipient: 'Quality Assurance document cell', department: 'Quality Assurance', copyType: 'Controlled copy', copyNumber: 'CC-01', location: 'QA master file room', status },
    { id: 'dist-2', recipient: `${department} supervisor`, department, copyType: 'Controlled copy', copyNumber: 'CC-02', location: `${department} area, Bay 2`, status },
    { id: 'dist-3', recipient: `${department} team`, department, copyType: 'Electronic', location: 'ILCP read-only portal', status },
    { id: 'dist-4', recipient: 'Site training coordinator', department: 'Quality Assurance', copyType: 'Reference only', location: 'Training room library', status },
  ]
}

function defaultTraining(department: string, pattern: TrainingStatus[]): TrainingEntry[] {
  const people = [
    ['Kavya Reddy', 'Senior executive'],
    ['Vikram Shah', 'Executive'],
    ['Ananya Das', 'Officer'],
    ['Rohan Gupta', 'Officer'],
    ['Neha Kulkarni', 'Technician'],
    ['Imran Sheikh', 'Technician'],
  ] as const
  return pattern.map((status, i) => ({
    id: `trn-${i + 1}`,
    employee: people[i][0],
    role: people[i][1],
    department,
    dueAt: d(status === 'Overdue' ? -4 - i : 10 + i * 2),
    status,
    acknowledgedAt: status === 'Completed' ? d(-20 + i) : undefined,
  }))
}

interface SopSeed extends Partial<Sop> {
  id: string
  title: string
  department: string
  category: string
  version: string
  status: SopStatus
  reviewDate: string
  author: string
  reviewer: string
  approver: string
}

function makeSop(seed: SopSeed): Sop {
  const issuedLike = seed.status === 'Issued' || seed.status === 'Under Revision' || seed.status === 'Obsolete'
  const sections = seed.sections ?? standardSections(seed.title, seed.department)
  return {
    number: seed.id,
    owner: seed.owner ?? 'Dr. Meera Iyer',
    purpose: seed.purpose ?? sections[0].body,
    scope: seed.scope ?? sections[1].body,
    sites: seed.sites ?? ['Site A · Bengaluru'],
    applicableDepartments: seed.applicableDepartments ?? [seed.department],
    revisionSummary: seed.revisionSummary ?? 'Initial issue.',
    relatedDocuments: seed.relatedDocuments ?? [{ number: 'SOP-QA-001', title: 'Document control and numbering' }],
    attachment: seed.attachment ?? {
      name: `${seed.id}_v${seed.version}.pdf`,
      sizeKb: 420,
      pages: 8,
      uploadedAt: seed.createdAt ?? d(-30),
    },
    createdAt: d(-30),
    controlledCopy: issuedLike,
    sections,
    reviews: [],
    comments: [],
    approval: { approver: seed.approver, role: 'Head, Quality Assurance', status: 'Not started', signature: 'Not requested' },
    distribution: defaultDistribution(seed.department, issuedLike),
    training: defaultTraining(seed.department, issuedLike ? ['Completed', 'Completed', 'Completed', 'Completed', 'In progress', 'Completed'] : ['Not started', 'Not started', 'Not started', 'Not started']),
    versions: [{ version: seed.version, state: issuedLike ? 'Current' : 'Proposed', effectiveDate: seed.effectiveDate, author: seed.author, changeSummary: seed.revisionSummary ?? 'Initial issue.' }],
    events: [],
    ...seed,
  } as Sop
}

const signedApproval = (approver: string, at: string, comment: string): SopApproval => ({
  approver,
  role: 'Head, Quality Assurance',
  status: 'Approved',
  signature: 'Signed',
  meaning: SIGNATURE_MEANINGS[0],
  signedAt: at,
  comment,
})

export const sops: Sop[] = [
  makeSop({
    id: 'SOP-QA-001',
    title: 'Document control and numbering',
    department: 'Quality Assurance',
    category: 'Quality system',
    version: '4.0',
    status: 'Issued',
    author: 'Priya Nair',
    reviewer: 'Rahul Menon',
    approver: 'Dr. Meera Iyer',
    effectiveDate: d(-210),
    reviewDate: d(520),
    createdAt: d(-260),
    submittedAt: d(-245),
    approvedAt: d(-225),
    publishedAt: d(-210),
    sites: ['Site A · Bengaluru', 'Site B · Hyderabad', 'Site C · Pune'],
    applicableDepartments: ['All departments'],
    revisionSummary: 'Added numbering rules for electronic-only documents.',
    relatedDocuments: [{ number: 'SOP-QA-042', title: 'Deviation and incident management' }],
    reviews: [{ id: 'rv-1', round: 1, reviewer: 'Rahul Menon', role: 'QA Manager', assignedAt: d(-245), completedAt: d(-238), decision: 'Recommended', comment: 'Numbering rules are clear. Recommend approval.' }],
    approval: signedApproval('Dr. Meera Iyer', d(-225), 'Approved for issue at all sites.'),
    versions: [
      { version: '4.0', state: 'Current', effectiveDate: d(-210), author: 'Priya Nair', changeSummary: 'Added numbering rules for electronic-only documents.' },
      { version: '3.0', state: 'Superseded', effectiveDate: d(-940), archivedAt: d(-210), author: 'Priya Nair', changeSummary: 'Aligned with revised records retention schedule.' },
      { version: '2.0', state: 'Archived', effectiveDate: d(-1680), archivedAt: d(-940), author: 'Sarah Chen', changeSummary: 'Introduced controlled copy register.' },
    ],
    events: [
      { at: d(-260), actor: 'Priya Nair', action: 'Draft created', detail: 'Revision 4.0 started from 3.0' },
      { at: d(-245), actor: 'Priya Nair', action: 'Submitted for review' },
      { at: d(-238), actor: 'Rahul Menon', action: 'Review completed', detail: 'Recommended for approval' },
      { at: d(-225), actor: 'Dr. Meera Iyer', action: 'Approved and e-signed' },
      { at: d(-210), actor: 'QA document cell', action: 'Issued', detail: 'Controlled copies CC-01 and CC-02 distributed' },
    ],
  }),
  makeSop({
    id: 'SOP-QC-014',
    title: 'HPLC system suitability testing',
    department: 'Quality Control',
    category: 'Analytical method',
    version: '1.0',
    status: 'Under Review',
    author: 'Arjun Rao',
    reviewer: 'Sarah Chen',
    approver: 'Dr. Meera Iyer',
    reviewDate: d(740),
    createdAt: d(-18),
    submittedAt: d(-6),
    relatedDocuments: [
      { number: 'SOP-QC-009', title: 'Cleaning of laboratory glassware' },
      { number: 'SOP-QA-001', title: 'Document control and numbering' },
    ],
    reviews: [
      { id: 'rv-1', round: 1, reviewer: 'Sarah Chen', role: 'QC Manager', assignedAt: d(-6), decision: 'Pending' },
      { id: 'rv-2', round: 1, reviewer: 'Daniel Okafor', role: 'Analytical SME', assignedAt: d(-6), completedAt: d(-2), decision: 'Recommended', comment: 'Acceptance criteria match pharmacopoeial limits.' },
    ],
    comments: [
      { id: 'c-1', author: 'Sarah Chen', section: '4. Procedure', text: 'State the number of replicate injections explicitly (five or six).', at: d(-3), resolved: false },
      { id: 'c-2', author: 'Daniel Okafor', section: '3. Responsibilities', text: 'Add the reviewer role for chromatographic data.', at: d(-2), resolved: true },
    ],
    approval: { approver: 'Dr. Meera Iyer', role: 'Head, Quality Assurance', status: 'Not started', signature: 'Not requested' },
    events: [
      { at: d(-18), actor: 'Arjun Rao', action: 'Draft created' },
      { at: d(-6), actor: 'Arjun Rao', action: 'Submitted for review', detail: 'Assigned to Sarah Chen and Daniel Okafor' },
      { at: d(-2), actor: 'Daniel Okafor', action: 'Review completed', detail: 'Recommended for approval' },
    ],
  }),
  makeSop({
    id: 'SOP-PR-022',
    title: 'Line clearance for packaging operations',
    department: 'Production',
    category: 'Manufacturing',
    version: '2.0',
    status: 'Under Review',
    author: 'Vikram Shah',
    reviewer: 'Rahul Menon',
    approver: 'Dr. Meera Iyer',
    reviewDate: d(730),
    createdAt: d(-25),
    submittedAt: d(-14),
    sites: ['Site A · Bengaluru', 'Site C · Pune'],
    revisionSummary: 'Added photographic evidence of cleared line before batch start.',
    reviews: [
      { id: 'rv-1', round: 1, reviewer: 'Rahul Menon', role: 'QA Manager', assignedAt: d(-14), completedAt: d(-9), decision: 'Recommended', comment: 'Checklist is complete and practical.' },
      { id: 'rv-2', round: 1, reviewer: 'Kavya Reddy', role: 'Production Manager', assignedAt: d(-14), completedAt: d(-8), decision: 'Recommended', comment: 'Operators trialled the new checklist on Line 3.' },
    ],
    approval: { approver: 'Dr. Meera Iyer', role: 'Head, Quality Assurance', status: 'Pending', signature: 'Awaiting signature' },
    versions: [
      { version: '2.0', state: 'Proposed', author: 'Vikram Shah', changeSummary: 'Added photographic evidence of cleared line before batch start.' },
      { version: '1.0', state: 'Current', effectiveDate: d(-700), author: 'Vikram Shah', changeSummary: 'Initial issue.' },
    ],
    events: [
      { at: d(-25), actor: 'Vikram Shah', action: 'Draft created', detail: 'Revision 2.0 started from 1.0' },
      { at: d(-14), actor: 'Vikram Shah', action: 'Submitted for review' },
      { at: d(-9), actor: 'Rahul Menon', action: 'Review completed', detail: 'Recommended for approval' },
      { at: d(-8), actor: 'Kavya Reddy', action: 'Review completed', detail: 'Recommended for approval' },
      { at: d(-8), actor: 'System', action: 'Routed for approval', detail: 'Awaiting e-signature from Dr. Meera Iyer' },
    ],
  }),
  makeSop({
    id: 'SOP-MB-007',
    title: 'Environmental monitoring of cleanrooms',
    department: 'Microbiology',
    category: 'Quality system',
    version: '2.0',
    status: 'Approved',
    author: 'Sarah Chen',
    reviewer: 'Daniel Okafor',
    approver: 'Dr. Meera Iyer',
    effectiveDate: d(7),
    reviewDate: d(737),
    createdAt: d(-40),
    submittedAt: d(-28),
    approvedAt: d(-3),
    revisionSummary: 'Revised alert and action limits for Grade B areas.',
    reviews: [{ id: 'rv-1', round: 1, reviewer: 'Daniel Okafor', role: 'Microbiology SME', assignedAt: d(-28), completedAt: d(-20), decision: 'Recommended', comment: 'Limits are consistent with EU GMP Annex 1.' }],
    approval: signedApproval('Dr. Meera Iyer', d(-3), 'Approved. Issue once training is assigned to Grade B operators.'),
    training: defaultTraining('Microbiology', ['Not started', 'In progress', 'Not started', 'Completed', 'Not started']),
    versions: [
      { version: '2.0', state: 'Proposed', effectiveDate: d(7), author: 'Sarah Chen', changeSummary: 'Revised alert and action limits for Grade B areas.' },
      { version: '1.0', state: 'Current', effectiveDate: d(-720), author: 'Sarah Chen', changeSummary: 'Initial issue.' },
    ],
    events: [
      { at: d(-40), actor: 'Sarah Chen', action: 'Draft created' },
      { at: d(-28), actor: 'Sarah Chen', action: 'Submitted for review' },
      { at: d(-20), actor: 'Daniel Okafor', action: 'Review completed', detail: 'Recommended for approval' },
      { at: d(-3), actor: 'Dr. Meera Iyer', action: 'Approved and e-signed', detail: 'Planned effective date set' },
    ],
  }),
  makeSop({
    id: 'SOP-EN-031',
    title: 'Preventive maintenance of autoclaves',
    department: 'Engineering',
    category: 'Equipment',
    version: '3.0',
    status: 'Under Revision',
    author: 'Daniel Okafor',
    reviewer: 'Rahul Menon',
    approver: 'Dr. Meera Iyer',
    effectiveDate: d(-400),
    reviewDate: d(330),
    createdAt: d(-460),
    submittedAt: d(-440),
    approvedAt: d(-410),
    publishedAt: d(-400),
    revisionStartedAt: d(-5),
    revisionSummary: 'Revision 4.0 proposed: quarterly gasket inspection and new vendor service interval.',
    revisionNotes: 'Triggered by CAPA-2026-0012 after a door-seal failure on Autoclave AC-02. Change control CC-2026-0031 approved the revision.',
    proposedSections: [
      { heading: '1. Purpose', body: 'To define the procedure for preventive maintenance of autoclaves so that sterilisation equipment remains in a validated state.' },
      { heading: '2. Scope', body: 'Applies to all Engineering personnel and contract service engineers maintaining autoclaves AC-01 to AC-04.' },
      { heading: '3. Responsibilities', body: 'The Engineering head ensures staff are trained. Technicians perform maintenance. Quality Assurance approves the annual maintenance plan.' },
      { heading: '4. Procedure', body: 'Inspect door gaskets quarterly and replace them at signs of wear or every 12 months. Perform vacuum leak tests weekly. The vendor services the unit every six months.' },
      { heading: '5. Records', body: 'Completed records are reviewed by the supervisor within one working day and retained per the records retention schedule.' },
    ],
    sections: [
      { heading: '1. Purpose', body: 'To define the procedure for preventive maintenance of autoclaves so that sterilisation equipment remains in a validated state.' },
      { heading: '2. Scope', body: 'Applies to all Engineering personnel maintaining autoclaves AC-01 to AC-04.' },
      { heading: '3. Responsibilities', body: 'The Engineering head ensures staff are trained. Technicians perform maintenance. Quality Assurance approves the annual maintenance plan.' },
      { heading: '4. Procedure', body: 'Inspect door gaskets annually. Perform vacuum leak tests weekly. The vendor services the unit every twelve months.' },
      { heading: '5. Records', body: 'Completed records are reviewed by the supervisor within one working day and retained per the records retention schedule.' },
    ],
    relatedDocuments: [
      { number: 'SOP-QA-001', title: 'Document control and numbering' },
      { number: 'SOP-MB-007', title: 'Environmental monitoring of cleanrooms' },
    ],
    reviews: [{ id: 'rv-1', round: 1, reviewer: 'Rahul Menon', role: 'QA Manager', assignedAt: d(-440), completedAt: d(-430), decision: 'Recommended', comment: 'Recommended.' }],
    approval: signedApproval('Dr. Meera Iyer', d(-410), 'Approved for issue.'),
    versions: [
      { version: '4.0', state: 'Proposed', author: 'Daniel Okafor', changeSummary: 'Quarterly gasket inspection; six-month vendor service interval; contract engineers in scope.' },
      { version: '3.0', state: 'Current', effectiveDate: d(-400), author: 'Daniel Okafor', changeSummary: 'Added weekly vacuum leak test.' },
      { version: '2.0', state: 'Archived', effectiveDate: d(-1130), archivedAt: d(-400), author: 'Arjun Rao', changeSummary: 'Updated for AC-04 commissioning.' },
      { version: '1.0', state: 'Archived', effectiveDate: d(-1860), archivedAt: d(-1130), author: 'Arjun Rao', changeSummary: 'Initial issue.' },
    ],
    events: [
      { at: d(-460), actor: 'Daniel Okafor', action: 'Draft created', detail: 'Revision 3.0' },
      { at: d(-440), actor: 'Daniel Okafor', action: 'Submitted for review' },
      { at: d(-410), actor: 'Dr. Meera Iyer', action: 'Approved and e-signed' },
      { at: d(-400), actor: 'QA document cell', action: 'Issued' },
      { at: d(-5), actor: 'Daniel Okafor', action: 'Revision started', detail: 'Revision 4.0 linked to CC-2026-0031' },
    ],
  }),
  makeSop({
    id: 'SOP-WH-005',
    title: 'Receipt and quarantine of raw materials',
    department: 'Warehouse',
    category: 'Manufacturing',
    version: '1.0',
    status: 'Draft',
    author: 'Kavya Reddy',
    reviewer: 'Rahul Menon',
    approver: 'Dr. Meera Iyer',
    reviewDate: d(750),
    createdAt: d(-4),
    events: [{ at: d(-4), actor: 'Kavya Reddy', action: 'Draft created' }],
  }),
  makeSop({
    id: 'SOP-RA-003',
    title: 'Archiving of regulatory submissions',
    department: 'Regulatory Affairs',
    category: 'Administrative',
    version: '1.0',
    status: 'Draft',
    author: 'Priya Nair',
    reviewer: 'Rahul Menon',
    approver: 'Dr. Meera Iyer',
    reviewDate: d(760),
    createdAt: d(-35),
    reviews: [
      {
        id: 'rv-1',
        round: 1,
        reviewer: 'Rahul Menon',
        role: 'QA Manager',
        assignedAt: d(-20),
        completedAt: d(-12),
        decision: 'Rejected',
        comment: 'Retention periods conflict with the corporate records schedule.',
        rejectionReason: 'Section 5 specifies 5-year retention; the corporate schedule requires 15 years for marketing authorisation dossiers. Revise and resubmit.',
      },
    ],
    comments: [{ id: 'c-1', author: 'Rahul Menon', section: '5. Records', text: 'Retention must be 15 years for MA dossiers.', at: d(-12), resolved: false }],
    events: [
      { at: d(-35), actor: 'Priya Nair', action: 'Draft created' },
      { at: d(-20), actor: 'Priya Nair', action: 'Submitted for review' },
      { at: d(-12), actor: 'Rahul Menon', action: 'Review rejected', detail: 'Returned to draft' },
    ],
  }),
  makeSop({
    id: 'SOP-QA-042',
    title: 'Deviation and incident management',
    department: 'Quality Assurance',
    category: 'Quality system',
    version: '1.0',
    status: 'Issued',
    author: 'Rahul Menon',
    reviewer: 'Priya Nair',
    approver: 'Dr. Meera Iyer',
    effectiveDate: d(-705),
    reviewDate: d(25),
    createdAt: d(-760),
    submittedAt: d(-745),
    approvedAt: d(-715),
    publishedAt: d(-705),
    sites: ['Site A · Bengaluru', 'Site B · Hyderabad', 'Site C · Pune'],
    applicableDepartments: ['All departments'],
    relatedDocuments: [{ number: 'SOP-QA-018', title: 'Handling of deviations (legacy)' }],
    approval: signedApproval('Dr. Meera Iyer', d(-715), 'Approved. Supersedes SOP-QA-018.'),
    training: defaultTraining('Quality Assurance', ['Completed', 'Completed', 'Completed', 'Overdue', 'Completed', 'Completed']),
    events: [
      { at: d(-760), actor: 'Rahul Menon', action: 'Draft created' },
      { at: d(-715), actor: 'Dr. Meera Iyer', action: 'Approved and e-signed' },
      { at: d(-705), actor: 'QA document cell', action: 'Issued', detail: 'Supersedes SOP-QA-018' },
    ],
  }),
  makeSop({
    id: 'SOP-QC-009',
    title: 'Cleaning of laboratory glassware',
    department: 'Quality Control',
    category: 'Analytical method',
    version: '2.0',
    status: 'Issued',
    author: 'Arjun Rao',
    reviewer: 'Sarah Chen',
    approver: 'Dr. Meera Iyer',
    effectiveDate: d(-742),
    reviewDate: d(-12),
    createdAt: d(-790),
    publishedAt: d(-742),
    approvedAt: d(-750),
    approval: signedApproval('Dr. Meera Iyer', d(-750), 'Approved.'),
    events: [
      { at: d(-750), actor: 'Dr. Meera Iyer', action: 'Approved and e-signed' },
      { at: d(-742), actor: 'QA document cell', action: 'Issued' },
      { at: d(-12), actor: 'System', action: 'Periodic review overdue', detail: 'Owner notified' },
    ],
  }),
  makeSop({
    id: 'SOP-QA-018',
    title: 'Handling of deviations (legacy)',
    department: 'Quality Assurance',
    category: 'Quality system',
    version: '5.0',
    status: 'Obsolete',
    author: 'Sarah Chen',
    reviewer: 'Rahul Menon',
    approver: 'Dr. Meera Iyer',
    effectiveDate: d(-1500),
    reviewDate: d(-705),
    createdAt: d(-1560),
    submittedAt: d(-1540),
    approvedAt: d(-1510),
    publishedAt: d(-1500),
    controlledCopy: false,
    approval: signedApproval('Dr. Meera Iyer', d(-1510), 'Approved.'),
    distribution: defaultDistribution('Quality Assurance', true).map((entry) => ({ ...entry, status: 'Retrieved' as const })),
    versions: [
      { version: '5.0', state: 'Archived', effectiveDate: d(-1500), archivedAt: d(-705), author: 'Sarah Chen', changeSummary: 'Added trending requirement.' },
      { version: '4.0', state: 'Archived', effectiveDate: d(-2230), archivedAt: d(-1500), author: 'Sarah Chen', changeSummary: 'Introduced risk classification.' },
    ],
    obsolete: {
      reason: 'Superseded by a combined deviation and incident procedure aligned with the new electronic quality system.',
      replacement: { number: 'SOP-QA-042', title: 'Deviation and incident management' },
      requestedBy: 'Rahul Menon',
      approvedBy: 'Dr. Meera Iyer',
      archivedAt: d(-705),
      retentionUntil: addDays(d(-705), 365 * 10),
      archiveLocation: 'QA archive room · Cabinet 4, Shelf B',
    },
    events: [
      { at: d(-1500), actor: 'QA document cell', action: 'Issued', detail: 'Version 5.0' },
      { at: d(-720), actor: 'Rahul Menon', action: 'Obsolescence requested', detail: 'Replacement SOP-QA-042 approved' },
      { at: d(-705), actor: 'Dr. Meera Iyer', action: 'Obsolescence approved and e-signed' },
      { at: d(-705), actor: 'QA document cell', action: 'Controlled copies retrieved', detail: 'CC-01 and CC-02 stamped OBSOLETE' },
      { at: d(-705), actor: 'System', action: 'Archived', detail: 'Moved to archive; removed from read-only portal' },
    ],
  }),
]

export function getSop(id: string) {
  return sops.find((sop) => sop.id === id)
}

export function isPendingApproval(sop: Sop) {
  return sop.status === 'Under Review' && sop.reviews.length > 0 && sop.reviews.every((r) => r.decision === 'Recommended')
}

export function reviewTiming(sop: Sop): 'overdue' | 'due' | null {
  if (sop.status === 'Obsolete' || sop.status === 'Draft') return null
  const days = daysUntil(sop.reviewDate)
  if (days < 0) return 'overdue'
  if (days <= 60) return 'due'
  return null
}

export function sopMetrics() {
  return {
    total: sops.length,
    effective: sops.filter((s) => s.status === 'Issued').length,
    drafts: sops.filter((s) => s.status === 'Draft').length,
    pendingReview: sops.filter((s) => s.status === 'Under Review' && !isPendingApproval(s)).length,
    pendingApproval: sops.filter(isPendingApproval).length,
    dueForReview: sops.filter((s) => reviewTiming(s) === 'due').length,
    overdue: sops.filter((s) => reviewTiming(s) === 'overdue').length,
    obsolete: sops.filter((s) => s.status === 'Obsolete').length,
  }
}
