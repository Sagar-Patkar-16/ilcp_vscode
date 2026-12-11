export type Severity = 'Minor' | 'Major' | 'Critical'

export type DeviationStatus =
  | 'Draft'
  | 'Submitted'
  | 'Under investigation'
  | 'QA review'
  | 'Closed'
  | 'Cancelled'

export interface Attachment {
  id: string
  name: string
  sizeKb: number
  uploadedBy: string
  uploadedAt: string
}

export interface ApprovalRecord {
  id: string
  role: string
  approver: string
  decision: 'Approved' | 'Rejected'
  date: string
  comment: string
}

export interface AuditEntry {
  id: string
  timestamp: string
  user: string
  action: string
  detail?: string
  toStatus?: string
}

/** Who sent a record back (or rejected it), from which stage, to whom, and why. */
export interface ReturnInfo {
  kind: 'Returned' | 'Rejected'
  fromStage: string
  toStage: string
  by: string
  byRole: 'Super Admin' | 'QA Manager' | 'Analyst' | 'Auditor' | 'Viewer'
  /** Originating owner who must revise the record. */
  owner: string
  reason: string
  on: string
}

export interface Deviation {
  returned?: ReturnInfo
  id: string
  title: string
  description: string
  /** Not captured at creation; classified later per procedure. */
  severity?: Severity
  status: DeviationStatus
  area: string
  product?: string
  batch?: string
  owner: string
  reportedBy: string
  occurredOn: string
  reportedOn: string
  dueOn: string
  attachments: Attachment[]
  approvals: ApprovalRecord[]
  audit: AuditEntry[]
}

export type TaskPriority = 'High' | 'Medium' | 'Low'

export type CapaStatus =
  | 'Draft'
  | 'Plan approval'
  | 'Implementation'
  | 'Effectiveness check'
  | 'Closed'
  | 'Cancelled'

export type CapaType = 'Corrective' | 'Preventive' | 'Corrective and preventive'

export type CapaSourceType = 'Deviation' | 'Audit finding' | 'Complaint' | 'Trend review'

export interface CapaAction {
  id: string
  description: string
  owner: string
  dueOn: string
  completedOn?: string
  completedBy?: string
}

export interface Capa {
  returned?: ReturnInfo
  id: string
  title: string
  problemStatement: string
  rootCause: string
  type: CapaType
  priority: TaskPriority
  status: CapaStatus
  sourceType: CapaSourceType
  sourceRef: string
  owner: string
  createdBy: string
  createdOn: string
  dueOn: string
  effectivenessCriteria: string
  actions: CapaAction[]
  approvals: ApprovalRecord[]
  audit: AuditEntry[]
}

export interface WorkspaceTask {
  id: string
  title: string
  recordId: string
  href: string
  type: 'Approval' | 'Review' | 'Investigation' | 'Acknowledgement'
  priority: TaskPriority
  dueOn: string
  completed: boolean
}

export interface AppNotification {
  id: string
  title: string
  body: string
  createdAt: string
  href: string
  read: boolean
}

export type ChangeStatus =
  | 'Draft'
  | 'Impact assessment'
  | 'Approval'
  | 'Implementation'
  | 'Closure review'
  | 'Closed'
  | 'Rejected'
  | 'Cancelled'

export type ChangeCategory = 'Process' | 'Equipment' | 'Facility' | 'Computerized system' | 'Material or supplier' | 'Document'

export type ImpactFunction = 'Quality assurance' | 'Production' | 'QC laboratory' | 'Engineering' | 'Validation' | 'Regulatory affairs'

export type ImpactLevel = 'None' | 'Low' | 'Medium' | 'High'

export interface ImpactAssessment {
  function: ImpactFunction
  assessor: string
  level?: ImpactLevel
  rationale?: string
  assessedOn?: string
}

export type ChangeTask = CapaAction

export interface ChangeRequest {
  returned?: ReturnInfo
  id: string
  title: string
  description: string
  justification: string
  category: ChangeCategory
  classification: Severity
  status: ChangeStatus
  area: string
  owner: string
  requestedBy: string
  requestedOn: string
  targetDate: string
  regulatoryImpact: boolean
  impacts: ImpactAssessment[]
  tasks: ChangeTask[]
  approvals: ApprovalRecord[]
  audit: AuditEntry[]
}

export type RiskStatus = 'Draft' | 'Risk analysis' | 'QA review' | 'Effective' | 'Retired' | 'Cancelled'

export type RiskLevel = 'Low' | 'Medium' | 'High'

export interface FailureMode {
  id: string
  step: string
  failureMode: string
  effect: string
  cause: string
  currentControls: string
  severity: number
  occurrence: number
  detection: number
  mitigation?: string
  residualOccurrence?: number
  residualDetection?: number
}

export interface RiskAssessment {
  id: string
  title: string
  scope: string
  area: string
  method: 'FMEA'
  status: RiskStatus
  owner: string
  createdBy: string
  createdOn: string
  revision: number
  reviewIntervalMonths: number
  nextReviewOn?: string
  linkedRecords: string[]
  failureModes: FailureMode[]
  approvals: ApprovalRecord[]
  audit: AuditEntry[]
}

export type EventKind = 'Incident' | 'Complaint' | 'Non-conformance'

export type EventStatus = 'Reported' | 'Triage' | 'Investigation' | 'QA review' | 'Closed' | 'Escalated' | 'Cancelled'

export type Disposition = 'Use as is' | 'Rework' | 'Return to supplier' | 'Reject and destroy'

export interface QualityEvent {
  id: string
  kind: EventKind
  title: string
  description: string
  severity: Severity
  status: EventStatus
  area: string
  owner: string
  reportedBy: string
  reportedOn: string
  occurredOn: string
  dueOn: string
  product?: string
  batch?: string
  linkedRecords: string[]
  immediateAction?: string
  customer?: string
  channel?: string
  reportable?: boolean
  reportabilityRationale?: string
  responseSummary?: string
  responseSentOn?: string
  material?: string
  quantity?: string
  supplier?: string
  disposition?: Disposition
  dispositionRationale?: string
  approvals: ApprovalRecord[]
  audit: AuditEntry[]
}

export type DocumentType = 'SOP' | 'Work instruction' | 'Policy' | 'Form' | 'Specification' | 'Analytical method'

export type DocumentStatus = 'Draft' | 'In review' | 'Approval' | 'Approved' | 'Effective' | 'Obsolete' | 'Cancelled'

export type ReviewDecision = 'Accepted' | 'Accepted with comments' | 'Changes requested'

export interface DocumentReview {
  reviewer: string
  role: string
  decision?: ReviewDecision
  comment?: string
  date?: string
}

export interface DocumentRevision {
  revision: number
  changeSummary: string
  approvedBy: string
  effectiveOn: string
  supersededOn?: string
}

export interface ControlledDocument {
  id: string
  title: string
  type: DocumentType
  status: DocumentStatus
  revision: number
  effectiveRevision?: number
  area: string
  owner: string
  author: string
  purpose: string
  scope: string
  changeSummary: string
  createdOn: string
  effectiveOn?: string
  plannedEffectiveOn?: string
  reviewIntervalMonths: number
  nextReviewOn?: string
  trainingRequired: boolean
  tmsTrainingCompleted?: boolean
  tmsTrainingCompletedBy?: string
  tmsTrainingCompletedAt?: string
  linkedRecords: string[]
  reviews: DocumentReview[]
  history: DocumentRevision[]
  approvals: ApprovalRecord[]
  audit: AuditEntry[]
}
