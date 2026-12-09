export const DMS_ACTIONS = ['view', 'download', 'upload', 'edit', 'approve', 'archive', 'manage', 'export'] as const
export type DmsAction = (typeof DMS_ACTIONS)[number]

export const SCOPE_TYPES = ['organization', 'site', 'department', 'folder', 'document'] as const
export type ScopeType = (typeof SCOPE_TYPES)[number]

export const DMS_ROLES = ['Administrator', 'QA approver', 'Document author', 'Reader'] as const
export type DmsRole = (typeof DMS_ROLES)[number]

export const DOC_TYPES = ['SOP', 'Work instruction', 'Policy', 'Form', 'Specification', 'Analytical method'] as const
export type DmsDocType = (typeof DOC_TYPES)[number]

export type DmsDocStatus = 'Draft' | 'In review' | 'Effective' | 'Archived'
export type DmsVersionStatus = 'Draft' | 'In review' | 'Effective' | 'Superseded' | 'Rejected'

export interface Principal {
  id: string
  name: string
  role: DmsRole
  site: string
  department: string
}

export interface Folder {
  id: string
  name: string
  parentId: string | null
  site: string
  department: string
  requiresApproval: boolean
  reviewDays: number
  createdAt: string
  createdBy: string
}

export interface DmsVersion {
  id: string
  number: number
  status: DmsVersionStatus
  fileName: string
  mimeType: string
  size: number
  sha256: string
  storageKey: string
  changeSummary: string
  uploadedBy: string
  uploadedAt: string
  decidedBy?: string
  decidedAt?: string
  decisionComment?: string
}

export interface ControlledCopy {
  id: string
  copyNumber: number
  versionId: string
  versionNumber: number
  recipient: string
  location: string
  status: 'Issued' | 'Recalled'
  issuedBy: string
  issuedAt: string
  recalledBy?: string
  recalledAt?: string
  recallReason?: string
}

export interface DmsDocument {
  id: string
  title: string
  type: DmsDocType
  description: string
  folderId: string
  site: string
  department: string
  tags: string[]
  owner: string
  ownerId: string
  status: DmsDocStatus
  statusBeforeArchive?: Exclude<DmsDocStatus, 'Archived'>
  effectiveVersionId: string | null
  reviewDueDate: string | null
  nextPeriodicReview: string | null
  versions: DmsVersion[]
  copies: ControlledCopy[]
  createdAt: string
  updatedAt: string
  archivedAt?: string
  archivedBy?: string
  archiveReason?: string
}

export interface PermissionGrant {
  id: string
  scopeType: ScopeType
  scopeId: string
  subjectType: 'role' | 'user'
  subject: string
  actions: DmsAction[]
  createdBy: string
  createdAt: string
}

export interface AuditEvent {
  id: string
  at: string
  actorId: string
  actor: string
  actorRole: string
  action: string
  outcome: 'success' | 'denied' | 'failure'
  documentId?: string
  versionId?: string
  detail: string
}

export interface DmsNotification {
  id: string
  at: string
  recipientType: 'role' | 'user'
  recipient: string
  documentId: string
  kind: 'review-requested' | 'approved' | 'rejected' | 'archived' | 'new-version' | 'copy-recalled'
  message: string
}

export interface DmsState {
  schemaVersion: 1
  sequence: Record<string, number>
  folders: Folder[]
  documents: DmsDocument[]
  grants: PermissionGrant[]
  audit: AuditEvent[]
  notifications: DmsNotification[]
}

/** Read-model of a document returned to clients, with the caller's effective actions. */
export interface DocumentView extends DmsDocument {
  folderPath: string[]
  allowed: DmsAction[]
}

export interface DocumentSummary {
  id: string
  title: string
  type: DmsDocType
  status: DmsDocStatus
  folderId: string
  folderPath: string[]
  site: string
  department: string
  tags: string[]
  owner: string
  latestVersion: number
  effectiveVersion: number | null
  reviewDueDate: string | null
  updatedAt: string
}

export interface Page<T> {
  items: T[]
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export interface DueNotice {
  id: string
  documentId: string
  title: string
  kind: 'review-overdue' | 'review-due' | 'periodic-overdue' | 'periodic-due'
  dueDate: string
  message: string
}
