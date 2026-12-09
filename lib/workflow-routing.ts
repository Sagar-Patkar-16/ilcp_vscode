import type { AuditStatus } from './audit-data'
import type { InvStage } from './lab-data'
import type { RoleName } from './roles'
import type { CapaStatus, ChangeStatus, DeviationStatus, ReturnInfo } from './types'

export type RoutingSource = 'Documented' | 'Proposed'

export type StageRouting = { role: RoleName; action: string; next?: string }

export type WorkflowStage = { name: string; role: RoleName; action: string }

export type WorkflowMap = {
  module: string
  href: string
  /** Documented = stage names come from the module's status model; role ownership is always a proposal unless stated. */
  stagesSource: RoutingSource
  rolesSource: RoutingSource
  stages: WorkflowStage[]
}

const READ_ONLY: StageRouting = { role: 'Auditor', action: 'Available for audit review (read-only)' }

export const DEVIATION_ROUTING: Record<DeviationStatus, StageRouting> = {
  Draft: { role: 'Analyst', action: 'Complete and submit the report', next: 'Submitted' },
  Submitted: { role: 'QA Manager', action: 'Triage severity and assign investigation', next: 'Under investigation' },
  'Under investigation': { role: 'Analyst', action: 'Investigate root cause and propose CAPA', next: 'QA review' },
  'QA review': { role: 'QA Manager', action: 'Review investigation and approve closure', next: 'Closed' },
  Closed: READ_ONLY,
  Cancelled: READ_ONLY,
}

export const CAPA_ROUTING: Record<CapaStatus, StageRouting> = {
  Draft: { role: 'Analyst', action: 'Define root cause and build the action plan', next: 'Plan approval' },
  'Plan approval': { role: 'QA Manager', action: 'Approve or return the action plan', next: 'Implementation' },
  Implementation: { role: 'Analyst', action: 'Complete corrective and preventive actions', next: 'Effectiveness check' },
  'Effectiveness check': { role: 'QA Manager', action: 'Verify effectiveness against the criteria', next: 'Closed' },
  Closed: READ_ONLY,
  Cancelled: READ_ONLY,
}

export const CHANGE_ROUTING: Record<ChangeStatus, StageRouting> = {
  Draft: { role: 'Analyst', action: 'Describe the change, justification and impacted functions', next: 'Impact assessment' },
  'Impact assessment': { role: 'QA Manager', action: 'Collect functional impact assessments', next: 'Approval' },
  Approval: { role: 'QA Manager', action: 'Approve, return or reject the change', next: 'Implementation' },
  Implementation: { role: 'Analyst', action: 'Complete implementation tasks', next: 'Closure review' },
  'Closure review': { role: 'QA Manager', action: 'Verify implementation and close', next: 'Closed' },
  Closed: READ_ONLY,
  Rejected: READ_ONLY,
  Cancelled: READ_ONLY,
}

export const LAB_ROUTING: Record<InvStage, StageRouting> = {
  'Initial assessment': { role: 'Analyst', action: 'Complete the phase I laboratory checklist', next: 'Investigation' },
  Investigation: { role: 'Analyst', action: 'Run retests and hypothesis testing', next: 'Evidence review' },
  'Evidence review': { role: 'Analyst', action: 'Compile and review evidence', next: 'Root cause' },
  'Root cause': { role: 'Analyst', action: 'Record root cause and batch impact', next: 'QA review' },
  'QA review': { role: 'QA Manager', action: 'Approve or return the investigation', next: 'Closed' },
  Closed: READ_ONLY,
}

export const AUDIT_ROUTING: Record<AuditStatus, StageRouting> = {
  Planned: { role: 'QA Manager', action: 'Approve scope and build the checklist', next: 'Checklist ready' },
  'Checklist ready': { role: 'Auditor', action: 'Hold the opening meeting and start the audit', next: 'In progress' },
  'In progress': { role: 'Auditor', action: 'Execute the checklist and record findings', next: 'Findings recorded' },
  'Findings recorded': { role: 'QA Manager', action: 'Raise NC / CAPA for open findings', next: 'CAPA follow-up' },
  'CAPA follow-up': { role: 'Analyst', action: 'Complete linked CAPA actions', next: 'Closed' },
  Closed: READ_ONLY,
}

export const DEVIATION_QUEUE_ORDER: DeviationStatus[] = ['Draft', 'Submitted', 'Under investigation', 'QA review']
export const CAPA_QUEUE_ORDER: CapaStatus[] = ['Draft', 'Plan approval', 'Implementation', 'Effectiveness check']
export const CHANGE_QUEUE_ORDER: ChangeStatus[] = ['Draft', 'Impact assessment', 'Approval', 'Implementation', 'Closure review']
export const LAB_QUEUE_ORDER: InvStage[] = ['Initial assessment', 'Investigation', 'Evidence review', 'Root cause', 'QA review']

/** Transitions that send a record backwards (Returned) or end it as Rejected. */
export const RETURN_TRANSITIONS: Record<string, ReturnInfo['kind']> = {
  'deviation:reject': 'Returned',
  'deviation:return-to-initiator': 'Returned',
  'capa:return-plan': 'Returned',
  'capa:not-effective': 'Returned',
  'change:return-assessment': 'Returned',
  'change:return-implementation': 'Returned',
  'change:reject': 'Rejected',
}

export function buildReturnInfo(
  kind: ReturnInfo['kind'],
  routing: Record<string, StageRouting>,
  fromStage: string,
  toStage: string,
  owner: string,
  by: string,
  reason: string,
  on: string,
): ReturnInfo {
  return { kind, fromStage, toStage, by, byRole: routing[fromStage]?.role ?? 'QA Manager', owner, reason, on }
}

/** Demo history: records that were already returned or rejected before this session. */
export const SEEDED_RETURNS: Record<string, ReturnInfo> = {
  'DEV-2026-0139': buildReturnInfo(
    'Returned',
    DEVIATION_ROUTING,
    'QA review',
    'Under investigation',
    'Sarah Miller',
    'D. Okafor',
    'Root cause does not explain how the wrong label roll passed line clearance. Attach line-clearance records for batch B26-0855.',
    '2026-10-08T11:20:00.000Z',
  ),
  'CAPA-2026-0054': buildReturnInfo(
    'Returned',
    CAPA_ROUTING,
    'Plan approval',
    'Draft',
    'Sarah Miller',
    'D. Okafor',
    'Plan has no actions. Add the AL-2 interlock repair and a pressure alarm escalation action, each with an owner and due date.',
    '2026-10-12T09:05:00.000Z',
  ),
  'CC-2026-0029': buildReturnInfo(
    'Rejected',
    CHANGE_ROUTING,
    'Approval',
    'Rejected',
    'L. Wilson',
    'D. Okafor',
    'Benefit does not justify requalification effort. Revisit with the 2027 printer replacement.',
    '2026-08-28T15:40:00.000Z',
  ),
}

export function withSeededReturn<T extends { id: string; returned?: ReturnInfo }>(records: T[]): T[] {
  return records.map((r) => (SEEDED_RETURNS[r.id] && !r.returned ? { ...r, returned: SEEDED_RETURNS[r.id] } : r))
}

function stagesFrom<S extends string>(order: S[], routing: Record<S, StageRouting>, last: S): WorkflowStage[] {
  return [...order, last].map((s) => ({ name: s, role: routing[s].role, action: routing[s].action }))
}

export const WORKFLOW_MAPS: WorkflowMap[] = [
  { module: 'Deviations', href: '/quality/deviations', stagesSource: 'Documented', rolesSource: 'Proposed', stages: stagesFrom(DEVIATION_QUEUE_ORDER, DEVIATION_ROUTING, 'Closed') },
  { module: 'CAPA', href: '/quality/capa', stagesSource: 'Documented', rolesSource: 'Proposed', stages: stagesFrom(CAPA_QUEUE_ORDER, CAPA_ROUTING, 'Closed') },
  { module: 'Change control', href: '/quality/change-control', stagesSource: 'Documented', rolesSource: 'Proposed', stages: stagesFrom(CHANGE_QUEUE_ORDER, CHANGE_ROUTING, 'Closed') },
  { module: 'Laboratory investigations', href: '/lab-investigations', stagesSource: 'Documented', rolesSource: 'Proposed', stages: stagesFrom(LAB_QUEUE_ORDER, LAB_ROUTING, 'Closed') },
  {
    module: 'Audit management',
    href: '/audits',
    stagesSource: 'Documented',
    rolesSource: 'Proposed',
    stages: stagesFrom(['Planned', 'Checklist ready', 'In progress', 'Findings recorded', 'CAPA follow-up'] as AuditStatus[], AUDIT_ROUTING, 'Closed'),
  },
  {
    module: 'Computer system validation',
    href: '/csv',
    stagesSource: 'Documented',
    rolesSource: 'Proposed',
    stages: [
      { name: 'Planning', role: 'QA Manager', action: 'Approve validation plan' },
      { name: 'Execution', role: 'Analyst', action: 'Execute IQ / OQ / PQ protocols' },
      { name: 'Report approval', role: 'QA Manager', action: 'Approve validation summary report' },
      { name: 'Released', role: 'Super Admin', action: 'Release system for GxP use' },
    ],
  },
  {
    module: 'Data integrity review',
    href: '/data-integrity',
    stagesSource: 'Proposed',
    rolesSource: 'Proposed',
    stages: [
      { name: 'Scheduled', role: 'QA Manager', action: 'Plan review scope' },
      { name: 'In review', role: 'Auditor', action: 'Review audit trails and records' },
      { name: 'Remediation', role: 'Analyst', action: 'Remediate findings' },
      { name: 'Closed', role: 'QA Manager', action: 'Verify and close findings' },
    ],
  },
]
