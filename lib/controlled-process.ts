'use client'

import { useSyncExternalStore } from 'react'
import type { EsignModule } from './esign-catalog'
import type { AssignmentEvent, Signer } from './qms-flow'
import type { RoleName } from './roles'

/**
 * The seven controlled workflow processes shared by DMS, Risk, Complaint and Incident management.
 * Front-end demo state only: nothing is persisted and it resets on reload.
 */

export type CpModule = 'DMS' | 'Risk' | 'Complaint' | 'Incident'
export type ProcessKey = 'new' | 'prep' | 'revReq' | 'revPrep' | 'print' | 'reprint' | 'status'
export const PROCESS_ORDER: ProcessKey[] = ['new', 'prep', 'revReq', 'revPrep', 'print', 'reprint', 'status']

export type StageKey = 'draft' | 'review' | 'approval' | 'training' | 'publishing' | 'issue' | 'execution' | 'done' | 'rejected'

export type CpStatus =
  | 'Draft'
  | 'In Preparation'
  | 'Modification Required'
  | 'Pending Review'
  | 'Pending Approval'
  | 'Pending Training'
  | 'Pending Publishing'
  | 'Pending Issue'
  | 'Pending Execution'
  | 'Completed'
  | 'Rejected'

export type ReviewerStatus = 'Pending' | 'Accepted' | 'Completed' | 'Modification Requested' | 'Rejected'

export interface Reviewer {
  id: string
  name: string
  status: ReviewerStatus
  comment?: string
  at?: string
  signatureId?: string
  history: AssignmentEvent[]
}

export interface StageDecision {
  outcome: string
  by: string
  at: string
  comment?: string
  signatureId?: string
}

export type AuditAction = 'Created' | 'Modified' | 'Submitted' | 'Reviewed' | 'Approved' | 'Rejected' | 'Assigned' | 'Transferred' | 'Completed' | 'Not applicable' | 'Comment' | 'Published' | 'Issued'

export interface CpAuditEntry {
  id: string
  recordId: string
  at: string
  user: string
  role: RoleName | 'System'
  actionType: AuditAction
  activity: string
  /** DMS requests record their document-control labels (e.g. "Pending Request Review"); other modules use CpStatus. */
  fromStatus?: string
  toStatus?: string
  comment?: string
  reason?: string
  signatureId?: string
  version?: string
  relatedId?: string
}

export interface PrintDetails {
  recordType: string
  revision: string
  copies: number
  purpose: string
  responsible: string
  distribution: string
  copyNumbers?: string
  issuedAt?: string
  destination?: string
  recipient?: string
  /** Re-print only: copies issued under the original print request. */
  originalCopies?: number
  approvedCopies?: number
  printedBy?: string
}

export interface StatusChangeDetails {
  from: string
  to: string
  effectiveDate: string
  executedAt?: string
  executedBy?: string
}

/** One saved iteration of the Word-compatible document file during preparation. Not an approved revision. */
export interface DocFileIteration {
  id: string
  iteration: number
  fileName: string
  source: 'Template' | 'Uploaded .docx' | 'In-app edit'
  body: string
  at: string
  by: string
  note?: string
  /** Set when this iteration was the one submitted for review. */
  submittedAt?: string
}

export interface Trainee {
  name: string
  status: 'Pending' | 'Completed'
  completedAt?: string
  evidence?: string
  signatureId?: string
}

export interface TrainingPlan {
  required: boolean
  justification?: string
  departments: string[]
  trainees: Trainee[]
  dueDate?: string
  material?: string
  assignedBy: string
  assignedAt: string
  signatureId?: string
}

export interface PublishDetails {
  docNumber: string
  revision: number
  effectiveDate: string
  fileName?: string
}

export interface CpSnapshot {
  fields: Record<string, string>
  prepFields: Record<string, string>
  at: string
  reason: string
}

export interface CpRequest {
  id: string
  module: CpModule
  process: ProcessKey
  /** The existing module record this request acts on (processes 3–7). */
  recordId?: string
  recordTitle?: string
  title: string
  fields: Record<string, string>
  prepFields: Record<string, string>
  attachments: string[]
  stage: StageKey
  modificationRequired: boolean
  initiator: string
  createdAt: string
  dueOn: string
  assignee: string
  assignmentStatus: 'Assigned' | 'Accepted' | 'Transferred'
  assignmentHistory: AssignmentEvent[]
  reviewers: Reviewer[]
  approver: string
  approval?: StageDecision
  trainingRequired: boolean
  training?: StageDecision
  publishing?: StageDecision
  /** Version this request produces (preparation) or acts on (revision / print). */
  version?: number
  parentId?: string
  childId?: string
  print?: PrintDetails
  statusChange?: StatusChangeDetails
  previousVersions: CpSnapshot[]
  history: CpAuditEntry[]
  /** DMS preparation: draft iterations of the document file. The last entry is the working copy. */
  files?: DocFileIteration[]
  trainingPlan?: TrainingPlan
  publishDetails?: PublishDetails
  /** Which step returned the work, so DMS can show "Review" vs "Approval Modification Required". */
  modificationFrom?: 'review' | 'approval'
}

export interface RecordVersion {
  version: number
  publishedAt: string
  publishedBy: string
  requestId: string
  summary: string
  effectiveDate?: string
  fileName?: string
  approvedBy?: string
}

export interface ControlledStatus {
  status: string
  previous: string
  effectiveDate: string
  requestId: string
  approvedBy: string
}

/* ------------------------------------------------------------------ */
/* Module configuration                                                */
/* ------------------------------------------------------------------ */

export type FieldKind = 'text' | 'textarea' | 'date' | 'datetime' | 'select' | 'number'

export interface FieldDef {
  key: string
  label: string
  kind: FieldKind
  options?: readonly string[]
  required?: boolean
  /** Filled from the existing record and shown read-only for revision requests. */
  prefill?: boolean
  wide?: boolean
}

export interface ModuleConfig {
  key: CpModule
  label: string
  noun: string
  href: string
  esign: EsignModule
  idPrefix: string
  processTitles: Record<ProcessKey, string>
  processShort: Record<ProcessKey, string>
  newFields: FieldDef[]
  prepFields: FieldDef[]
  revisionFields: FieldDef[]
  revPrepFields: FieldDef[]
  /** Extra request fields for status change / inactivation. */
  statusFields?: FieldDef[]
  /** Status change needs a separate signed execution step after approval. */
  statusExecution?: boolean
  printRecordTypes: string[]
  statuses: string[]
  publishVerb: string
}

const REVISION_TAIL: FieldDef[] = [
  { key: 'reason', label: 'Reason for revision', kind: 'textarea', required: true, wide: true },
  { key: 'proposed', label: 'Proposed modifications', kind: 'textarea', required: true, wide: true },
  { key: 'evidence', label: 'Supporting evidence', kind: 'textarea', wide: true },
]

export const DEPARTMENT_OPTIONS = ['Quality assurance', 'Quality control', 'Manufacturing', 'IT', 'Regulatory affairs', 'Warehouse', 'R&D'] as const
const DMS_DOC_TYPES = ['SOP', 'Policy', 'Analytical method', 'Work instruction', 'Form', 'Specification'] as const
export const SCORE_OPTIONS = ['1', '2', '3', '4', '5'] as const

export const CP_MODULES: Record<CpModule, ModuleConfig> = {
  DMS: {
    key: 'DMS',
    label: 'Document management',
    noun: 'document',
    href: '/documents',
    esign: 'Document management',
    idPrefix: 'DCR',
    processTitles: {
      new: 'New document preparation request and approval',
      prep: 'New document preparation, review, approval, training and publishing',
      revReq: 'Document preparation request (revision) and approval',
      revPrep: 'Document preparation (revision), review, approval, training and publishing',
      print: 'Print request',
      reprint: 'Re-print request',
      status: 'Document status change / inactivation',
    },
    processShort: { new: 'New document request', prep: 'New document preparation', revReq: 'Revision request', revPrep: 'Revision preparation', print: 'Print request', reprint: 'Re-print request', status: 'Status change' },
    // newFields: [
    //   { key: 'docTitle', label: 'Document title', kind: 'text', required: true, wide: true },
    //   { key: 'proposedNumber', label: 'Proposed document number', kind: 'text' },
    //   { key: 'docType', label: 'Document type', kind: 'select', options: DMS_DOC_TYPES, required: true },
    //   { key: 'department', label: 'Department', kind: 'select', options: DEPARTMENT_OPTIONS, required: true },
    //   { key: 'relatedProcess', label: 'Related process', kind: 'text' },
    //   { key: 'reason', label: 'Reason for creating document', kind: 'textarea', required: true, wide: true },
    //   { key: 'purpose', label: 'Document purpose', kind: 'textarea', required: true, wide: true },
    //   { key: 'scope', label: 'Scope', kind: 'textarea', required: true, wide: true },
    //   { key: 'relatedDocs', label: 'Related existing documents', kind: 'text', wide: true },
    //   { key: 'impactedDocs', label: 'Impacted documents', kind: 'text', wide: true },
    //   { key: 'impactedDepts', label: 'Impacted departments', kind: 'text', wide: true },
    //   { key: 'owner', label: 'Proposed document owner', kind: 'text', required: true },
    //   { key: 'preparer', label: 'Proposed document preparer', kind: 'text', required: true },
    //   { key: 'proposedReviewers', label: 'Proposed reviewer(s) for the document', kind: 'text' },
    //   { key: 'proposedApprovers', label: 'Proposed approver(s) for the document', kind: 'text' },
    //   { key: 'comments', label: 'Comments', kind: 'textarea', wide: true },
    // ],

    newFields: [
      { key: 'docTitle', label: 'Document title', kind: 'text', required: true, wide: true },
      { key: 'docType', label: 'Document type', kind: 'select', options: DMS_DOC_TYPES, required: true },
      { key: 'proposedNumber', label: 'Proposed document number (auto)', kind: 'text' },
      { key: 'department', label: 'Department', kind: 'select', options: DEPARTMENT_OPTIONS, required: true },
      { key: 'relatedProcess', label: 'Related process', kind: 'select', options: ['Document control', 'Deviation & CAPA', 'Laboratory operations', 'Manufacturing & packaging', 'Equipment & calibration', 'Reference standard management', 'Environmental monitoring'] },
      { key: 'reason', label: 'Reason for creating document', kind: 'textarea', required: true, wide: true },
      { key: 'purpose', label: 'Document purpose', kind: 'textarea', required: true, wide: true },
      { key: 'scope', label: 'Scope', kind: 'textarea', required: true, wide: true },
      { key: 'relatedDocs', label: 'Related existing documents', kind: 'text', wide: true },
      { key: 'impactedDocs', label: 'Impacted documents', kind: 'text', wide: true },
      { key: 'impactedDepts', label: 'Impacted departments', kind: 'select', options: ['All departments', ...DEPARTMENT_OPTIONS], wide: true },
      { key: 'owner', label: 'Proposed document owner', kind: 'select', options: ['Sarah Miller', 'A. Patel', 'J. Morris', 'Rachel Chen', 'D. Okafor', 'Priya Nair'], required: true },
      { key: 'preparer', label: 'Proposed document preparer', kind: 'select', options: ['Sarah Miller', 'A. Patel', 'J. Morris', 'Rachel Chen', 'D. Okafor', 'Priya Nair'], required: true },
      { key: 'proposedReviewers', label: 'Proposed reviewer(s) for the document', kind: 'select', options: ['Sarah Miller', 'A. Patel', 'J. Morris', 'Rachel Chen', 'D. Okafor', 'Priya Nair'] },
      { key: 'proposedApprovers', label: 'Proposed approver(s) for the document', kind: 'select', options: ['Sarah Miller', 'Priya Nair'] },
      { key: 'comments', label: 'Comments', kind: 'textarea', wide: true },
    ],
    
    prepFields: [
      { key: 'docNumber', label: 'Document number', kind: 'text', required: true },
      { key: 'docFormat', label: 'Document format', kind: 'select', options: ['Microsoft Word (.docx)'], required: true },
      { key: 'effectiveDate', label: 'Proposed effective date', kind: 'date' },
      { key: 'impactedDocs', label: 'Impacted documents', kind: 'text', wide: true },
      { key: 'impactedDepts', label: 'Impacted departments', kind: 'text', wide: true },
      { key: 'changeSummary', label: 'Summary of the document for the revision history', kind: 'textarea', required: true, wide: true },
      { key: 'comments', label: 'Comments', kind: 'textarea', wide: true },
    ],
    revisionFields: [
      { key: 'docTitle', label: 'Document title', kind: 'text', prefill: true, wide: true },
      { key: 'docType', label: 'Document type', kind: 'text', prefill: true },
      { key: 'department', label: 'Department', kind: 'text', prefill: true },
      { key: 'currentVersion', label: 'Current version / revision', kind: 'text', prefill: true },
      { key: 'currentStatus', label: 'Current status', kind: 'text', prefill: true },
      { key: 'owner', label: 'Document owner', kind: 'text', prefill: true },
      { key: 'currentSummary', label: 'Current change summary', kind: 'textarea', prefill: true, wide: true },
      { key: 'reason', label: 'Reason for revision', kind: 'textarea', required: true, wide: true },
      { key: 'proposed', label: 'Proposed changes', kind: 'textarea', required: true, wide: true },
      { key: 'revisionScope', label: 'Revision scope', kind: 'select', options: ['Minor (editorial / clarification)', 'Major (process / requirement change)'], required: true },
      { key: 'impactedDocs', label: 'Impacted documents', kind: 'text', wide: true },
      { key: 'impactedDepts', label: 'Impacted departments', kind: 'text', wide: true },
      { key: 'relatedSop', label: 'Related SOP', kind: 'text' },
      { key: 'relatedCc', label: 'Related change control', kind: 'text' },
      { key: 'comments', label: 'Comments', kind: 'textarea', wide: true },
    ],
    revPrepFields: [
      { key: 'changeSummary', label: 'Revision description (for the revision history)', kind: 'textarea', required: true, wide: true },
      { key: 'effectiveDate', label: 'Proposed effective date', kind: 'date' },
      { key: 'impactedDocs', label: 'Impacted documents', kind: 'text', wide: true },
      { key: 'impactedDepts', label: 'Impacted departments', kind: 'text', wide: true },
      { key: 'relatedSop', label: 'Related SOP', kind: 'text' },
      { key: 'relatedCc', label: 'Related change control', kind: 'text' },
      { key: 'comments', label: 'Comments', kind: 'textarea', wide: true },
    ],
    statusFields: [
      { key: 'docType', label: 'Document type', kind: 'text', prefill: true },
      { key: 'currentVersion', label: 'Current version / revision', kind: 'text', prefill: true },
      { key: 'justification', label: 'Justification', kind: 'textarea', required: true, wide: true },
      { key: 'replacementDoc', label: 'Replacement document', kind: 'text' },
      { key: 'relatedCc', label: 'Related change control', kind: 'text' },
      { key: 'comments', label: 'Comments', kind: 'textarea', wide: true },
    ],
    statusExecution: true,
    printRecordTypes: ['Controlled copy', 'Uncontrolled reference copy', 'Training copy'],
    statuses: ['Effective', 'Under review', 'Superseded', 'Obsolete', 'Inactive'],
    publishVerb: 'Publish',
  },
  Risk: {
    key: 'Risk',
    label: 'Risk management',
    noun: 'risk assessment',
    href: '/quality/risk-management',
    esign: 'Risk management',
    idPrefix: 'RCR',
    processTitles: {
      new: 'New risk assessment request and approval',
      prep: 'Risk assessment preparation, review, approval, training and publishing',
      revReq: 'Risk assessment revision request and approval',
      revPrep: 'Risk assessment revision, review, approval, training and publishing',
      print: 'Risk record print request',
      reprint: 'Risk record re-print request',
      status: 'Risk status change / inactivation',
    },
    processShort: { new: 'New risk request', prep: 'Risk assessment preparation', revReq: 'Revision request', revPrep: 'Assessment revision', print: 'Print request', reprint: 'Re-print request', status: 'Status change' },
    newFields: [
      { key: 'riskTitle', label: 'Risk title', kind: 'text', required: true, wide: true },
      { key: 'category', label: 'Risk category', kind: 'select', options: ['Product quality', 'Patient safety', 'Data integrity', 'Process', 'Equipment', 'Supplier', 'Compliance'], required: true },
      { key: 'source', label: 'Risk source', kind: 'select', options: ['Deviation', 'Change control', 'Audit finding', 'Complaint', 'Trend review', 'Proactive assessment'], required: true },
      { key: 'department', label: 'Department', kind: 'select', options: DEPARTMENT_OPTIONS, required: true },
      { key: 'identifiedBy', label: 'Identified by', kind: 'text', required: true },
      { key: 'dateIdentified', label: 'Date identified', kind: 'date', required: true },
      { key: 'relatedProcess', label: 'Related process / module', kind: 'text' },
      { key: 'description', label: 'Risk description', kind: 'textarea', required: true, wide: true },
      { key: 'evidence', label: 'Supporting evidence', kind: 'textarea', wide: true },
      { key: 'reason', label: 'Reason for risk assessment', kind: 'textarea', required: true, wide: true },
    ],
    prepFields: [
      { key: 'severity', label: 'Severity (S)', kind: 'select', options: SCORE_OPTIONS, required: true },
      { key: 'occurrence', label: 'Likelihood / occurrence (O)', kind: 'select', options: SCORE_OPTIONS, required: true },
      { key: 'detection', label: 'Detectability (D)', kind: 'select', options: SCORE_OPTIONS, required: true },
      { key: 'impact', label: 'Impact description', kind: 'textarea', required: true, wide: true },
      { key: 'controls', label: 'Existing controls', kind: 'textarea', required: true, wide: true },
      { key: 'mitigation', label: 'Mitigation measures', kind: 'textarea', wide: true },
    ],
    revisionFields: [
      { key: 'currentVersion', label: 'Current revision', kind: 'text', prefill: true },
      { key: 'currentStatus', label: 'Current status', kind: 'text', prefill: true },
      { key: 'currentAssessment', label: 'Current assessment scope', kind: 'textarea', prefill: true, wide: true },
      { key: 'currentScore', label: 'Current highest RPN', kind: 'text', prefill: true },
      { key: 'currentClass', label: 'Current risk classification', kind: 'text', prefill: true },
      { key: 'currentControls', label: 'Existing controls', kind: 'textarea', prefill: true, wide: true },
      ...REVISION_TAIL,
    ],
    revPrepFields: [
      { key: 'severity', label: 'Revised severity (S)', kind: 'select', options: SCORE_OPTIONS, required: true },
      { key: 'occurrence', label: 'Revised likelihood / occurrence (O)', kind: 'select', options: SCORE_OPTIONS, required: true },
      { key: 'detection', label: 'Revised detectability (D)', kind: 'select', options: SCORE_OPTIONS, required: true },
      { key: 'updatedAssessment', label: 'Updated assessment', kind: 'textarea', required: true, wide: true },
      { key: 'controls', label: 'Updated control measures', kind: 'textarea', required: true, wide: true },
      { key: 'mitigation', label: 'Updated mitigation details', kind: 'textarea', wide: true },
    ],
    printRecordTypes: ['Risk assessment', 'Risk register entry', 'Risk treatment / mitigation plan', 'Other risk record'],
    statuses: ['Active', 'Under review', 'Under treatment', 'Controlled', 'Closed', 'Inactive'],
    publishVerb: 'Activate in risk register',
  },
  Complaint: {
    key: 'Complaint',
    label: 'Complaint management',
    noun: 'complaint',
    href: '/quality/complaints',
    esign: 'Complaint management',
    idPrefix: 'CCR',
    processTitles: {
      new: 'New complaint registration request and approval',
      prep: 'Complaint record preparation, review, approval, training and publishing',
      revReq: 'Complaint revision request and approval',
      revPrep: 'Complaint revision, review, approval, training and publishing',
      print: 'Complaint record print request',
      reprint: 'Complaint record re-print request',
      status: 'Complaint status change / inactivation',
    },
    processShort: { new: 'Registration request', prep: 'Complaint record preparation', revReq: 'Revision request', revPrep: 'Complaint revision', print: 'Print request', reprint: 'Re-print request', status: 'Status change' },
    newFields: [
      { key: 'complaintTitle', label: 'Complaint title', kind: 'text', required: true, wide: true },
      { key: 'category', label: 'Complaint category', kind: 'select', options: ['Product quality', 'Packaging', 'Labelling', 'Adverse event', 'Service', 'Delivery', 'Other'], required: true },
      { key: 'complainant', label: 'Customer / complainant details', kind: 'text', required: true, wide: true },
      { key: 'dateReceived', label: 'Date received', kind: 'date', required: true },
      { key: 'receivedBy', label: 'Received by', kind: 'text', required: true },
      { key: 'department', label: 'Department', kind: 'select', options: DEPARTMENT_OPTIONS, required: true },
      { key: 'product', label: 'Related product / sample / service', kind: 'text' },
      { key: 'sampleId', label: 'Related sample ID', kind: 'text' },
      { key: 'description', label: 'Complaint description', kind: 'textarea', required: true, wide: true },
      { key: 'reason', label: 'Reason for complaint registration', kind: 'textarea', required: true, wide: true },
    ],
    prepFields: [
      { key: 'initialAssessment', label: 'Initial assessment', kind: 'textarea', required: true, wide: true },
      { key: 'owner', label: 'Complaint owner', kind: 'text', required: true },
      { key: 'investigator', label: 'Investigator', kind: 'text', required: true },
      { key: 'investigation', label: 'Investigation and findings', kind: 'textarea', required: true, wide: true },
      { key: 'rcaMethod', label: 'RCA method', kind: 'select', options: ['5 Why analysis', '6M / Fishbone (Ishikawa)', 'Fault tree analysis', 'Pareto analysis', 'Not applicable'], required: true },
      { key: 'rca', label: 'Root cause', kind: 'textarea', wide: true },
      { key: 'impact', label: 'Impact assessment', kind: 'textarea', required: true, wide: true },
      { key: 'resolution', label: 'Proposed resolution and customer response', kind: 'textarea', required: true, wide: true },
      { key: 'capaRequired', label: 'CAPA required', kind: 'select', options: ['Yes', 'No'], required: true },
      { key: 'capaId', label: 'Linked CAPA ID', kind: 'text' },
    ],
    revisionFields: [
      { key: 'currentStatus', label: 'Current status', kind: 'text', prefill: true },
      { key: 'customer', label: 'Customer details', kind: 'text', prefill: true },
      { key: 'currentDetails', label: 'Current complaint details', kind: 'textarea', prefill: true, wide: true },
      { key: 'currentFindings', label: 'Existing investigation findings', kind: 'textarea', prefill: true, wide: true },
      { key: 'currentRca', label: 'Existing RCA', kind: 'textarea', prefill: true, wide: true },
      { key: 'currentResolution', label: 'Existing resolution', kind: 'textarea', prefill: true, wide: true },
      ...REVISION_TAIL,
    ],
    revPrepFields: [
      { key: 'revisedDetails', label: 'Revised complaint details', kind: 'textarea', required: true, wide: true },
      { key: 'revisedFindings', label: 'Revised investigation findings / RCA', kind: 'textarea', wide: true },
      { key: 'revisedResolution', label: 'Revised resolution / response', kind: 'textarea', wide: true },
      { key: 'changeSummary', label: 'Summary of revision', kind: 'textarea', required: true, wide: true },
    ],
    printRecordTypes: ['Complaint record', 'Investigation report', 'RCA report', 'Complaint response', 'CAPA-linked information'],
    statuses: ['Open', 'Under review', 'Under investigation', 'Pending approval', 'Resolved', 'Closed', 'Inactive'],
    publishVerb: 'Activate complaint record',
  },
  Incident: {
    key: 'Incident',
    label: 'Incident management',
    noun: 'incident',
    href: '/quality/incidents',
    esign: 'Incident management',
    idPrefix: 'ICR',
    processTitles: {
      new: 'New incident reporting request and approval',
      prep: 'Incident record preparation, review, approval, training and publishing',
      revReq: 'Incident revision request and approval',
      revPrep: 'Incident revision, review, approval, training and publishing',
      print: 'Incident record print request',
      reprint: 'Incident record re-print request',
      status: 'Incident status change / inactivation',
    },
    processShort: { new: 'Reporting request', prep: 'Incident record preparation', revReq: 'Revision request', revPrep: 'Incident revision', print: 'Print request', reprint: 'Re-print request', status: 'Status change' },
    newFields: [
      { key: 'incidentTitle', label: 'Incident title', kind: 'text', required: true, wide: true },
      { key: 'category', label: 'Incident category', kind: 'select', options: ['Safety', 'Environmental', 'Equipment', 'Laboratory', 'Data integrity', 'Security', 'Other'], required: true },
      { key: 'occurredAt', label: 'Date and time of incident', kind: 'datetime', required: true },
      { key: 'location', label: 'Department / location', kind: 'text', required: true },
      { key: 'reportedBy', label: 'Reported by', kind: 'text', required: true },
      { key: 'source', label: 'Incident source', kind: 'select', options: ['Observation', 'Alarm / monitoring', 'Audit', 'Self-reported', 'Other'], required: true },
      { key: 'relatedProcess', label: 'Related process / module', kind: 'text' },
      { key: 'description', label: 'Incident description', kind: 'textarea', required: true, wide: true },
      { key: 'immediateAction', label: 'Immediate action taken', kind: 'textarea', required: true, wide: true },
      { key: 'evidence', label: 'Supporting evidence', kind: 'textarea', wide: true },
    ],
    prepFields: [
      { key: 'investigator', label: 'Investigator', kind: 'text', required: true },
      { key: 'containment', label: 'Immediate containment action', kind: 'textarea', required: true, wide: true },
      { key: 'investigation', label: 'Investigation and findings', kind: 'textarea', required: true, wide: true },
      { key: 'rcaMethod', label: 'RCA method', kind: 'select', options: ['5 Why analysis', '6M / Fishbone (Ishikawa)', 'Fault tree analysis', 'Pareto analysis', 'Not applicable'], required: true },
      { key: 'rca', label: 'Root cause', kind: 'textarea', wide: true },
      { key: 'impact', label: 'Impact assessment', kind: 'textarea', required: true, wide: true },
      { key: 'capaRequired', label: 'CAPA required', kind: 'select', options: ['Yes', 'No'], required: true },
      { key: 'capaId', label: 'Linked CAPA ID', kind: 'text' },
    ],
    revisionFields: [
      { key: 'currentStatus', label: 'Current status', kind: 'text', prefill: true },
      { key: 'currentDescription', label: 'Existing incident description', kind: 'textarea', prefill: true, wide: true },
      { key: 'currentInvestigation', label: 'Existing investigation', kind: 'textarea', prefill: true, wide: true },
      { key: 'currentRca', label: 'Existing RCA', kind: 'textarea', prefill: true, wide: true },
      { key: 'currentImpact', label: 'Existing impact assessment', kind: 'textarea', prefill: true, wide: true },
      { key: 'currentCapa', label: 'Existing CAPA linkage', kind: 'text', prefill: true },
      ...REVISION_TAIL,
    ],
    revPrepFields: [
      { key: 'revisedDescription', label: 'Revised incident record', kind: 'textarea', required: true, wide: true },
      { key: 'revisedInvestigation', label: 'Revised investigation / RCA', kind: 'textarea', wide: true },
      { key: 'revisedImpact', label: 'Revised impact assessment', kind: 'textarea', wide: true },
      { key: 'changeSummary', label: 'Summary of revision', kind: 'textarea', required: true, wide: true },
    ],
    printRecordTypes: ['Incident report', 'Investigation report', 'RCA report', 'Impact assessment', 'Incident closure report', 'Other incident record'],
    statuses: ['Open', 'Under review', 'Under investigation', 'Pending approval', 'Resolved', 'Closed', 'Inactive'],
    publishVerb: 'Activate incident record',
  },
}

export const REQUEST_PROCESSES: ProcessKey[] = ['new', 'revReq', 'print', 'reprint', 'status']
export const isPreparation = (p: ProcessKey) => p === 'prep' || p === 'revPrep'
export const isPrint = (p: ProcessKey) => p === 'print' || p === 'reprint'

export function stagesFor(p: ProcessKey, module?: CpModule): { key: StageKey; label: string }[] {
  if (p === 'status' && module && CP_MODULES[module].statusExecution)
    return [
      { key: 'draft', label: 'Request' },
      { key: 'review', label: 'Review' },
      { key: 'approval', label: 'QA approval' },
      { key: 'execution', label: 'Execution' },
      { key: 'done', label: 'Inactive' },
    ]
  if (isPrint(p) && module === 'DMS')
    return [
      { key: 'draft', label: 'Request' },
      { key: 'review', label: 'Review' },
      { key: 'approval', label: 'Approval' },
      { key: 'issue', label: 'Printing' },
      { key: 'done', label: 'Completed' },
    ]
  if (isPreparation(p))
    return [
      { key: 'draft', label: 'Preparation' },
      { key: 'review', label: 'Review' },
      { key: 'approval', label: 'Approval' },
      { key: 'training', label: 'Training' },
      { key: 'publishing', label: 'Publishing' },
      { key: 'done', label: 'Published' },
    ]
  if (isPrint(p))
    return [
      { key: 'draft', label: 'Request' },
      { key: 'review', label: 'Review' },
      { key: 'approval', label: 'Approval' },
      { key: 'issue', label: 'Print issue' },
      { key: 'done', label: 'Issued' },
    ]
  return [
    { key: 'draft', label: 'Request' },
    { key: 'review', label: 'Review' },
    { key: 'approval', label: 'Approval' },
    { key: 'done', label: p === 'status' ? 'Status changed' : 'Approved' },
  ]
}

export function statusOf(r: CpRequest): CpStatus {
  switch (r.stage) {
    case 'draft':
      return r.modificationRequired ? 'Modification Required' : isPreparation(r.process) ? 'In Preparation' : 'Draft'
    case 'review':
      return 'Pending Review'
    case 'approval':
      return 'Pending Approval'
    case 'training':
      return 'Pending Training'
    case 'publishing':
      return 'Pending Publishing'
    case 'issue':
      return 'Pending Issue'
    case 'execution':
      return 'Pending Execution'
    case 'done':
      return 'Completed'
    case 'rejected':
      return 'Rejected'
  }
}

/** Document-control status labels for DMS (Part 11); other modules keep the generic CpStatus labels. */
export function displayStatus(r: CpRequest): string {
  if (r.module !== 'DMS') return statusOf(r)
  if (r.stage === 'rejected') return 'Rejected'
  const mod = r.modificationRequired
  switch (r.process) {
    case 'new':
      return { draft: mod ? 'Request Modification Required' : 'Draft Request', review: 'Pending Request Review', approval: 'Pending Request Approval', done: 'Request Approved' }[r.stage as 'draft'] ?? statusOf(r)
    case 'revReq':
      return { draft: mod ? 'Revision Request Modification Required' : 'Revision Request Draft', review: 'Pending Revision Review', approval: 'Pending Revision Approval', done: 'Revision Request Approved' }[r.stage as 'draft'] ?? statusOf(r)
    case 'prep':
    case 'revPrep': {
      const rev = r.process === 'revPrep'
      if (r.stage === 'draft') return mod ? (rev ? 'Revision Modification Required' : r.modificationFrom === 'approval' ? 'Approval Modification Required' : 'Review Modification Required') : rev ? 'Revision Draft' : 'Draft'
      return { review: rev ? 'Pending Revision Review' : 'Pending Review', approval: rev ? 'Pending Revision Approval' : 'Pending Approval', training: 'Pending Training', publishing: 'Ready for Publishing', done: 'Effective' }[r.stage as 'review'] ?? statusOf(r)
    }
    case 'print':
    case 'reprint':
      return { draft: mod ? 'Modification Required' : 'Draft', review: 'Pending Review', approval: 'Pending Approval', issue: 'Printing', done: 'Completed' }[r.stage as 'draft'] ?? statusOf(r)
    case 'status':
      return { draft: mod ? 'Modification Required' : 'Draft', review: 'Pending Review', approval: 'Pending Approval', execution: 'Inactivation Pending Execution', done: r.statusChange?.to ?? 'Inactive' }[r.stage as 'draft'] ?? statusOf(r)
  }
}

export const isOpen = (r: CpRequest) => r.stage !== 'done' && r.stage !== 'rejected'

export const riskScore = (f: Record<string, string>) => {
  const s = Number(f.severity),
    o = Number(f.occurrence),
    d = Number(f.detection)
  if (!s || !o || !d) return undefined
  const rpn = s * o * d
  return { rpn, level: rpn >= 40 ? 'High' : rpn >= 15 ? 'Medium' : 'Low' }
}

/* ------------------------------------------------------------------ */
/* Store                                                               */
/* ------------------------------------------------------------------ */

export interface CpState {
  requests: CpRequest[]
  versions: Record<string, RecordVersion[]>
  controlledStatus: Record<string, ControlledStatus>
  counters: Record<CpModule, number>
}

let seq = 0
const uid = (p: string) => `${p}-${Date.now().toString(36)}-${(seq++).toString(36)}`
const now = () => new Date().toISOString()
const addDays = (days: number) => new Date(Date.now() + days * 86400000).toISOString().slice(0, 10)

function seedRequest(partial: Partial<CpRequest> & Pick<CpRequest, 'id' | 'module' | 'process' | 'title' | 'stage'>): CpRequest {
  const created = partial.createdAt ?? '2026-11-18T09:30:00.000Z'
  const initiator = partial.initiator ?? 'A. Patel'
  const status = statusOf({ ...partial, modificationRequired: false } as CpRequest)
  return {
    fields: {},
    prepFields: {},
    attachments: [],
    modificationRequired: false,
    initiator,
    createdAt: created,
    dueOn: '2026-12-05',
    assignee: 'Sarah Miller',
    assignmentStatus: 'Assigned',
    assignmentHistory: [{ id: uid('AH'), at: created, by: initiator, action: 'Assigned', to: partial.assignee ?? 'Sarah Miller' }],
    reviewers: [],
    approver: 'Sarah Miller',
    trainingRequired: true,
    previousVersions: [],
    history: [
      { id: uid('CA'), recordId: partial.id, at: created, user: initiator, role: 'QA Manager' as const, actionType: 'Created' as const, activity: 'Request created' },
      ...(partial.stage !== 'draft' ? [{ id: uid('CA'), recordId: partial.id, at: created, user: initiator, role: 'QA Manager' as const, actionType: 'Submitted' as const, activity: 'Submitted for review', fromStatus: 'Draft' as const, toStatus: 'Pending Review' as const, signatureId: 'ESIG-seed' }] : []),
      ...(status !== 'Pending Review' && partial.stage !== 'draft'
        ? [{ id: uid('CA'), recordId: partial.id, at: '2026-11-20T11:00:00.000Z', user: 'Sarah Miller', role: 'QA Manager' as const, actionType: 'Approved' as const, activity: 'Review completed and approved', fromStatus: 'Pending Review' as const, toStatus: status, signatureId: 'ESIG-seed' }]
        : []),
    ].reverse(),
    ...partial,
  }
}

const reviewer = (name: string, status: ReviewerStatus = 'Pending', comment?: string): Reviewer => ({
  id: uid('RV'),
  name,
  status,
  comment,
  at: status === 'Pending' ? undefined : '2026-11-19T10:00:00.000Z',
  history: [{ id: uid('AH'), at: '2026-11-18T09:30:00.000Z', by: 'A. Patel', action: 'Assigned', to: name }],
})

const SEED: CpRequest[] = [
  seedRequest({
    id: 'DCR-2026-0001',
    module: 'DMS',
    process: 'new',
    title: 'New SOP: Handling of out-of-specification reference standards',
    stage: 'done',
    fields: {
      docTitle: 'Handling of out-of-specification reference standards',
      docType: 'SOP',
      department: 'Quality control',
      proposedNumber: 'SOP-0031',
      relatedProcess: 'Reference standard management',
      owner: 'Sarah Miller',
      preparer: 'A. Patel',
      proposedReviewers: 'J. Morris, Rachel Chen',
      proposedApprovers: 'Sarah Miller',
      purpose: 'Define the controlled process for quarantine, investigation and disposal of reference standards that fail requalification.',
      scope: 'QC laboratory, Pune – Plant 1.',
      reason: 'Audit finding AUD-2026-0007 identified no documented procedure.',
      relatedDocs: 'SOP-0012',
      impactedDocs: 'SOP-0012, FRM-0004',
      impactedDepts: 'Quality control, Quality assurance',
    },
    reviewers: [reviewer('J. Morris', 'Completed', 'Scope is appropriate.')],
    approval: { outcome: 'Approved', by: 'Sarah Miller', at: '2026-11-20T11:00:00.000Z', signatureId: 'ESIG-seed' },
  }),
  seedRequest({
    id: 'DCR-2026-0002',
    module: 'DMS',
    process: 'print',
    recordId: 'SOP-0012',
    recordTitle: 'Controlled print of SOP-0012',
    title: 'Controlled copies of SOP-0012 for QC laboratory benches',
    stage: 'approval',
    print: { recordType: 'Controlled copy', revision: 'Current effective revision', copies: 3, purpose: 'Bench copies for QC laboratory', responsible: 'R. Chen', distribution: 'QC lab bench 1, 2 and 4', destination: 'QC laboratory', recipient: 'R. Chen' },
    reviewers: [reviewer('J. Morris', 'Completed', 'Copy count matches the distribution list.')],
  }),
  seedRequest({
    id: 'RCR-2026-0001',
    module: 'Risk',
    process: 'revReq',
    recordId: 'RA-2026-0021',
    recordTitle: 'Risk assessment RA-2026-0021',
    title: 'Revise assessment after new supplier qualification data',
    stage: 'review',
    fields: { reason: 'New supplier qualification data changes the occurrence rating.', proposed: 'Re-score occurrence for the supplier-related failure modes and update controls.' },
    reviewers: [reviewer('Sarah Miller'), reviewer('J. Morris')],
  }),
  seedRequest({
    id: 'CCR-2026-0001',
    module: 'Complaint',
    process: 'status',
    recordId: 'CMP-2026-0019',
    recordTitle: 'Complaint CMP-2026-0019',
    title: 'Inactivate duplicate complaint registration',
    stage: 'approval',
    fields: { reason: 'Duplicate of an earlier registration from the same customer; the original record carries the investigation.' },
    statusChange: { from: 'Open', to: 'Inactive', effectiveDate: '2026-12-01' },
    reviewers: [reviewer('J. Morris', 'Completed', 'Confirmed duplicate.')],
  }),
  seedRequest({
    id: 'ICR-2026-0001',
    module: 'Incident',
    process: 'print',
    recordId: 'INC-2026-0031',
    recordTitle: 'Incident report INC-2026-0031',
    title: 'Print incident closure report for site safety committee',
    stage: 'done',
    print: { recordType: 'Incident closure report', revision: '1', copies: 2, purpose: 'Site safety committee review', responsible: 'D. Okafor', distribution: 'Safety committee file, EHS office', copyNumbers: 'CC-001 to CC-002', issuedAt: '2026-11-21T10:00:00.000Z' },
    reviewers: [reviewer('J. Morris', 'Completed')],
    approval: { outcome: 'Approved', by: 'Sarah Miller', at: '2026-11-20T11:00:00.000Z', signatureId: 'ESIG-seed' },
  }),
]

const INITIAL: CpState = { requests: SEED, versions: {}, controlledStatus: {}, counters: { DMS: 2, Risk: 1, Complaint: 1, Incident: 1 } }
let state: CpState = INITIAL
const listeners = new Set<() => void>()

function set(next: (s: CpState) => CpState) {
  state = next(state)
  listeners.forEach((l) => l())
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useCp() {
  return useSyncExternalStore(subscribe, () => state, () => INITIAL)
}

export const getRequest = (s: CpState, id: string) => s.requests.find((r) => r.id === id)

/** Latest published version for a record, falling back to the module's own revision. */
export function currentVersion(s: CpState, recordId: string, base: number) {
  const list = s.versions[recordId]
  return list?.length ? list[list.length - 1].version : base
}

type Actor = Signer

function entry(r: CpRequest, actor: Actor, e: Omit<CpAuditEntry, 'id' | 'at' | 'recordId' | 'user' | 'role'>): CpAuditEntry {
  return { id: uid('CA'), recordId: r.id, at: now(), user: actor.name, role: actor.role, ...e }
}

function update(id: string, fn: (r: CpRequest, s: CpState) => { r: CpRequest; s?: Partial<CpState> }) {
  set((s) => {
    const current = getRequest(s, id)
    if (!current) return s
    const { r, s: patch } = fn(current, s)
    return { ...s, ...patch, requests: s.requests.map((x) => (x.id === id ? r : x)) }
  })
}

function move(r: CpRequest, to: StageKey, actor: Actor, e: Omit<CpAuditEntry, 'id' | 'at' | 'recordId' | 'user' | 'role' | 'fromStatus' | 'toStatus'>, patch: Partial<CpRequest> = {}): CpRequest {
  const next = { ...r, ...patch, stage: to }
  return { ...next, history: [entry(r, actor, { ...e, fromStatus: displayStatus(r), toStatus: displayStatus(next) }), ...r.history] }
}

export interface CreateInput {
  module: CpModule
  process: ProcessKey
  recordId?: string
  recordTitle?: string
  title: string
  fields: Record<string, string>
  attachments: string[]
  dueOn: string
  trainingRequired: boolean
  version?: number
  parentId?: string
  print?: PrintDetails
  statusChange?: StatusChangeDetails
}

export function createRequest(input: CreateInput, actor: Actor): CpRequest {
  let created: CpRequest | null = null
  set((s) => {
    const n = s.counters[input.module] + 1
    const id = `${CP_MODULES[input.module].idPrefix}-2026-${String(n).padStart(4, '0')}`
    const r: CpRequest = {
      ...input,
      id,
      prepFields: {},
      stage: 'draft',
      modificationRequired: false,
      initiator: actor.name,
      createdAt: now(),
      assignee: actor.name,
      assignmentStatus: 'Accepted',
      assignmentHistory: [{ id: uid('AH'), at: now(), by: actor.name, action: 'Assigned', to: actor.name }],
      reviewers: [],
      approver: '',
      previousVersions: [],
      history: [],
    }
    r.history = [entry(r, actor, { actionType: 'Created', activity: `${CP_MODULES[input.module].processShort[input.process]} created`, relatedId: input.parentId ?? input.recordId, version: input.version ? String(input.version) : undefined })]
    created = r
    const requests = input.parentId ? s.requests.map((x) => (x.id === input.parentId ? { ...x, childId: id } : x)) : s.requests
    return { ...s, counters: { ...s.counters, [input.module]: n }, requests: [r, ...requests] }
  })
  return created!
}

/** Approved DMS preparation requests that have not yet produced a document. */
export const approvedUnusedNewRequests = (s: CpState) => s.requests.filter((r) => r.module === 'DMS' && r.process === 'new' && r.stage === 'done' && !r.recordId)

/** Binds an approved new-document request to the draft it produced; a request can only be used once. */
export function linkRequestToDocument(id: string, docId: string, docTitle: string, actor: Actor, signatureId: string) {
  update(id, (r) => ({
    r: {
      ...r,
      recordId: docId,
      recordTitle: docTitle,
      history: [entry(r, actor, { actionType: 'Created', activity: `Controlled document ${docId} created as Draft from approved request`, relatedId: docId, signatureId, version: '1' }), ...r.history],
    },
  }))
}

export function saveDraft(id: string, patch: { fields?: Record<string, string>; prepFields?: Record<string, string>; attachments?: string[] }, actor: Actor) {
  update(id, (r) => ({
    r: { ...r, ...patch, history: [entry(r, actor, { actionType: 'Modified', activity: isPreparation(r.process) ? 'Preparation saved' : 'Draft saved' }), ...r.history] },
  }))
}

export function submitForReview(id: string, reviewers: string[], approver: string, actor: Actor, signatureId: string, comment: string) {
  update(id, (r) => {
    const snapshot = r.modificationRequired ? [...r.previousVersions, { fields: r.fields, prepFields: r.prepFields, at: now(), reason: 'Superseded by resubmission after modification request' }] : r.previousVersions
    return {
      r: move(
        r,
        'review',
        actor,
        { actionType: 'Submitted', activity: r.modificationRequired ? 'Resubmitted for review after modification' : isPreparation(r.process) ? 'Preparation submitted for review' : 'Request submitted for review', signatureId, comment: comment || undefined },
        {
          modificationRequired: false,
          modificationFrom: undefined,
          approver,
          approval: undefined,
          previousVersions: snapshot,
          files: r.files?.map((f, i, all) => (i === all.length - 1 && !f.submittedAt ? { ...f, submittedAt: now() } : f)),
          reviewers: reviewers.map((name) => ({ id: uid('RV'), name, status: 'Pending', history: [{ id: uid('AH'), at: now(), by: actor.name, action: 'Assigned', to: name }] })),
        },
      ),
    }
  })
}

export type ReviewDecisionKind = 'accept' | 'complete' | 'modify' | 'reject'

export function reviewDecision(id: string, reviewerId: string, decision: ReviewDecisionKind, comment: string, actor: Actor, signatureId: string) {
  update(id, (r) => {
    const target = r.reviewers.find((x) => x.id === reviewerId)
    if (!target) return { r }
    if (decision === 'accept') {
      const reviewers = r.reviewers.map((x) => (x.id === reviewerId ? { ...x, status: 'Accepted' as const, history: [...x.history, { id: uid('AH'), at: now(), by: actor.name, action: 'Accepted' as const, to: x.name, signatureId }] } : x))
      return { r: { ...r, reviewers, history: [entry(r, actor, { actionType: 'Assigned', activity: `Review work accepted by ${target.name}`, signatureId }), ...r.history] } }
    }
    const status: ReviewerStatus = decision === 'complete' ? 'Completed' : decision === 'modify' ? 'Modification Requested' : 'Rejected'
    const reviewers = r.reviewers.map((x) => (x.id === reviewerId ? { ...x, status, comment, at: now(), signatureId } : x))
    const base = { ...r, reviewers }
    const activity = `Review by ${target.name}: ${status === 'Completed' ? 'completed' : status.toLowerCase()}`
    if (decision === 'reject') return { r: move(base, 'rejected', actor, { actionType: 'Rejected', activity, comment, signatureId }) }
    if (decision === 'modify') return { r: move({ ...base, modificationRequired: true, modificationFrom: 'review' }, 'draft', actor, { actionType: 'Reviewed', activity, comment, signatureId }) }
    if (reviewers.every((x) => x.status === 'Completed')) return { r: move(base, 'approval', actor, { actionType: 'Reviewed', activity: `${activity}. All mandatory reviews complete`, comment: comment || undefined, signatureId }) }
    return { r: { ...base, history: [entry(r, actor, { actionType: 'Reviewed', activity, comment: comment || undefined, signatureId }), ...r.history] } }
  })
}

export function transferReviewer(id: string, reviewerId: string, to: string, reason: string, actor: Actor, signatureId: string) {
  update(id, (r) => {
    const target = r.reviewers.find((x) => x.id === reviewerId)
    if (!target) return { r }
    const reviewers = r.reviewers.map((x) => (x.id === reviewerId ? { ...x, name: to, status: 'Pending' as const, history: [...x.history, { id: uid('AH'), at: now(), by: actor.name, action: 'Transferred' as const, from: x.name, to, reason, signatureId }] } : x))
    return { r: { ...r, reviewers, history: [entry(r, actor, { actionType: 'Transferred', activity: `Review transferred from ${target.name} to ${to}`, reason, signatureId }), ...r.history] } }
  })
}

export function acceptWork(id: string, actor: Actor, signatureId: string) {
  update(id, (r) => ({
    r: {
      ...r,
      assignmentStatus: 'Accepted',
      assignmentHistory: [...r.assignmentHistory, { id: uid('AH'), at: now(), by: actor.name, action: 'Accepted', to: r.assignee, signatureId }],
      history: [entry(r, actor, { actionType: 'Assigned', activity: `Work accepted by ${r.assignee}`, signatureId }), ...r.history],
    },
  }))
}

export function transferWork(id: string, to: string, reason: string, actor: Actor, signatureId: string) {
  update(id, (r) => ({
    r: {
      ...r,
      assignee: to,
      assignmentStatus: 'Transferred',
      assignmentHistory: [...r.assignmentHistory, { id: uid('AH'), at: now(), by: actor.name, action: 'Transferred', from: r.assignee, to, reason, signatureId }],
      history: [entry(r, actor, { actionType: 'Transferred', activity: `Work transferred from ${r.assignee} to ${to}`, reason, signatureId }), ...r.history],
    },
  }))
}

export type ApprovalKind = 'approve' | 'reject' | 'modify'

export function approvalDecision(id: string, decision: ApprovalKind, comment: string, actor: Actor, signatureId: string) {
  update(id, (r, s) => {
    const record: StageDecision = { outcome: decision === 'approve' ? 'Approved' : decision === 'reject' ? 'Rejected' : 'Modification requested', by: actor.name, at: now(), comment: comment || undefined, signatureId }
    if (decision === 'reject') return { r: move(r, 'rejected', actor, { actionType: 'Rejected', activity: 'Approval rejected', comment, signatureId }, { approval: record }) }
    if (decision === 'modify') return { r: move({ ...r, modificationRequired: true, modificationFrom: 'approval' }, 'draft', actor, { actionType: 'Approved', activity: 'Approver requested modification', comment, signatureId }, { approval: record }) }
    const execution = r.process === 'status' && CP_MODULES[r.module].statusExecution
    const next: StageKey = isPreparation(r.process) ? 'training' : isPrint(r.process) ? 'issue' : execution ? 'execution' : 'done'
    const approvedCopies = isPrint(r.process) && r.print ? { print: { ...r.print, approvedCopies: r.print.copies } } : {}
    const approved = move(r, next, actor, { actionType: 'Approved', activity: execution ? 'Inactivation approved. Document status is unchanged until execution' : 'Approved', comment: comment || undefined, signatureId, version: r.version ? String(r.version) : undefined }, { approval: record, ...approvedCopies })
    if (r.process === 'status' && r.recordId && r.statusChange && !execution) {
      return {
        r: approved,
        s: { controlledStatus: { ...s.controlledStatus, [r.recordId]: { status: r.statusChange.to, previous: r.statusChange.from, effectiveDate: r.statusChange.effectiveDate, requestId: r.id, approvedBy: actor.name } } },
      }
    }
    return { r: approved }
  })
}

export function recordTraining(id: string, outcome: 'Completed' | 'Not applicable', comment: string, actor: Actor, signatureId: string) {
  update(id, (r) => ({
    r: move(r, 'publishing', actor, { actionType: outcome === 'Completed' ? 'Completed' : 'Not applicable', activity: outcome === 'Completed' ? 'Training completed' : 'Training marked not applicable', comment: comment || undefined, reason: outcome === 'Not applicable' ? comment : undefined, signatureId }, { training: { outcome, by: actor.name, at: now(), comment, signatureId } }),
  }))
}

/** DMS training: assign trainees (or record a justified "not required"). Publishing stays blocked until verified. */
export function assignTraining(id: string, plan: Omit<TrainingPlan, 'assignedBy' | 'assignedAt' | 'signatureId'>, actor: Actor, signatureId: string) {
  update(id, (r) => {
    const full: TrainingPlan = { ...plan, assignedBy: actor.name, assignedAt: now(), signatureId }
    if (!plan.required)
      return {
        r: move(r, 'publishing', actor, { actionType: 'Not applicable', activity: 'Training evaluated: not required', reason: plan.justification, signatureId }, { trainingPlan: full, trainingRequired: false, training: { outcome: 'Not applicable', by: actor.name, at: now(), comment: plan.justification, signatureId } }),
      }
    return {
      r: { ...r, trainingRequired: true, trainingPlan: full, history: [entry(r, actor, { actionType: 'Assigned', activity: `Training assigned to ${plan.trainees.map((t) => t.name).join(', ')}${plan.dueDate ? ` (due ${plan.dueDate})` : ''}`, comment: plan.material, signatureId }), ...r.history] },
    }
  })
}

export function completeTraineeTraining(id: string, trainee: string, evidence: string, actor: Actor, signatureId: string) {
  update(id, (r) => {
    if (!r.trainingPlan) return { r }
    const trainees = r.trainingPlan.trainees.map((t) => (t.name === trainee ? { ...t, status: 'Completed' as const, completedAt: now(), evidence, signatureId } : t))
    return { r: { ...r, trainingPlan: { ...r.trainingPlan, trainees }, history: [entry(r, actor, { actionType: 'Completed', activity: `Training completed by ${trainee}`, comment: evidence || undefined, signatureId }), ...r.history] } }
  })
}

export function verifyTraining(id: string, comment: string, actor: Actor, signatureId: string) {
  update(id, (r) => {
    if (!r.trainingPlan?.trainees.every((t) => t.status === 'Completed')) return { r }
    return { r: move(r, 'publishing', actor, { actionType: 'Completed', activity: 'Training completion verified', comment: comment || undefined, signatureId }, { training: { outcome: 'Completed', by: actor.name, at: now(), comment, signatureId } }) }
  })
}

export function recordPublishing(id: string, outcome: 'Published' | 'Not applicable', comment: string, actor: Actor, signatureId: string, details?: PublishDetails & { recordId?: string }) {
  update(id, (r, s) => {
    const recordId = details?.recordId ?? r.recordId
    const key = recordId ?? r.id
    const prior = s.versions[key] ?? []
    const version = details?.revision ?? r.version ?? 1
    const summary = r.prepFields.changeSummary || r.prepFields.content || r.prepFields.updatedAssessment || r.title
    const done = move(
      r,
      'done',
      actor,
      {
        actionType: outcome === 'Published' ? 'Published' : 'Not applicable',
        activity: outcome === 'Published' ? (details ? `${details.docNumber} revision ${version} published, effective ${details.effectiveDate}` : `Version ${version} published / activated`) : 'Publishing marked not applicable',
        comment: comment || undefined,
        reason: outcome === 'Not applicable' ? comment : undefined,
        signatureId,
        version: String(version),
        relatedId: recordId,
      },
      { publishing: { outcome, by: actor.name, at: now(), comment, signatureId }, publishDetails: details, recordId },
    )
    if (outcome !== 'Published') return { r: done }
    return {
      r: done,
      s: { versions: { ...s.versions, [key]: [...prior, { version, publishedAt: now(), publishedBy: actor.name, requestId: r.id, summary, effectiveDate: details?.effectiveDate, fileName: details?.fileName, approvedBy: r.approval?.by }] } },
    }
  })
}

export function issuePrint(id: string, copyNumbers: string, comment: string, actor: Actor, signatureId: string, recipient?: string) {
  update(id, (r) => ({
    r: move(
      r,
      'done',
      actor,
      { actionType: 'Issued', activity: `${r.print?.copies ?? 0} cop${r.print?.copies === 1 ? 'y' : 'ies'} printed and issued (${copyNumbers})${recipient ? ` to ${recipient}` : ''}`, comment: comment || undefined, signatureId, relatedId: r.parentId },
      { print: r.print ? { ...r.print, copyNumbers, issuedAt: now(), printedBy: actor.name, recipient: recipient || r.print.recipient } : r.print },
    ),
  }))
}

/** DMS inactivation: the document status changes only here, after approval. */
export function executeStatusChange(id: string, comment: string, actor: Actor, signatureId: string) {
  update(id, (r, s) => {
    if (r.stage !== 'execution' || !r.recordId || !r.statusChange) return { r }
    const at = now()
    const done = move(r, 'done', actor, { actionType: 'Completed', activity: `Status changed from ${r.statusChange.from} to ${r.statusChange.to}`, comment: comment || undefined, reason: r.fields.reason, signatureId }, { statusChange: { ...r.statusChange, executedAt: at, executedBy: actor.name } })
    return {
      r: done,
      s: { controlledStatus: { ...s.controlledStatus, [r.recordId]: { status: r.statusChange.to, previous: r.statusChange.from, effectiveDate: at.slice(0, 10), requestId: r.id, approvedBy: r.approval?.by ?? actor.name } } },
    }
  })
}

/** Saves the working document file as a new draft iteration; earlier iterations are kept. */
export function saveDocFile(id: string, file: Pick<DocFileIteration, 'fileName' | 'source' | 'body' | 'note'>, actor: Actor) {
  update(id, (r) => {
    const files = r.files ?? []
    const iteration = files.length + 1
    const next: DocFileIteration = { ...file, id: uid('DF'), iteration, at: now(), by: actor.name }
    return { r: { ...r, files: [...files, next], history: [entry(r, actor, { actionType: 'Modified', activity: `Document file saved as draft iteration ${iteration} (${file.source}: ${file.fileName})`, comment: file.note, version: r.version ? `${r.version} draft ${iteration}` : undefined }), ...r.history] } }
  })
}

export function addComment(id: string, comment: string, actor: Actor) {
  update(id, (r) => ({ r: { ...r, history: [entry(r, actor, { actionType: 'Comment', activity: 'Comment added', comment }), ...r.history] } }))
}

export const addDaysIso = addDays

/** Which pending work the signed-in role can perform on a request, for dashboards. */
export function pendingWorkFor(r: CpRequest, name: string, isApprover: boolean): string | null {
  if (r.stage === 'review') return r.reviewers.some((x) => x.status !== 'Completed' && (x.name === name || isApprover)) ? 'Pending review' : null
  if (r.stage === 'approval') return isApprover ? 'Pending approval' : null
  if (r.stage === 'training') return isApprover || r.assignee === name ? 'Pending training' : null
  if (r.stage === 'publishing') return isApprover ? 'Pending publishing' : null
  if (r.stage === 'issue') return isApprover || r.assignee === name ? 'Pending print issue' : null
  if (r.stage === 'execution') return isApprover ? 'Pending execution' : null
  if (r.stage === 'draft' && (r.assignee === name || isApprover)) return r.modificationRequired ? 'Modification required' : isPreparation(r.process) ? 'Pending preparation' : null
  return null
}
