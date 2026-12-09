import { randomUUID } from 'node:crypto'
import { type MetadataRepository, type ObjectStorage, sha256Hex } from './adapters'
import { can, departmentScopeId, documentScopes, effectiveActions, folderAncestors, folderScopes, ORG_SCOPE_ID, type ScopeRef } from './authz'
import { diffLines, type DiffLine } from './diff'
import { badRequest, conflict, DmsError, forbidden, notFound } from './errors'
import { isTextMime, validateUpload } from './files'
import { DownloadTokenSigner } from './tokens'
import {
  DMS_ACTIONS,
  type AuditEvent,
  type DmsAction,
  type DmsDocStatus,
  type DmsDocType,
  type DmsDocument,
  type DmsNotification,
  type DmsState,
  type DmsVersion,
  type DocumentSummary,
  type DocumentView,
  type DueNotice,
  type Folder,
  type Page,
  type PermissionGrant,
  type Principal,
  type ScopeType,
} from './types'

export const TYPE_PREFIX: Record<DmsDocType, string> = {
  SOP: 'SOP',
  'Work instruction': 'WI',
  Policy: 'POL',
  Form: 'FRM',
  Specification: 'SPEC',
  'Analytical method': 'AM',
}

const DAY = 86_400_000
export const PERIODIC_REVIEW_DAYS = 730
export const DUE_SOON_DAYS = 7
export const PERIODIC_DUE_SOON_DAYS = 30

export interface UploadInput {
  fileName: string
  bytes: Uint8Array
}

export interface CreateDocumentInput {
  title: string
  type: DmsDocType
  description: string
  folderId: string
  tags: string[]
  changeSummary: string
}

export interface MetadataPatch {
  title?: string
  description?: string
  tags?: string[]
  folderId?: string
}

export interface ListQuery {
  q?: string
  folderId?: string
  type?: DmsDocType
  status?: DmsDocStatus
  tag?: string
  site?: string
  department?: string
  includeArchived?: boolean
  sort?: 'updated' | 'id' | 'title' | 'reviewDue'
  page?: number
  pageSize?: number
}

export type WorkflowAction = 'submit' | 'withdraw' | 'approve' | 'reject' | 'publish'

export interface ComparisonResult {
  a: DmsVersion
  b: DmsVersion
  metadata: { field: string; a: string; b: string }[]
  sameContent: boolean
  text: DiffLine[] | null
  textUnavailableReason: string | null
}

export interface IntegrityResult {
  versionId: string
  number: number
  expected: string
  actual: string | null
  ok: boolean
}

export interface DownloadPayload {
  bytes: Uint8Array
  fileName: string
  mimeType: string
  disposition: 'inline' | 'attachment'
  sha256: string
}

interface DeniedAudit {
  principal: Principal
  action: string
  documentId?: string
  versionId?: string
}

const DRAFT_VISIBILITY: DmsAction[] = ['upload', 'edit', 'approve', 'manage']

function isForbiddenWithAudit(error: unknown): error is DmsError & { details: { audit: DeniedAudit } } {
  return error instanceof DmsError && error.code === 'forbidden' && Boolean(error.details?.audit)
}

export class DmsService {
  constructor(
    private readonly repo: MetadataRepository,
    private readonly storage: ObjectStorage,
    private readonly signer: DownloadTokenSigner,
    private readonly now: () => Date = () => new Date(),
  ) {}

  private iso() {
    return this.now().toISOString()
  }

  private async mutate<T>(fn: (state: DmsState) => T | Promise<T>): Promise<T> {
    try {
      return await this.repo.transact(fn)
    } catch (error) {
      if (isForbiddenWithAudit(error)) await this.recordDenied(error.details.audit)
      throw error
    }
  }

  private async query<T>(fn: (state: DmsState) => T | Promise<T>): Promise<T> {
    try {
      return await fn(await this.repo.read())
    } catch (error) {
      if (isForbiddenWithAudit(error)) await this.recordDenied(error.details.audit)
      throw error
    }
  }

  private async recordDenied({ principal, action, documentId, versionId }: DeniedAudit) {
    await this.repo.transact((state) => {
      this.audit(state, principal, `Access denied: ${action}`, { documentId, versionId, outcome: 'denied', detail: `Missing permission for ${action}.` })
    })
  }

  private audit(
    state: DmsState,
    p: Principal,
    action: string,
    extra: { documentId?: string; versionId?: string; detail?: string; outcome?: AuditEvent['outcome'] } = {},
  ) {
    state.audit.push({
      id: randomUUID(),
      at: this.iso(),
      actorId: p.id,
      actor: p.name,
      actorRole: p.role,
      action,
      outcome: extra.outcome ?? 'success',
      documentId: extra.documentId,
      versionId: extra.versionId,
      detail: extra.detail ?? '',
    })
  }

  private notify(state: DmsState, n: Omit<DmsNotification, 'id' | 'at'>) {
    state.notifications.push({ id: randomUUID(), at: this.iso(), ...n })
  }

  private require(state: DmsState, p: Principal, action: DmsAction, scopes: ScopeRef[], audit: Omit<DeniedAudit, 'principal'>) {
    if (!can(state, p, action, scopes)) {
      throw new DmsError('forbidden', `You do not have ${action} permission for this ${scopes.at(-1)?.type ?? 'resource'}.`, {
        audit: { principal: p, ...audit },
      })
    }
  }

  private findDoc(state: DmsState, id: string) {
    const doc = state.documents.find((d) => d.id === id)
    if (!doc) throw notFound(`Document ${id} was not found.`)
    return doc
  }

  private findFolder(state: DmsState, id: string) {
    const folder = state.folders.find((f) => f.id === id)
    if (!folder) throw notFound(`Folder ${id} was not found.`)
    return folder
  }

  private findVersion(doc: DmsDocument, versionId: string) {
    const version = doc.versions.find((v) => v.id === versionId)
    if (!version) throw notFound(`Version ${versionId} was not found on ${doc.id}.`)
    return version
  }

  private latest(doc: DmsDocument) {
    return doc.versions.at(-1)!
  }

  /** Readers without authoring or approval rights see only released (effective or superseded) versions. */
  private visibleVersions(state: DmsState, p: Principal, doc: DmsDocument) {
    const actions = effectiveActions(state, p, documentScopes(state, doc))
    if (!actions.has('view')) return null
    if (DRAFT_VISIBILITY.some((a) => actions.has(a))) return { actions, versions: doc.versions }
    const released = doc.versions.filter((v) => v.status === 'Effective' || v.status === 'Superseded')
    return released.length ? { actions, versions: released } : null
  }

  private requireVisible(state: DmsState, p: Principal, doc: DmsDocument, action: string) {
    const visible = this.visibleVersions(state, p, doc)
    if (!visible) throw new DmsError('forbidden', 'You do not have permission to view this document.', { audit: { principal: p, action, documentId: doc.id } })
    return visible
  }

  private folderPath(state: DmsState, folderId: string) {
    return folderAncestors(state, folderId).map((f) => f.name)
  }

  private toView(state: DmsState, p: Principal, doc: DmsDocument): DocumentView {
    const { actions, versions } = this.requireVisible(state, p, doc, 'view')
    return { ...doc, versions, folderPath: this.folderPath(state, doc.folderId), allowed: DMS_ACTIONS.filter((a) => actions.has(a)) }
  }

  private nextDocumentId(state: DmsState, type: DmsDocType) {
    const prefix = TYPE_PREFIX[type]
    const existing = state.documents.filter((d) => d.id.startsWith(`${prefix}-`)).map((d) => Number(d.id.split('-')[1]) || 0)
    const n = Math.max(state.sequence[prefix] ?? 0, ...existing) + 1
    state.sequence[prefix] = n
    return `${prefix}-${String(n).padStart(4, '0')}`
  }

  private async storeVersion(doc: { id: string }, number: number, file: UploadInput, p: Principal, changeSummary: string): Promise<DmsVersion> {
    const { fileName, mimeType } = validateUpload(file.fileName, file.bytes)
    const id = randomUUID()
    const storageKey = `documents/${doc.id}/${id}`
    await this.storage.put(storageKey, file.bytes)
    return {
      id,
      number,
      status: 'Draft',
      fileName,
      mimeType,
      size: file.bytes.byteLength,
      sha256: sha256Hex(file.bytes),
      storageKey,
      changeSummary,
      uploadedBy: p.name,
      uploadedAt: this.iso(),
    }
  }

  private makeEffective(state: DmsState, p: Principal, doc: DmsDocument, version: DmsVersion, comment: string) {
    const previous = doc.versions.find((v) => v.status === 'Effective')
    if (previous) previous.status = 'Superseded'
    version.status = 'Effective'
    version.decidedBy = p.name
    version.decidedAt = this.iso()
    version.decisionComment = comment || undefined
    doc.effectiveVersionId = version.id
    doc.status = 'Effective'
    doc.reviewDueDate = null
    doc.nextPeriodicReview = new Date(this.now().getTime() + PERIODIC_REVIEW_DAYS * DAY).toISOString()
    for (const copy of doc.copies) {
      if (copy.status === 'Issued' && copy.versionId !== version.id) {
        copy.status = 'Recalled'
        copy.recalledBy = p.name
        copy.recalledAt = this.iso()
        copy.recallReason = `Superseded by version ${version.number}`
        this.audit(state, p, 'Controlled copy recalled', { documentId: doc.id, versionId: copy.versionId, detail: `Copy ${copy.copyNumber} (${copy.recipient}) recalled: superseded by v${version.number}.` })
        this.notify(state, { recipientType: 'user', recipient: doc.ownerId, documentId: doc.id, kind: 'copy-recalled', message: `Controlled copy ${copy.copyNumber} of ${doc.id} held by ${copy.recipient} must be retrieved.` })
      }
    }
  }

  // ── Folders ────────────────────────────────────────────────────────────────

  async listFolders(p: Principal) {
    return this.query((state) => {
      const visible = new Set<string>()
      for (const f of state.folders) if (can(state, p, 'view', folderScopes(state, f.id))) visible.add(f.id)
      for (const d of state.documents) {
        if (this.visibleVersions(state, p, d)) for (const f of folderAncestors(state, d.folderId)) visible.add(f.id)
      }
      return state.folders
        .filter((f) => visible.has(f.id))
        .map((f) => {
          const actions = effectiveActions(state, p, folderScopes(state, f.id))
          return {
            ...f,
            path: this.folderPath(state, f.id),
            documentCount: state.documents.filter((d) => d.folderId === f.id && d.status !== 'Archived' && this.visibleVersions(state, p, d)).length,
            allowed: DMS_ACTIONS.filter((a) => actions.has(a)),
          }
        })
    })
  }

  async createFolder(p: Principal, input: { name: string; parentId: string | null; site?: string; department?: string; requiresApproval: boolean; reviewDays: number }) {
    return this.mutate((state) => {
      const parent = input.parentId ? this.findFolder(state, input.parentId) : null
      const scopes = parent ? folderScopes(state, parent.id) : [{ type: 'organization' as const, id: ORG_SCOPE_ID }]
      this.require(state, p, 'manage', scopes, { action: 'create folder' })
      const site = parent?.site ?? input.site
      const department = parent?.department ?? input.department
      if (!site || !department) throw badRequest('Top-level folders need a site and department.')
      const siblings = state.folders.filter((f) => f.parentId === (parent?.id ?? null))
      if (siblings.some((f) => f.name.toLowerCase() === input.name.toLowerCase())) throw conflict(`A folder named "${input.name}" already exists here.`)
      const folder: Folder = {
        id: `fld-${randomUUID().slice(0, 8)}`,
        name: input.name,
        parentId: parent?.id ?? null,
        site,
        department,
        requiresApproval: input.requiresApproval,
        reviewDays: input.reviewDays,
        createdAt: this.iso(),
        createdBy: p.name,
      }
      state.folders.push(folder)
      this.audit(state, p, 'Folder created', { detail: `${[...(parent ? this.folderPath(state, parent.id) : []), folder.name].join(' / ')} (${site}, ${department}).` })
      return folder
    })
  }

  // ── Documents ──────────────────────────────────────────────────────────────

  async listDocuments(p: Principal, q: ListQuery = {}): Promise<Page<DocumentSummary>> {
    return this.query((state) => this.filterDocuments(state, p, q))
  }

  private filterDocuments(state: DmsState, p: Principal, q: ListQuery, paginate = true): Page<DocumentSummary> {
    const subtree = q.folderId ? this.subtree(state, q.folderId) : null
    const text = q.q?.trim().toLowerCase()
    const rows: DocumentSummary[] = []
    for (const doc of state.documents) {
      if (subtree && !subtree.has(doc.folderId)) continue
      if (q.status ? doc.status !== q.status : !q.includeArchived && doc.status === 'Archived') continue
      if (q.type && doc.type !== q.type) continue
      if (q.site && doc.site !== q.site) continue
      if (q.department && doc.department !== q.department) continue
      if (q.tag && !doc.tags.some((t) => t.toLowerCase() === q.tag!.toLowerCase())) continue
      const visible = this.visibleVersions(state, p, doc)
      if (!visible) continue
      if (text && ![doc.id, doc.title, doc.description, doc.owner, ...doc.tags].some((v) => v.toLowerCase().includes(text))) continue
      const effective = doc.versions.find((v) => v.id === doc.effectiveVersionId)
      rows.push({
        id: doc.id,
        title: doc.title,
        type: doc.type,
        status: doc.status,
        folderId: doc.folderId,
        folderPath: this.folderPath(state, doc.folderId),
        site: doc.site,
        department: doc.department,
        tags: doc.tags,
        owner: doc.owner,
        latestVersion: visible.versions.at(-1)!.number,
        effectiveVersion: effective?.number ?? null,
        reviewDueDate: doc.reviewDueDate,
        updatedAt: doc.updatedAt,
      })
    }
    const sort = q.sort ?? 'updated'
    rows.sort((a, b) => {
      if (sort === 'id') return a.id.localeCompare(b.id)
      if (sort === 'title') return a.title.localeCompare(b.title)
      if (sort === 'reviewDue') return (a.reviewDueDate ?? '9999').localeCompare(b.reviewDueDate ?? '9999')
      return b.updatedAt.localeCompare(a.updatedAt)
    })
    const pageSize = paginate ? Math.min(Math.max(q.pageSize ?? 10, 1), 100) : Math.max(rows.length, 1)
    const totalPages = Math.max(1, Math.ceil(rows.length / pageSize))
    const page = Math.min(Math.max(q.page ?? 1, 1), totalPages)
    return { items: rows.slice((page - 1) * pageSize, page * pageSize), page, pageSize, total: rows.length, totalPages }
  }

  private subtree(state: DmsState, folderId: string) {
    this.findFolder(state, folderId)
    const ids = new Set([folderId])
    let grew = true
    while (grew) {
      grew = false
      for (const f of state.folders) if (f.parentId && ids.has(f.parentId) && !ids.has(f.id)) (ids.add(f.id), (grew = true))
    }
    return ids
  }

  async getDocument(p: Principal, id: string): Promise<DocumentView> {
    return this.query((state) => this.toView(state, p, this.findDoc(state, id)))
  }

  async createDocument(p: Principal, input: CreateDocumentInput, file: UploadInput): Promise<DocumentView> {
    return this.mutate(async (state) => {
      const folder = this.findFolder(state, input.folderId)
      this.require(state, p, 'upload', folderScopes(state, folder.id), { action: 'create document' })
      const id = this.nextDocumentId(state, input.type)
      const version = await this.storeVersion({ id }, 1, file, p, input.changeSummary || 'Initial version')
      const doc: DmsDocument = {
        id,
        title: input.title,
        type: input.type,
        description: input.description,
        folderId: folder.id,
        site: folder.site,
        department: folder.department,
        tags: normalizeTags(input.tags),
        owner: p.name,
        ownerId: p.id,
        status: 'Draft',
        effectiveVersionId: null,
        reviewDueDate: null,
        nextPeriodicReview: null,
        versions: [version],
        copies: [],
        createdAt: this.iso(),
        updatedAt: this.iso(),
      }
      state.documents.push(doc)
      this.audit(state, p, 'Document created', { documentId: id, versionId: version.id, detail: `${input.type} "${input.title}" created in ${this.folderPath(state, folder.id).join(' / ')}.` })
      this.audit(state, p, 'Version uploaded', { documentId: id, versionId: version.id, detail: `v1 ${version.fileName} (${version.size} bytes, SHA-256 ${version.sha256}).` })
      return this.toView(state, p, doc)
    })
  }

  async updateMetadata(p: Principal, id: string, patch: MetadataPatch): Promise<DocumentView> {
    return this.mutate((state) => {
      const doc = this.findDoc(state, id)
      this.require(state, p, 'edit', documentScopes(state, doc), { action: 'edit metadata', documentId: id })
      if (doc.status === 'Archived') throw conflict('Archived documents are read-only. Restore the document to edit it.')
      const changes: string[] = []
      if (patch.title !== undefined && patch.title !== doc.title) (changes.push(`title "${doc.title}" → "${patch.title}"`), (doc.title = patch.title))
      if (patch.description !== undefined && patch.description !== doc.description) (changes.push('description updated'), (doc.description = patch.description))
      if (patch.tags !== undefined) {
        const tags = normalizeTags(patch.tags)
        if (tags.join('|') !== doc.tags.join('|')) (changes.push(`tags [${doc.tags.join(', ')}] → [${tags.join(', ')}]`), (doc.tags = tags))
      }
      if (patch.folderId !== undefined && patch.folderId !== doc.folderId) {
        const target = this.findFolder(state, patch.folderId)
        this.require(state, p, 'upload', folderScopes(state, target.id), { action: 'move document', documentId: id })
        changes.push(`moved to ${this.folderPath(state, target.id).join(' / ')}`)
        doc.folderId = target.id
        doc.site = target.site
        doc.department = target.department
      }
      if (changes.length === 0) return this.toView(state, p, doc)
      doc.updatedAt = this.iso()
      this.audit(state, p, 'Metadata updated', { documentId: id, detail: changes.join('; ') })
      return this.toView(state, p, doc)
    })
  }

  async uploadVersion(p: Principal, id: string, file: UploadInput, changeSummary: string): Promise<DocumentView> {
    return this.mutate(async (state) => {
      const doc = this.findDoc(state, id)
      this.require(state, p, 'upload', documentScopes(state, doc), { action: 'upload version', documentId: id })
      if (doc.status === 'Archived') throw conflict('Archived documents cannot receive new versions.')
      if (doc.status === 'In review') throw conflict('A version is under review. Withdraw it or wait for a decision before uploading a new one.')
      if (!changeSummary.trim()) throw badRequest('Describe what changed in this version.')
      const previousDraft = doc.versions.find((v) => v.status === 'Draft')
      const version = await this.storeVersion(doc, this.latest(doc).number + 1, file, p, changeSummary)
      if (previousDraft) previousDraft.status = 'Superseded'
      doc.versions.push(version)
      doc.status = doc.effectiveVersionId ? 'Effective' : 'Draft'
      doc.updatedAt = this.iso()
      this.audit(state, p, 'Version uploaded', {
        documentId: id,
        versionId: version.id,
        detail: `v${version.number} ${version.fileName} (${version.size} bytes, SHA-256 ${version.sha256}).${previousDraft ? ` Replaces unreleased draft v${previousDraft.number}, which is retained.` : ''}`,
      })
      if (doc.ownerId !== p.id) this.notify(state, { recipientType: 'user', recipient: doc.ownerId, documentId: id, kind: 'new-version', message: `${p.name} uploaded v${version.number} of ${id}.` })
      return this.toView(state, p, doc)
    })
  }

  async transition(p: Principal, id: string, action: WorkflowAction, comment = ''): Promise<DocumentView> {
    return this.mutate((state) => {
      const doc = this.findDoc(state, id)
      const scopes = documentScopes(state, doc)
      const folder = this.findFolder(state, doc.folderId)
      const latest = this.latest(doc)
      const label = `v${latest.number}`
      switch (action) {
        case 'submit': {
          this.require(state, p, 'edit', scopes, { action: 'submit for review', documentId: id })
          if (!folder.requiresApproval) throw conflict('This folder does not require approval. Publish the version directly.')
          if (latest.status !== 'Draft') throw conflict('Only a draft version can be submitted for review.')
          latest.status = 'In review'
          doc.status = 'In review'
          doc.reviewDueDate = new Date(this.now().getTime() + folder.reviewDays * DAY).toISOString()
          this.audit(state, p, 'Submitted for review', { documentId: id, versionId: latest.id, detail: `${label} submitted. Review due ${doc.reviewDueDate.slice(0, 10)}.${comment ? ` Note: ${comment}` : ''}` })
          this.notify(state, { recipientType: 'role', recipient: 'QA approver', documentId: id, kind: 'review-requested', message: `${id} ${label} is awaiting your approval by ${doc.reviewDueDate.slice(0, 10)}.` })
          break
        }
        case 'withdraw': {
          this.require(state, p, 'edit', scopes, { action: 'withdraw review', documentId: id })
          if (latest.status !== 'In review') throw conflict('There is no version under review to withdraw.')
          latest.status = 'Draft'
          doc.status = doc.effectiveVersionId ? 'Effective' : 'Draft'
          doc.reviewDueDate = null
          this.audit(state, p, 'Review withdrawn', { documentId: id, versionId: latest.id, detail: `${label} returned to draft.${comment ? ` Reason: ${comment}` : ''}` })
          break
        }
        case 'approve':
        case 'reject': {
          this.require(state, p, 'approve', scopes, { action: action === 'approve' ? 'approve' : 'reject', documentId: id })
          if (latest.status !== 'In review') throw conflict('There is no version awaiting a decision.')
          if (latest.uploadedBy === p.name) throw forbidden('Segregation of duties: you cannot approve or reject a version you uploaded.')
          if (action === 'reject') {
            if (!comment.trim()) throw badRequest('A reason is required to reject a version.')
            latest.status = 'Rejected'
            latest.decidedBy = p.name
            latest.decidedAt = this.iso()
            latest.decisionComment = comment
            doc.status = doc.effectiveVersionId ? 'Effective' : 'Draft'
            doc.reviewDueDate = null
            this.audit(state, p, 'Version rejected', { documentId: id, versionId: latest.id, detail: `${label} rejected: ${comment}` })
            this.notify(state, { recipientType: 'user', recipient: doc.ownerId, documentId: id, kind: 'rejected', message: `${id} ${label} was rejected by ${p.name}: ${comment}` })
          } else {
            this.makeEffective(state, p, doc, latest, comment)
            this.audit(state, p, 'Version approved', { documentId: id, versionId: latest.id, detail: `${label} approved and effective.${comment ? ` Comment: ${comment}` : ''}` })
            this.notify(state, { recipientType: 'user', recipient: doc.ownerId, documentId: id, kind: 'approved', message: `${id} ${label} was approved by ${p.name} and is now effective.` })
          }
          break
        }
        case 'publish': {
          this.require(state, p, 'edit', scopes, { action: 'publish', documentId: id })
          if (folder.requiresApproval) throw conflict('This folder requires review and approval before release.')
          if (latest.status !== 'Draft') throw conflict('Only a draft version can be published.')
          this.makeEffective(state, p, doc, latest, comment)
          this.audit(state, p, 'Version published', { documentId: id, versionId: latest.id, detail: `${label} released without approval (not required by folder configuration).` })
          break
        }
      }
      doc.updatedAt = this.iso()
      return this.toView(state, p, doc)
    })
  }

  async archive(p: Principal, id: string, reason: string): Promise<DocumentView> {
    return this.mutate((state) => {
      const doc = this.findDoc(state, id)
      this.require(state, p, 'archive', documentScopes(state, doc), { action: 'archive', documentId: id })
      if (doc.status === 'Archived') throw conflict('The document is already archived.')
      if (!reason.trim()) throw badRequest('A reason is required to archive a document.')
      doc.statusBeforeArchive = doc.status
      doc.status = 'Archived'
      doc.archivedAt = this.iso()
      doc.archivedBy = p.name
      doc.archiveReason = reason
      doc.reviewDueDate = null
      const review = doc.versions.find((v) => v.status === 'In review')
      if (review) review.status = 'Draft'
      for (const copy of doc.copies.filter((c) => c.status === 'Issued')) {
        Object.assign(copy, { status: 'Recalled', recalledBy: p.name, recalledAt: this.iso(), recallReason: 'Document archived' })
      }
      doc.updatedAt = this.iso()
      this.audit(state, p, 'Document archived', { documentId: id, detail: reason })
      this.notify(state, { recipientType: 'user', recipient: doc.ownerId, documentId: id, kind: 'archived', message: `${id} was archived by ${p.name}: ${reason}` })
      return this.toView(state, p, doc)
    })
  }

  async restore(p: Principal, id: string): Promise<DocumentView> {
    return this.mutate((state) => {
      const doc = this.findDoc(state, id)
      this.require(state, p, 'archive', documentScopes(state, doc), { action: 'restore', documentId: id })
      if (doc.status !== 'Archived') throw conflict('Only archived documents can be restored.')
      doc.status = doc.effectiveVersionId ? 'Effective' : 'Draft'
      doc.statusBeforeArchive = undefined
      doc.archivedAt = doc.archivedBy = doc.archiveReason = undefined
      doc.updatedAt = this.iso()
      this.audit(state, p, 'Document restored', { documentId: id, detail: `Restored as ${doc.status}.` })
      return this.toView(state, p, doc)
    })
  }

  // ── Controlled copies ──────────────────────────────────────────────────────

  async issueCopy(p: Principal, id: string, input: { recipient: string; location: string }) {
    return this.mutate((state) => {
      const doc = this.findDoc(state, id)
      this.require(state, p, 'manage', documentScopes(state, doc), { action: 'issue controlled copy', documentId: id })
      const effective = doc.versions.find((v) => v.id === doc.effectiveVersionId)
      if (doc.status === 'Archived' || !effective) throw conflict('Controlled copies can only be issued from an effective version.')
      const copyNumber = Math.max(0, ...doc.copies.map((c) => c.copyNumber)) + 1
      doc.copies.push({
        id: randomUUID(),
        copyNumber,
        versionId: effective.id,
        versionNumber: effective.number,
        recipient: input.recipient,
        location: input.location,
        status: 'Issued',
        issuedBy: p.name,
        issuedAt: this.iso(),
      })
      doc.updatedAt = this.iso()
      this.audit(state, p, 'Controlled copy issued', { documentId: id, versionId: effective.id, detail: `Copy ${copyNumber} of v${effective.number} issued to ${input.recipient} (${input.location}).` })
      return this.toView(state, p, doc)
    })
  }

  async recallCopy(p: Principal, id: string, copyId: string, reason: string) {
    return this.mutate((state) => {
      const doc = this.findDoc(state, id)
      this.require(state, p, 'manage', documentScopes(state, doc), { action: 'recall controlled copy', documentId: id })
      const copy = doc.copies.find((c) => c.id === copyId)
      if (!copy) throw notFound('Controlled copy not found.')
      if (copy.status === 'Recalled') throw conflict('This copy has already been recalled.')
      if (!reason.trim()) throw badRequest('A recall reason is required.')
      Object.assign(copy, { status: 'Recalled', recalledBy: p.name, recalledAt: this.iso(), recallReason: reason })
      doc.updatedAt = this.iso()
      this.audit(state, p, 'Controlled copy recalled', { documentId: id, versionId: copy.versionId, detail: `Copy ${copy.copyNumber} (${copy.recipient}) recalled: ${reason}` })
      return this.toView(state, p, doc)
    })
  }

  // ── Files ──────────────────────────────────────────────────────────────────

  async createDownloadLink(p: Principal, id: string, versionId: string, disposition: 'inline' | 'attachment') {
    return this.mutate((state) => {
      const doc = this.findDoc(state, id)
      const action = disposition === 'inline' ? 'view' : 'download'
      const { versions } = this.requireVisible(state, p, doc, action)
      this.require(state, p, action, documentScopes(state, doc), { action, documentId: id, versionId })
      const version = versions.find((v) => v.id === versionId)
      if (!version) throw notFound(`Version ${versionId} was not found on ${id}.`)
      const token = this.signer.sign({ documentId: id, versionId, principalId: p.id, disposition }, this.now().getTime())
      this.audit(state, p, disposition === 'inline' ? 'Preview link issued' : 'Download link issued', { documentId: id, versionId, detail: `v${version.number} ${version.fileName}` })
      return { token, expiresInSeconds: 300 }
    })
  }

  /** Resolves a signed link. Permission is re-checked at use time and bytes are hash-verified before release. */
  async resolveDownload(p: Principal, token: string): Promise<DownloadPayload> {
    const claims = this.signer.verify(token, this.now().getTime())
    if (!claims) throw new DmsError('forbidden', 'This download link is invalid or has expired.')
    if (claims.principalId !== p.id) throw new DmsError('forbidden', 'This download link was issued to a different user.')
    const state = await this.repo.read()
    const doc = this.findDoc(state, claims.documentId)
    const action = claims.disposition === 'inline' ? 'view' : 'download'
    const visible = this.visibleVersions(state, p, doc)
    const version = visible?.versions.find((v) => v.id === claims.versionId)
    if (!visible || !version || !visible.actions.has(action)) {
      await this.recordDenied({ principal: p, action, documentId: doc.id, versionId: claims.versionId })
      throw forbidden('Your access to this file has changed since the link was issued.')
    }
    const bytes = await this.storage.get(version.storageKey)
    const actual = sha256Hex(bytes)
    if (actual !== version.sha256) {
      await this.repo.transact((s) =>
        this.audit(s, p, 'Integrity check failed', { documentId: doc.id, versionId: version.id, outcome: 'failure', detail: `Blocked ${action}: expected ${version.sha256}, got ${actual}.` }),
      )
      throw new DmsError('integrity_failure', 'The stored file failed its integrity check and was not released.')
    }
    await this.repo.transact((s) =>
      this.audit(s, p, claims.disposition === 'inline' ? 'File previewed' : 'File downloaded', { documentId: doc.id, versionId: version.id, detail: `v${version.number} ${version.fileName}, SHA-256 verified.` }),
    )
    return { bytes, fileName: version.fileName, mimeType: version.mimeType, disposition: claims.disposition, sha256: version.sha256 }
  }

  async verifyIntegrity(p: Principal, id: string): Promise<IntegrityResult[]> {
    const state = await this.repo.read()
    const doc = this.findDoc(state, id)
    const { versions } = await this.query((s) => this.requireVisible(s, p, this.findDoc(s, id), 'verify integrity'))
    const results: IntegrityResult[] = []
    for (const v of versions) {
      let actual: string | null = null
      try {
        actual = sha256Hex(await this.storage.get(v.storageKey))
      } catch {
        actual = null
      }
      results.push({ versionId: v.id, number: v.number, expected: v.sha256, actual, ok: actual === v.sha256 })
    }
    const failed = results.filter((r) => !r.ok)
    await this.repo.transact((s) =>
      this.audit(s, p, 'Integrity verified', {
        documentId: doc.id,
        outcome: failed.length ? 'failure' : 'success',
        detail: failed.length ? `${failed.length} of ${results.length} versions failed: ${failed.map((f) => `v${f.number}`).join(', ')}.` : `All ${results.length} versions match their recorded SHA-256.`,
      }),
    )
    return results
  }

  async compareVersions(p: Principal, id: string, aId: string, bId: string): Promise<ComparisonResult> {
    const state = await this.repo.read()
    const doc = this.findDoc(state, id)
    const { versions, actions } = await this.query((s) => this.requireVisible(s, p, this.findDoc(s, id), 'compare versions'))
    const a = versions.find((v) => v.id === aId)
    const b = versions.find((v) => v.id === bId)
    if (!a || !b) throw notFound('One of the selected versions was not found.')
    const fields: [string, (v: DmsVersion) => string][] = [
      ['Status', (v) => v.status],
      ['File name', (v) => v.fileName],
      ['Type', (v) => v.mimeType],
      ['Size', (v) => `${v.size} bytes`],
      ['SHA-256', (v) => v.sha256],
      ['Uploaded by', (v) => v.uploadedBy],
      ['Uploaded', (v) => v.uploadedAt.slice(0, 10)],
      ['Change summary', (v) => v.changeSummary],
    ]
    const metadata = fields.map(([field, get]) => ({ field, a: get(a), b: get(b) }))
    let text: DiffLine[] | null = null
    let reason: string | null = null
    if (!actions.has('view')) reason = 'You need view permission to compare content.'
    else if (!isTextMime(a.mimeType) || !isTextMime(b.mimeType)) reason = 'Content comparison is available for text formats (.txt, .md, .csv). Compare binary formats by hash and metadata.'
    else {
      const decode = (bytes: Uint8Array) => new TextDecoder().decode(bytes)
      text = diffLines(decode(await this.storage.get(a.storageKey)), decode(await this.storage.get(b.storageKey)))
      if (!text) reason = 'The files are too large to compare line by line.'
    }
    await this.repo.transact((s) => this.audit(s, p, 'Versions compared', { documentId: doc.id, detail: `v${a.number} vs v${b.number}` }))
    return { a, b, metadata, sameContent: a.sha256 === b.sha256, text, textUnavailableReason: reason }
  }

  // ── Permissions ────────────────────────────────────────────────────────────

  private scopeChain(state: DmsState, type: ScopeType, id: string): ScopeRef[] {
    switch (type) {
      case 'organization':
        if (id !== ORG_SCOPE_ID) throw notFound('Unknown organization.')
        return [{ type, id }]
      case 'site':
        if (!state.folders.some((f) => f.site === id)) throw notFound(`Unknown site ${id}.`)
        return [{ type: 'organization', id: ORG_SCOPE_ID }, { type, id }]
      case 'department': {
        const [site] = id.split('/')
        if (!state.folders.some((f) => departmentScopeId(f.site, f.department) === id)) throw notFound(`Unknown department ${id}.`)
        return [{ type: 'organization', id: ORG_SCOPE_ID }, { type: 'site', id: site }, { type, id }]
      }
      case 'folder':
        this.findFolder(state, id)
        return folderScopes(state, id)
      case 'document':
        return documentScopes(state, this.findDoc(state, id))
    }
  }

  async getPermissions(p: Principal, type: ScopeType, id: string) {
    return this.query((state) => {
      const chain = this.scopeChain(state, type, id)
      this.require(state, p, 'manage', chain, { action: 'view permissions', documentId: type === 'document' ? id : undefined })
      const at = (s: ScopeRef) => state.grants.filter((g) => g.scopeType === s.type && g.scopeId === s.id)
      return { scope: { type, id }, chain, direct: at(chain.at(-1)!), inherited: chain.slice(0, -1).flatMap(at) }
    })
  }

  async addGrant(p: Principal, type: ScopeType, id: string, input: { subjectType: 'role' | 'user'; subject: string; actions: DmsAction[] }) {
    return this.mutate((state) => {
      const chain = this.scopeChain(state, type, id)
      this.require(state, p, 'manage', chain, { action: 'grant permission', documentId: type === 'document' ? id : undefined })
      if (input.actions.includes('export') && type !== 'organization') throw badRequest('Export can only be granted at organization level.')
      const existing = state.grants.find((g) => g.scopeType === type && g.scopeId === id && g.subjectType === input.subjectType && g.subject === input.subject)
      let grant: PermissionGrant
      if (existing) {
        existing.actions = [...new Set([...existing.actions, ...input.actions])]
        grant = existing
      } else {
        grant = { id: randomUUID(), scopeType: type, scopeId: id, ...input, createdBy: p.name, createdAt: this.iso() }
        state.grants.push(grant)
      }
      this.audit(state, p, 'Permission granted', { documentId: type === 'document' ? id : undefined, detail: `${input.subjectType} ${input.subject}: ${input.actions.join(', ')} on ${type} ${id}.` })
      return grant
    })
  }

  async revokeGrant(p: Principal, grantId: string) {
    return this.mutate((state) => {
      const grant = state.grants.find((g) => g.id === grantId)
      if (!grant) throw notFound('Permission grant not found.')
      const chain = this.scopeChain(state, grant.scopeType, grant.scopeId)
      this.require(state, p, 'manage', chain, { action: 'revoke permission', documentId: grant.scopeType === 'document' ? grant.scopeId : undefined })
      const orgManagers = state.grants.filter((g) => g.scopeType === 'organization' && g.actions.includes('manage'))
      if (grant.scopeType === 'organization' && grant.actions.includes('manage') && orgManagers.length === 1) {
        throw conflict('This is the last organization-level manage grant. Removing it would lock everyone out of administration.')
      }
      state.grants = state.grants.filter((g) => g.id !== grantId)
      this.audit(state, p, 'Permission revoked', { documentId: grant.scopeType === 'document' ? grant.scopeId : undefined, detail: `${grant.subjectType} ${grant.subject}: ${grant.actions.join(', ')} on ${grant.scopeType} ${grant.scopeId}.` })
      return { ok: true }
    })
  }

  async listScopes(p: Principal) {
    return this.query((state) => {
      const sites = [...new Set(state.folders.map((f) => f.site))]
      const departments = [...new Set(state.folders.map((f) => departmentScopeId(f.site, f.department)))]
      const manageable = (type: ScopeType, id: string) => can(state, p, 'manage', this.scopeChain(state, type, id))
      return {
        organization: manageable('organization', ORG_SCOPE_ID),
        sites: sites.filter((s) => manageable('site', s)),
        departments: departments.filter((d) => manageable('department', d)),
      }
    })
  }

  // ── Audit, export, notifications ───────────────────────────────────────────

  async documentAudit(p: Principal, id: string) {
    return this.query((state) => {
      this.requireVisible(state, p, this.findDoc(state, id), 'view audit history')
      return state.audit.filter((e) => e.documentId === id).sort((a, b) => b.at.localeCompare(a.at))
    })
  }

  async globalAudit(p: Principal, page = 1, pageSize = 25, documentId?: string): Promise<Page<AuditEvent>> {
    return this.query((state) => {
      this.require(state, p, 'manage', [{ type: 'organization', id: ORG_SCOPE_ID }], { action: 'view audit log' })
      const rows = state.audit.filter((e) => !documentId || e.documentId === documentId).sort((a, b) => b.at.localeCompare(a.at))
      const size = Math.min(Math.max(pageSize, 1), 100)
      const totalPages = Math.max(1, Math.ceil(rows.length / size))
      const current = Math.min(Math.max(page, 1), totalPages)
      return { items: rows.slice((current - 1) * size, current * size), page: current, pageSize: size, total: rows.length, totalPages }
    })
  }

  async exportCsv(p: Principal, q: ListQuery) {
    return this.mutate((state) => {
      this.require(state, p, 'export', [{ type: 'organization', id: ORG_SCOPE_ID }], { action: 'export' })
      const rows = this.filterDocuments(state, p, q, false).items
      const header = ['ID', 'Title', 'Type', 'Status', 'Folder', 'Site', 'Department', 'Owner', 'Effective version', 'Latest version', 'Tags', 'Review due', 'Updated']
      const lines = [header, ...rows.map((r) => [r.id, r.title, r.type, r.status, r.folderPath.join(' / '), r.site, r.department, r.owner, r.effectiveVersion ?? '', r.latestVersion, r.tags.join('; '), r.reviewDueDate?.slice(0, 10) ?? '', r.updatedAt])]
      const csv = lines.map((cells) => cells.map(csvCell).join(',')).join('\r\n')
      this.audit(state, p, 'Register exported', { detail: `${rows.length} documents exported as CSV. Filters: ${JSON.stringify(q)}` })
      return { csv, count: rows.length }
    })
  }

  async notifications(p: Principal): Promise<{ events: DmsNotification[]; due: DueNotice[] }> {
    return this.query((state) => {
      const nowMs = this.now().getTime()
      const events = state.notifications
        .filter((n) => (n.recipientType === 'role' ? n.recipient === p.role : n.recipient === p.id))
        .filter((n) => {
          const doc = state.documents.find((d) => d.id === n.documentId)
          return doc && this.visibleVersions(state, p, doc)
        })
        .sort((a, b) => b.at.localeCompare(a.at))
        .slice(0, 30)
      const due: DueNotice[] = []
      for (const doc of state.documents) {
        if (doc.status === 'Archived') continue
        const actions = effectiveActions(state, p, documentScopes(state, doc))
        if (doc.status === 'In review' && doc.reviewDueDate && actions.has('approve')) {
          const days = Math.ceil((new Date(doc.reviewDueDate).getTime() - nowMs) / DAY)
          if (days <= DUE_SOON_DAYS) {
            due.push({
              id: `review-${doc.id}`,
              documentId: doc.id,
              title: doc.title,
              kind: days < 0 ? 'review-overdue' : 'review-due',
              dueDate: doc.reviewDueDate,
              message: days < 0 ? `Approval overdue by ${-days} day${days === -1 ? '' : 's'}.` : `Approval due in ${days} day${days === 1 ? '' : 's'}.`,
            })
          }
        }
        if (doc.status === 'Effective' && doc.nextPeriodicReview && (doc.ownerId === p.id || actions.has('manage'))) {
          const days = Math.ceil((new Date(doc.nextPeriodicReview).getTime() - nowMs) / DAY)
          if (days <= PERIODIC_DUE_SOON_DAYS) {
            due.push({
              id: `periodic-${doc.id}`,
              documentId: doc.id,
              title: doc.title,
              kind: days < 0 ? 'periodic-overdue' : 'periodic-due',
              dueDate: doc.nextPeriodicReview,
              message: days < 0 ? `Periodic review overdue by ${-days} days.` : `Periodic review due in ${days} days.`,
            })
          }
        }
      }
      due.sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      return { events, due }
    })
  }
}

function normalizeTags(tags: string[]) {
  return [...new Set(tags.map((t) => t.trim().toLowerCase()).filter(Boolean))].slice(0, 20).sort()
}

function csvCell(value: string | number) {
  const s = String(value)
  const guarded = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s
  return /[",\r\n]/.test(guarded) ? `"${guarded.replace(/"/g, '""')}"` : guarded
}
