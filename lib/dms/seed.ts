import { randomUUID } from 'node:crypto'
import { type ObjectStorage, sha256Hex } from './adapters'
import { ORG_SCOPE_ID } from './authz'
import { PRINCIPALS } from './principals'
import type { AuditEvent, ControlledCopy, DmsAction, DmsDocType, DmsDocument, DmsState, DmsVersion, DmsVersionStatus, Folder, PermissionGrant } from './types'

const DAY = 86_400_000

interface SeedDoc {
  id: string
  title: string
  type: DmsDocType
  folderId: string
  ownerId: string
  tags: string[]
  description: string
  versions: { status: DmsVersionStatus; ageDays: number; summary: string; uploaderId?: string }[]
  reviewDueInDays?: number
  periodicDueInDays?: number
  copies?: { versionIndex: number; recipient: string; location: string; recalled?: string }[]
  archived?: string
}

const FOLDERS: Omit<Folder, 'createdAt' | 'createdBy'>[] = [
  { id: 'fld-qms', name: 'Quality management system', parentId: null, site: 'Boston', department: 'Quality Assurance', requiresApproval: true, reviewDays: 10 },
  { id: 'fld-qms-policies', name: 'Policies', parentId: 'fld-qms', site: 'Boston', department: 'Quality Assurance', requiresApproval: true, reviewDays: 14 },
  { id: 'fld-qms-sops', name: 'Quality SOPs', parentId: 'fld-qms', site: 'Boston', department: 'Quality Assurance', requiresApproval: true, reviewDays: 10 },
  { id: 'fld-qc', name: 'Quality Control laboratory', parentId: null, site: 'Boston', department: 'Quality Control', requiresApproval: true, reviewDays: 7 },
  { id: 'fld-qc-sops', name: 'Laboratory SOPs', parentId: 'fld-qc', site: 'Boston', department: 'Quality Control', requiresApproval: true, reviewDays: 7 },
  { id: 'fld-qc-methods', name: 'Analytical methods', parentId: 'fld-qc', site: 'Boston', department: 'Quality Control', requiresApproval: true, reviewDays: 7 },
  { id: 'fld-qc-specs', name: 'Specifications', parentId: 'fld-qc', site: 'Boston', department: 'Quality Control', requiresApproval: true, reviewDays: 7 },
  { id: 'fld-mfg', name: 'Manufacturing', parentId: null, site: 'Dublin', department: 'Manufacturing', requiresApproval: true, reviewDays: 7 },
  { id: 'fld-mfg-wi', name: 'Work instructions', parentId: 'fld-mfg', site: 'Dublin', department: 'Manufacturing', requiresApproval: true, reviewDays: 5 },
  { id: 'fld-mfg-forms', name: 'Forms and logs', parentId: 'fld-mfg', site: 'Dublin', department: 'Manufacturing', requiresApproval: false, reviewDays: 5 },
]

const DOCS: SeedDoc[] = [
  {
    id: 'POL-0003', title: 'Data integrity and good documentation practice policy', type: 'Policy', folderId: 'fld-qms-policies', ownerId: 'u-admin',
    tags: ['alcoa+', 'data integrity', 'gdp'], description: 'Sets the ALCOA+ expectations for all GxP records, paper and electronic.',
    versions: [
      { status: 'Superseded', ageDays: 540, summary: 'Initial issue' },
      { status: 'Effective', ageDays: 120, summary: 'Added audit trail review frequency and hybrid record controls', uploaderId: 'u-admin' },
    ],
    periodicDueInDays: 610,
  },
  {
    id: 'SOP-0050', title: 'Deviation reporting and investigation', type: 'SOP', folderId: 'fld-qms-sops', ownerId: 'u-admin',
    tags: ['capa', 'deviation'], description: 'Classification, investigation and closure of deviations.',
    versions: [{ status: 'Draft', ageDays: 3, summary: 'Initial draft' }],
  },
  {
    id: 'SOP-0031', title: 'Operation and system suitability of QC HPLC systems', type: 'SOP', folderId: 'fld-qc-sops', ownerId: 'u-author',
    tags: ['hplc', 'laboratory', 'system suitability'], description: 'Start-up, system suitability and shutdown of HPLC systems in the QC laboratory.',
    versions: [
      { status: 'Effective', ageDays: 400, summary: 'Initial issue' },
      { status: 'In review', ageDays: 2, summary: 'Tightened tailing factor limit and added column log requirement' },
    ],
    reviewDueInDays: 3,
    copies: [{ versionIndex: 0, recipient: 'QC laboratory bench 2', location: 'Building B, room 114' }],
  },
  {
    id: 'AM-0018', title: 'Assay and related substances of paracetamol 500 mg tablets by HPLC', type: 'Analytical method', folderId: 'fld-qc-methods', ownerId: 'u-author',
    tags: ['hplc', 'paracetamol', 'validated'], description: 'Validated stability-indicating method for assay and impurities.',
    versions: [{ status: 'In review', ageDays: 9, summary: 'Initial issue following method validation VAL-0042' }],
    reviewDueInDays: -2,
  },
  {
    id: 'SPEC-0009', title: 'Microcrystalline cellulose raw material specification', type: 'Specification', folderId: 'fld-qc-specs', ownerId: 'u-author',
    tags: ['excipient', 'raw material'], description: 'Acceptance criteria and test methods for MCC PH-102.',
    versions: [
      { status: 'Superseded', ageDays: 900, summary: 'Initial issue' },
      { status: 'Effective', ageDays: 700, summary: 'Aligned microbial limits with Ph. Eur. 5.1.4' },
    ],
    periodicDueInDays: 18,
  },
  {
    id: 'SOP-0047', title: 'Environmental monitoring of grade C cleanroom areas', type: 'SOP', folderId: 'fld-qc-sops', ownerId: 'u-author',
    tags: ['cleanroom', 'environmental monitoring'], description: 'Viable and non-viable monitoring locations, frequencies and alert limits.',
    versions: [{ status: 'Effective', ageDays: 200, summary: 'Initial issue' }],
    periodicDueInDays: 530,
  },
  {
    id: 'WI-0044', title: 'Blister sealing setup and changeover on Packaging line 1', type: 'Work instruction', folderId: 'fld-mfg-wi', ownerId: 'u-author-2',
    tags: ['changeover', 'packaging'], description: 'Setup, sealing temperature verification and line clearance for blister packing.',
    versions: [
      { status: 'Superseded', ageDays: 300, summary: 'Initial issue' },
      { status: 'Effective', ageDays: 90, summary: 'Added second-person line clearance check' },
      { status: 'Draft', ageDays: 1, summary: 'Updated sealing temperature window for new foil supplier' },
    ],
    copies: [
      { versionIndex: 0, recipient: 'Packaging line 1 station', location: 'Dublin, Hall 3', recalled: 'Superseded by version 2' },
      { versionIndex: 1, recipient: 'Packaging line 1 station', location: 'Dublin, Hall 3' },
    ],
    periodicDueInDays: 640,
  },
  {
    id: 'SOP-0012', title: 'Cleaning and sanitization of Manufacturing suite 2 equipment', type: 'SOP', folderId: 'fld-mfg', ownerId: 'u-author-2',
    tags: ['cleaning', 'sanitization'], description: 'Cleaning agents, contact times and visual inspection for suite 2.',
    versions: [
      { status: 'Effective', ageDays: 690, summary: 'Initial issue' },
      { status: 'Rejected', ageDays: 20, summary: 'Replaced detergent', uploaderId: 'u-author-2' },
    ],
    periodicDueInDays: -5,
  },
  {
    id: 'FRM-0102', title: 'Warehouse temperature excursion log', type: 'Form', folderId: 'fld-mfg-forms', ownerId: 'u-author-2',
    tags: ['temperature', 'warehouse'], description: 'Paper log for recording warehouse temperature excursions.',
    versions: [{ status: 'Effective', ageDays: 800, summary: 'Initial issue' }],
    archived: 'Replaced by the electronic monitoring system.',
  },
]

function body(doc: SeedDoc, index: number) {
  const steps = [
    'Confirm the current effective revision before use.',
    'Record all entries contemporaneously in indelible ink or the validated system.',
    'Escalate any deviation to Quality Assurance within one working day.',
  ]
  if (index >= 1) steps.splice(1, 0, `Apply the change: ${doc.versions[index].summary.toLowerCase()}.`)
  if (index >= 2) steps.push('Verify the new settings with a second person and sign the batch record.')
  return [
    `# ${doc.id} ${doc.title}`,
    '',
    `Version: ${index + 1}`,
    '',
    '## Purpose',
    doc.description,
    '',
    '## Scope',
    `Applies to ${FOLDERS.find((f) => f.id === doc.folderId)!.department} personnel.`,
    '',
    '## Responsibilities',
    index >= 1 ? '- Document owner: maintains this procedure and trains affected staff.' : '- Document owner: maintains this procedure.',
    '- Quality Assurance: approves changes and audits compliance.',
    '',
    '## Procedure',
    ...steps.map((s, i) => `${i + 1}. ${s}`),
    '',
  ].join('\n')
}

function grant(scopeType: PermissionGrant['scopeType'], scopeId: string, subjectType: 'role' | 'user', subject: string, actions: DmsAction[], at: string): PermissionGrant {
  return { id: randomUUID(), scopeType, scopeId, subjectType, subject, actions, createdBy: 'System', createdAt: at }
}

export async function buildSeedState(storage: ObjectStorage, now = new Date()): Promise<DmsState> {
  const at = (days: number) => new Date(now.getTime() - days * DAY).toISOString()
  const created = at(1000)
  const folders: Folder[] = FOLDERS.map((f) => ({ ...f, createdAt: created, createdBy: 'System' }))
  const audit: AuditEvent[] = []
  const person = (id: string) => PRINCIPALS.find((p) => p.id === id)!
  const log = (when: string, actorId: string, action: string, documentId: string, versionId: string | undefined, detail: string) => {
    const p = person(actorId)
    audit.push({ id: randomUUID(), at: when, actorId: p.id, actor: p.name, actorRole: p.role, action, outcome: 'success', documentId, versionId, detail })
  }

  const documents: DmsDocument[] = []
  for (const seed of DOCS) {
    const folder = folders.find((f) => f.id === seed.folderId)!
    const owner = person(seed.ownerId)
    const versions: DmsVersion[] = []
    for (const [i, v] of seed.versions.entries()) {
      const bytes = new TextEncoder().encode(body(seed, i))
      const id = randomUUID()
      const storageKey = `documents/${seed.id}/${id}`
      await storage.put(storageKey, bytes)
      const uploader = person(v.uploaderId ?? seed.ownerId)
      const decided = v.status === 'Effective' || v.status === 'Superseded' || v.status === 'Rejected'
      const approver = person('u-qa')
      versions.push({
        id, number: i + 1, status: v.status, fileName: `${seed.id}-v${i + 1}.md`, mimeType: 'text/markdown', size: bytes.byteLength,
        sha256: sha256Hex(bytes), storageKey, changeSummary: v.summary, uploadedBy: uploader.name, uploadedAt: at(v.ageDays),
        ...(decided ? { decidedBy: approver.name, decidedAt: at(Math.max(v.ageDays - 2, 0)), decisionComment: v.status === 'Rejected' ? 'Detergent change requires a cleaning validation study first.' : undefined } : {}),
      })
      log(at(v.ageDays), uploader.id, i === 0 ? 'Document created' : 'Version uploaded', seed.id, id, `v${i + 1} ${seed.id}-v${i + 1}.md, SHA-256 ${sha256Hex(bytes)}.`)
      if (decided) log(at(Math.max(v.ageDays - 2, 0)), approver.id, v.status === 'Rejected' ? 'Version rejected' : 'Version approved', seed.id, id, `v${i + 1} ${v.status === 'Rejected' ? 'rejected' : 'approved and effective'}.`)
      if (v.status === 'In review') log(at(v.ageDays), uploader.id, 'Submitted for review', seed.id, id, `v${i + 1} submitted.`)
    }
    const effective = versions.find((v) => v.status === 'Effective')
    const copies: ControlledCopy[] = (seed.copies ?? []).map((c, i) => ({
      id: randomUUID(), copyNumber: i + 1, versionId: versions[c.versionIndex].id, versionNumber: c.versionIndex + 1, recipient: c.recipient, location: c.location,
      status: c.recalled || seed.archived ? 'Recalled' : 'Issued', issuedBy: 'Sarah Miller', issuedAt: versions[c.versionIndex].decidedAt ?? created,
      ...(c.recalled || seed.archived ? { recalledBy: 'Sarah Miller', recalledAt: at(30), recallReason: c.recalled ?? 'Document archived' } : {}),
    }))
    const status = seed.archived ? 'Archived' : versions.at(-1)!.status === 'In review' ? 'In review' : effective ? 'Effective' : 'Draft'
    documents.push({
      id: seed.id, title: seed.title, type: seed.type, description: seed.description, folderId: folder.id, site: folder.site, department: folder.department,
      tags: seed.tags, owner: owner.name, ownerId: owner.id, status, effectiveVersionId: effective?.id ?? null,
      reviewDueDate: seed.reviewDueInDays !== undefined ? at(-seed.reviewDueInDays) : null,
      nextPeriodicReview: seed.periodicDueInDays !== undefined ? at(-seed.periodicDueInDays) : null,
      versions, copies, createdAt: versions[0].uploadedAt, updatedAt: versions.at(-1)!.uploadedAt,
      ...(seed.archived ? { statusBeforeArchive: 'Effective' as const, archivedAt: at(30), archivedBy: 'Sarah Miller', archiveReason: seed.archived } : {}),
    })
    if (seed.archived) log(at(30), 'u-admin', 'Document archived', seed.id, undefined, seed.archived)
  }

  const grants: PermissionGrant[] = [
    grant('organization', ORG_SCOPE_ID, 'role', 'Administrator', ['view', 'download', 'upload', 'edit', 'approve', 'archive', 'manage', 'export'], created),
    grant('organization', ORG_SCOPE_ID, 'role', 'QA approver', ['view', 'download', 'approve', 'archive', 'export'], created),
    grant('organization', ORG_SCOPE_ID, 'role', 'Reader', ['view'], created),
    grant('folder', 'fld-qms-policies', 'role', 'Document author', ['view', 'download'], created),
    grant('department', 'Boston/Quality Control', 'role', 'Document author', ['view', 'download', 'upload', 'edit'], created),
    grant('department', 'Dublin/Manufacturing', 'role', 'Document author', ['view', 'download', 'upload', 'edit'], created),
    grant('site', 'Dublin', 'role', 'Reader', ['download'], created),
    grant('document', 'SOP-0050', 'user', 'u-author', ['view', 'download'], created),
  ]

  return {
    schemaVersion: 1,
    sequence: {},
    folders,
    documents,
    grants,
    audit: audit.sort((a, b) => a.at.localeCompare(b.at)),
    notifications: [
      { id: randomUUID(), at: at(2), recipientType: 'role', recipient: 'QA approver', documentId: 'SOP-0031', kind: 'review-requested', message: 'SOP-0031 v2 is awaiting your approval.' },
      { id: randomUUID(), at: at(9), recipientType: 'role', recipient: 'QA approver', documentId: 'AM-0018', kind: 'review-requested', message: 'AM-0018 v1 is awaiting your approval.' },
      { id: randomUUID(), at: at(18), recipientType: 'user', recipient: 'u-author-2', documentId: 'SOP-0012', kind: 'rejected', message: 'SOP-0012 v2 was rejected: detergent change requires a cleaning validation study first.' },
    ],
  }
}
