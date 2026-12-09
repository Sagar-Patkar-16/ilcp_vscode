import type { AppNotification, TaskPriority, WorkspaceTask } from './types'
import type { RoleName } from './roles'

export type RoleTask = WorkspaceTask & { module: string; source: 'Documented' | 'Proposed' }

export type WorkspaceLink = { label: string; href: string; description: string }

export type RoleWorkspace = {
  focus: string
  responsibilities: string[]
  links: WorkspaceLink[]
}

const task = (
  id: string,
  title: string,
  module: string,
  href: string,
  type: WorkspaceTask['type'],
  priority: TaskPriority,
  dueOn: string,
  source: RoleTask['source'] = 'Documented',
): RoleTask => ({ id, title, module, href, recordId: id.split(':')[1] ?? id, type, priority, dueOn, completed: false, source })

/** Demo work queues per role. The QA Manager queue is the live workspace store; these supplement it. */
export const ROLE_TASKS: Record<RoleName, RoleTask[]> = {
  'Super Admin': [
    task('sa:USR-REQ-014', 'Provision account for new QC analyst', 'User management', '/settings/users', 'Review', 'High', '2026-10-14'),
    task('sa:ROLE-005', 'Review proposed permission changes for Auditor role', 'Role management', '/settings/roles', 'Approval', 'Medium', '2026-10-16', 'Proposed'),
    task('sa:CSV-26-004', 'Confirm audit trail configuration before PQ', 'CSV', '/csv/CSV-26-004', 'Review', 'Medium', '2026-10-18'),
    task('sa:SET-PWD', 'Review password policy and session timeout settings', 'System settings', '/settings', 'Review', 'Low', '2026-10-22', 'Proposed'),
  ],
  'QA Manager': [],
  Analyst: [
    task('an:LAB-OOS', 'Complete Phase I laboratory investigation', 'Lab investigations', '/lab-investigations', 'Investigation', 'High', '2026-10-14'),
    task('an:STB-PULL', 'Record results for overdue stability pull', 'Stability', '/stability', 'Investigation', 'High', '2026-10-13'),
    task('an:EMR-26-1038', 'Enter EM result and attach plate reading', 'Environmental monitoring', '/environmental-monitoring/EMR-26-1038', 'Review', 'High', '2026-10-15'),
    task('an:DEV-RCA', 'Provide analytical data for deviation root cause', 'Deviations', '/quality/deviations', 'Investigation', 'Medium', '2026-10-17'),
    task('an:CSV-TEST', 'Execute assigned OQ test scripts', 'CSV', '/csv/CSV-26-004?tab=tests', 'Review', 'Medium', '2026-10-20', 'Proposed'),
  ],
  Auditor: [
    task('au:DI-REVIEW', 'Review audit trail for data integrity findings', 'Data integrity', '/data-integrity', 'Review', 'High', '2026-10-15'),
    task('au:ESIGN', 'Sample e-signature records for completeness', 'E-signatures', '/e-signatures/history', 'Review', 'Medium', '2026-10-17'),
    task('au:DEV-CLOSED', 'Verify closed deviations have effectiveness evidence', 'Deviations', '/quality/deviations?view=closed', 'Review', 'Medium', '2026-10-21', 'Proposed'),
    task('au:CSV-TRACE', 'Check traceability matrix coverage', 'CSV', '/csv/CSV-26-004?tab=traceability', 'Review', 'Low', '2026-10-24', 'Proposed'),
  ],
  Viewer: [
    task('vw:REPORT', 'Read monthly quality summary', 'Analytics', '/analytics', 'Acknowledgement', 'Low', '2026-10-20', 'Proposed'),
    task('vw:SOP', 'Acknowledge updated cleaning SOP', 'Documents', '/documents', 'Acknowledgement', 'Medium', '2026-10-18'),
  ],
}

const note = (id: string, title: string, body: string, href: string, createdAt: string, read = false): AppNotification => ({ id, title, body, href, createdAt, read })

/** Extra notifications per role, shown on top of the shared feed (which is filtered by module access). */
export function roleNotifications(role: RoleName): AppNotification[] {
  switch (role) {
    case 'Super Admin':
      return [note('rn-sa-1', 'Account request pending', 'A new QC analyst account is awaiting provisioning.', '/settings/users', '2026-10-13T08:10:00Z')]
    case 'Analyst':
      return [
        note('rn-an-1', 'Stability pull overdue', 'A scheduled pull is past its window. Record results or raise a deviation.', '/stability', '2026-10-13T07:30:00Z'),
        note('rn-an-2', 'Investigation assigned to you', 'Phase I laboratory investigation assigned by QA.', '/lab-investigations', '2026-10-12T15:05:00Z'),
      ]
    case 'Auditor':
      return [note('rn-au-1', 'Data integrity review due', 'Periodic audit trail review is due this week.', '/data-integrity', '2026-10-13T06:45:00Z')]
    case 'Viewer':
      return [note('rn-vw-1', 'Document awaiting acknowledgement', 'Updated cleaning SOP requires your read acknowledgement.', '/documents', '2026-10-12T11:00:00Z', true)]
    default:
      return []
  }
}

export const ROLE_WORKSPACE: Record<RoleName, RoleWorkspace> = {
  'Super Admin': {
    focus: 'Users, roles, system configuration and audit settings across all sites.',
    responsibilities: ['Create and deactivate user accounts', 'Assign roles and site access', 'Maintain system settings and audit trail configuration'],
    links: [
      { label: 'User management', href: '/settings/users', description: 'Accounts, status and site access' },
      { label: 'Role management', href: '/settings/roles', description: 'Roles and permission matrix' },
      { label: 'System settings', href: '/settings', description: 'Security, audit and notification settings' },
      { label: 'Audit trail', href: '/settings/audit-trail', description: 'System-wide activity log' },
    ],
  },
  'QA Manager': {
    focus: 'Review, approve and close quality events across modules.',
    responsibilities: ['Classify and approve deviations', 'Approve CAPA and change controls', 'Sign off investigations and validation reports'],
    links: [
      { label: 'Deviations', href: '/quality/deviations', description: 'Events awaiting QA review' },
      { label: 'CAPA', href: '/quality/capa', description: 'Actions and effectiveness checks' },
      { label: 'Change control', href: '/quality/change-control', description: 'Changes awaiting approval' },
      { label: 'E-signatures', href: '/e-signatures', description: 'Pending signature requests' },
    ],
  },
  Analyst: {
    focus: 'Execute tests, record results and support investigations.',
    responsibilities: ['Record lab, stability and EM results', 'Perform Phase I investigations', 'Raise deviations for unexpected events'],
    links: [
      { label: 'Lab investigations', href: '/lab-investigations', description: 'OOS, OOT and OOE assigned to you' },
      { label: 'Stability', href: '/stability', description: 'Upcoming and overdue pulls' },
      { label: 'Environmental monitoring', href: '/environmental-monitoring', description: 'Results to enter and review' },
      { label: 'Report a deviation', href: '/quality/deviations/new', description: 'Raise a new quality event' },
    ],
  },
  Auditor: {
    focus: 'Read-only review of records, audit trails and signatures for compliance.',
    responsibilities: ['Review audit trails', 'Sample records for completeness', 'Report data integrity findings'],
    links: [
      { label: 'Audit trail', href: '/settings/audit-trail', description: 'Full activity history' },
      { label: 'Data integrity', href: '/data-integrity', description: 'ALCOA+ monitoring and findings' },
      { label: 'Signature history', href: '/e-signatures/history', description: 'Signed and rejected records' },
      { label: 'Analytics', href: '/analytics', description: 'Quality trends and KPIs' },
    ],
  },
  Viewer: {
    focus: 'Read-only visibility of quality status and documents.',
    responsibilities: ['View records and dashboards', 'Acknowledge documents', 'No create, edit or approve actions'],
    links: [
      { label: 'Analytics', href: '/analytics', description: 'Quality trends and KPIs' },
      { label: 'Documents', href: '/documents', description: 'Controlled documents' },
      { label: 'Deviations', href: '/quality/deviations', description: 'Status of quality events' },
    ],
  },
}
