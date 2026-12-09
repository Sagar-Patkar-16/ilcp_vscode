export const SIGNATURE_MEANINGS = ['Approved', 'Reviewed', 'Authored', 'Verified', 'Rejected'] as const
export type SignatureMeaning = (typeof SIGNATURE_MEANINGS)[number]
export type RequestStatus = 'Pending my signature' | 'Awaiting others' | 'Completed' | 'Rejected'
export type StepStatus = 'Signed' | 'Pending' | 'Waiting' | 'Rejected'

export type ApprovalStep = { order: number; role: string; signer: string; userId: string; meaning: SignatureMeaning; status: StepStatus; signedAt?: string; reason?: string }

export type SignatureRequest = {
  id: string
  recordType: string
  recordId: string
  version: string
  title: string
  module: string
  href: string
  requestedBy: string
  requestedAt: string
  due: string
  status: RequestStatus
  summary: string
  changes: string[]
  steps: ApprovalStep[]
}

export const requests: SignatureRequest[] = [
  {
    id: 'ESR-26-0142',
    recordType: 'SOP',
    recordId: 'SOP-QC-014',
    version: 'v3.0',
    title: 'HPLC system suitability',
    module: 'Document management',
    href: '/documents',
    requestedBy: 'R. Chen',
    requestedAt: '2026-10-07T10:20:00.000Z',
    due: '2026-10-14',
    status: 'Pending my signature',
    summary: 'Revised system suitability criteria for tailing factor and resolution following method transfer.',
    changes: ['Section 6.2 – tailing factor limit revised to ≤ 1.8', 'Section 6.4 – resolution requirement added for impurity B', 'Annexure 2 – updated chromatogram example'],
    steps: [
      { order: 1, role: 'Author', signer: 'R. Chen', userId: 'rchen', meaning: 'Authored', status: 'Signed', signedAt: '2026-10-07T10:18:00.000Z', reason: 'Document authored and ready for review' },
      { order: 2, role: 'Reviewer', signer: 'A. Patel', userId: 'apatel', meaning: 'Reviewed', status: 'Signed', signedAt: '2026-10-09T14:02:00.000Z', reason: 'Technical review complete' },
      { order: 3, role: 'QA approver', signer: 'Sarah Miller', userId: 'smiller', meaning: 'Approved', status: 'Pending' },
      { order: 4, role: 'QA release', signer: 'D. Okafor', userId: 'dokafor', meaning: 'Approved', status: 'Waiting' },
    ],
  },
  {
    id: 'ESR-26-0139',
    recordType: 'CAPA',
    recordId: 'CAPA-26-031',
    version: 'Rev 2',
    title: 'Effectiveness check – tablet hardness drift',
    module: 'CAPA',
    href: '/quality/capa',
    requestedBy: 'J. Morris',
    requestedAt: '2026-10-08T08:45:00.000Z',
    due: '2026-10-15',
    status: 'Pending my signature',
    summary: 'Closure of CAPA after three consecutive batches met hardness specification.',
    changes: ['Effectiveness evidence attached for batches B2609–B2611', 'Closure rationale updated'],
    steps: [
      { order: 1, role: 'CAPA owner', signer: 'J. Morris', userId: 'jmorris', meaning: 'Verified', status: 'Signed', signedAt: '2026-10-08T08:40:00.000Z', reason: 'Effectiveness verified' },
      { order: 2, role: 'QA approver', signer: 'Sarah Miller', userId: 'smiller', meaning: 'Approved', status: 'Pending' },
    ],
  },
  {
    id: 'ESR-26-0136',
    recordType: 'Change control',
    recordId: 'CC-26-044',
    version: 'Rev 1',
    title: 'New blister foil supplier qualification',
    module: 'Change control',
    href: '/quality/change-control',
    requestedBy: 'L. Wilson',
    requestedAt: '2026-10-05T12:10:00.000Z',
    due: '2026-10-19',
    status: 'Awaiting others',
    summary: 'Implementation plan approval for alternate foil supplier.',
    changes: ['Supplier audit report linked', 'Stability commitment added'],
    steps: [
      { order: 1, role: 'Initiator', signer: 'L. Wilson', userId: 'lwilson', meaning: 'Authored', status: 'Signed', signedAt: '2026-10-05T12:05:00.000Z', reason: 'Change initiated' },
      { order: 2, role: 'QA reviewer', signer: 'Sarah Miller', userId: 'smiller', meaning: 'Reviewed', status: 'Signed', signedAt: '2026-10-06T09:31:00.000Z', reason: 'Impact assessment reviewed' },
      { order: 3, role: 'Site head', signer: 'D. Okafor', userId: 'dokafor', meaning: 'Approved', status: 'Pending' },
    ],
  },
  {
    id: 'ESR-26-0131',
    recordType: 'Validation report',
    recordId: 'CSV-26-004',
    version: 'v1.0',
    title: 'LIMS 7.2 upgrade – validation summary report',
    module: 'CSV management',
    href: '/csv/CSV-26-004',
    requestedBy: 'P. Nair',
    requestedAt: '2026-09-29T15:00:00.000Z',
    due: '2026-10-03',
    status: 'Completed',
    summary: 'Final validation summary report for LIMS upgrade.',
    changes: ['All OQ/PQ deviations closed', 'Traceability matrix finalized'],
    steps: [
      { order: 1, role: 'Validation lead', signer: 'P. Nair', userId: 'pnair', meaning: 'Authored', status: 'Signed', signedAt: '2026-09-29T14:55:00.000Z', reason: 'Report authored' },
      { order: 2, role: 'System owner', signer: 'A. Patel', userId: 'apatel', meaning: 'Reviewed', status: 'Signed', signedAt: '2026-09-30T11:12:00.000Z', reason: 'Reviewed for completeness' },
      { order: 3, role: 'QA approver', signer: 'Sarah Miller', userId: 'smiller', meaning: 'Approved', status: 'Signed', signedAt: '2026-10-01T16:40:00.000Z', reason: 'Validation acceptance criteria met' },
    ],
  },
  {
    id: 'ESR-26-0127',
    recordType: 'Deviation',
    recordId: 'DEV-26-118',
    version: 'Rev 1',
    title: 'Temperature excursion – cold room 2',
    module: 'Deviations',
    href: '/quality/deviations',
    requestedBy: 'K. Iyer',
    requestedAt: '2026-09-25T09:00:00.000Z',
    due: '2026-09-30',
    status: 'Rejected',
    summary: 'Deviation closure with product impact assessment.',
    changes: ['Root cause updated to door seal failure'],
    steps: [
      { order: 1, role: 'Investigator', signer: 'K. Iyer', userId: 'kiyer', meaning: 'Authored', status: 'Signed', signedAt: '2026-09-25T08:58:00.000Z', reason: 'Investigation complete' },
      { order: 2, role: 'QA approver', signer: 'Sarah Miller', userId: 'smiller', meaning: 'Rejected', status: 'Rejected', signedAt: '2026-09-26T10:05:00.000Z', reason: 'Impact assessment incomplete for batches in transit' },
    ],
  },
]

export const getRequest = (id: string) => requests.find((r) => r.id === id)

export type SignatureEvent = { id: string; at: string; signer: string; userId: string; meaning: SignatureMeaning; recordType: string; recordId: string; version: string; requestId: string; reason: string; method: 'Password' | 'Password + OTP' }

export const signatureHistory: SignatureEvent[] = requests
  .flatMap((r) =>
    r.steps
      .filter((s) => s.signedAt)
      .map((s, i) => ({
        id: `${r.id}-${s.order}`,
        at: s.signedAt as string,
        signer: s.signer,
        userId: s.userId,
        meaning: s.meaning,
        recordType: r.recordType,
        recordId: r.recordId,
        version: r.version,
        requestId: r.id,
        reason: s.reason ?? '',
        method: (i % 2 === 0 ? 'Password' : 'Password + OTP') as SignatureEvent['method'],
      })),
  )
  .sort((a, b) => b.at.localeCompare(a.at))
