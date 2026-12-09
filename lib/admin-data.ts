export const ROLE_NAMES = ['Super Admin', 'QA Manager', 'Analyst', 'Auditor', 'Viewer'] as const
export type RoleName = (typeof ROLE_NAMES)[number]
export const USER_STATUSES = ['Active', 'Inactive', 'Locked', 'Pending activation'] as const
export type UserStatus = (typeof USER_STATUSES)[number]
export const SITE_NAMES = ['Pune – Plant 1', 'Hyderabad – Plant 2', 'Ahmedabad – R&D'] as const
export const DEPARTMENTS = ['Quality assurance', 'Quality control', 'Manufacturing', 'IT', 'Regulatory affairs', 'Warehouse', 'R&D'] as const

export type User = {
  id: string
  name: string
  email: string
  role: RoleName
  status: UserStatus
  department: string
  site: string
  createdAt: string
  lastLogin?: string
  manager: string
  mfa: boolean
}

export const users: User[] = [
  { id: 'smiller', name: 'Sarah Miller', email: 'sarah.miller@ilcp-demo.com', role: 'QA Manager', status: 'Active', department: 'Quality assurance', site: 'Pune – Plant 1', createdAt: '2024-02-12', lastLogin: '2026-10-13T07:42:00.000Z', manager: 'D. Okafor', mfa: true },
  { id: 'admin.it', name: 'Priya Nair', email: 'priya.nair@ilcp-demo.com', role: 'Super Admin', status: 'Active', department: 'IT', site: 'Pune – Plant 1', createdAt: '2023-11-03', lastLogin: '2026-10-13T06:15:00.000Z', manager: 'CIO office', mfa: true },
  { id: 'apatel', name: 'Arjun Patel', email: 'arjun.patel@ilcp-demo.com', role: 'QA Manager', status: 'Active', department: 'Quality assurance', site: 'Hyderabad – Plant 2', createdAt: '2024-05-20', lastLogin: '2026-10-12T16:20:00.000Z', manager: 'D. Okafor', mfa: true },
  { id: 'rchen', name: 'Rachel Chen', email: 'rachel.chen@ilcp-demo.com', role: 'Analyst', status: 'Active', department: 'Quality control', site: 'Pune – Plant 1', createdAt: '2025-01-08', lastLogin: '2026-10-13T08:05:00.000Z', manager: 'Sarah Miller', mfa: false },
  { id: 'kiyer', name: 'Kavya Iyer', email: 'kavya.iyer@ilcp-demo.com', role: 'Analyst', status: 'Active', department: 'Quality control', site: 'Hyderabad – Plant 2', createdAt: '2025-03-17', lastLogin: '2026-10-11T12:48:00.000Z', manager: 'Arjun Patel', mfa: false },
  { id: 'mshah', name: 'Mehul Shah', email: 'mehul.shah@ilcp-demo.com', role: 'Analyst', status: 'Locked', department: 'Quality control', site: 'Hyderabad – Plant 2', createdAt: '2025-06-02', lastLogin: '2026-10-09T09:10:00.000Z', manager: 'Arjun Patel', mfa: false },
  { id: 'jmorris', name: 'James Morris', email: 'james.morris@ilcp-demo.com', role: 'Auditor', status: 'Active', department: 'Quality assurance', site: 'Ahmedabad – R&D', createdAt: '2024-09-11', lastLogin: '2026-10-10T10:30:00.000Z', manager: 'D. Okafor', mfa: true },
  { id: 'lwilson', name: 'Laura Wilson', email: 'laura.wilson@ilcp-demo.com', role: 'Viewer', status: 'Active', department: 'Warehouse', site: 'Pune – Plant 1', createdAt: '2025-08-25', lastLogin: '2026-10-08T14:00:00.000Z', manager: 'R. Chen', mfa: false },
  { id: 'trao', name: 'Tarun Rao', email: 'tarun.rao@ilcp-demo.com', role: 'Viewer', status: 'Inactive', department: 'Manufacturing', site: 'Hyderabad – Plant 2', createdAt: '2024-12-01', lastLogin: '2026-06-30T11:00:00.000Z', manager: 'Arjun Patel', mfa: false },
  { id: 'dokafor', name: 'Daniel Okafor', email: 'daniel.okafor@ilcp-demo.com', role: 'QA Manager', status: 'Active', department: 'Quality assurance', site: 'Pune – Plant 1', createdAt: '2023-10-15', lastLogin: '2026-10-12T18:10:00.000Z', manager: 'Site head', mfa: true },
  { id: 'nfernandes', name: 'Nina Fernandes', email: 'nina.fernandes@ilcp-demo.com', role: 'Auditor', status: 'Pending activation', department: 'Regulatory affairs', site: 'Ahmedabad – R&D', createdAt: '2026-10-10', manager: 'D. Okafor', mfa: false },
]

export const getUser = (id: string) => users.find((u) => u.id === id)

export type RoleDef = { name: RoleName; description: string; scope: string; tone: 'danger' | 'info' | 'success' | 'warning' | 'neutral' }
export const roles: RoleDef[] = [
  { name: 'Super Admin', description: 'Full system administration including user, role, site and configuration management.', scope: 'All sites · all modules', tone: 'danger' },
  { name: 'QA Manager', description: 'Reviews and approves quality records, SOPs and investigations; manages CAPA and audits.', scope: 'Assigned sites · quality modules', tone: 'info' },
  { name: 'Analyst', description: 'Performs laboratory work: samples, testing, columns, stability and EM records.', scope: 'Assigned site · laboratory modules', tone: 'success' },
  { name: 'Auditor', description: 'Read-only access to records and audit trails with review of audit findings.', scope: 'All sites · read and review', tone: 'warning' },
  { name: 'Viewer', description: 'Read-only access to released documents and published records.', scope: 'Assigned site · read only', tone: 'neutral' },
]

export const SOURCE_PERMS = ['Read', 'Create', 'Edit', 'Review', 'Approve'] as const
export const PROPOSED_PERMS = ['Export', 'Delete', 'Configure'] as const
export type Perm = (typeof SOURCE_PERMS)[number] | (typeof PROPOSED_PERMS)[number]

export const MATRIX_MODULES = [
  { name: 'Document management / SOP', group: 'quality' },
  { name: 'Deviations, CAPA and change control', group: 'quality' },
  { name: 'Audit management', group: 'audit' },
  { name: 'Training management', group: 'quality' },
  { name: 'Sample management', group: 'lab' },
  { name: 'Laboratory investigations', group: 'lab' },
  { name: 'Column management', group: 'lab' },
  { name: 'Stability studies', group: 'lab' },
  { name: 'Environmental monitoring', group: 'lab' },
  { name: 'Inventory management', group: 'lab' },
  { name: 'Vendor and asset management', group: 'quality' },
  { name: 'CSV and data integrity', group: 'audit' },
  { name: 'Analytics and reports', group: 'reports' },
  { name: 'Administration and settings', group: 'admin' },
] as const

type Group = (typeof MATRIX_MODULES)[number]['group']

function grant(role: RoleName, group: Group): Perm[] {
  switch (role) {
    case 'Super Admin':
      return [...SOURCE_PERMS, ...PROPOSED_PERMS]
    case 'QA Manager':
      if (group === 'admin') return ['Read']
      if (group === 'reports') return ['Read', 'Export']
      return ['Read', 'Create', 'Edit', 'Review', 'Approve', 'Export']
    case 'Analyst':
      if (group === 'lab') return ['Read', 'Create', 'Edit']
      if (group === 'admin') return []
      return ['Read']
    case 'Auditor':
      if (group === 'admin') return []
      if (group === 'audit') return ['Read', 'Review', 'Export']
      return ['Read', 'Export']
    case 'Viewer':
      return group === 'admin' ? [] : ['Read']
  }
}

export const permissionsFor = (role: RoleName) => MATRIX_MODULES.map((m) => ({ module: m.name, perms: grant(role, m.group) }))

export type ActivityEvent = { id: string; at: string; userId: string; action: string; recordType: string; recordId: string; summary: string; ip: string; proposed?: boolean }

export const activity: ActivityEvent[] = [
  { id: 'EV-90412', at: '2026-10-13T08:05:00.000Z', userId: 'rchen', action: 'Login', recordType: 'Session', recordId: '—', summary: 'Successful login from QC workstation', ip: '10.12.4.31' },
  { id: 'EV-90411', at: '2026-10-13T07:58:00.000Z', userId: 'smiller', action: 'Approve', recordType: 'SOP', recordId: 'SOP-QA-007', summary: 'Approved v4.0 for release', ip: '10.12.1.18' },
  { id: 'EV-90409', at: '2026-10-13T07:42:00.000Z', userId: 'smiller', action: 'Login', recordType: 'Session', recordId: '—', summary: 'Successful login with MFA', ip: '10.12.1.18' },
  { id: 'EV-90405', at: '2026-10-13T06:20:00.000Z', userId: 'admin.it', action: 'Update', recordType: 'User', recordId: 'mshah', summary: 'Account locked after 5 failed login attempts', ip: '10.12.0.5' },
  { id: 'EV-90398', at: '2026-10-12T16:22:00.000Z', userId: 'apatel', action: 'Review', recordType: 'Lab investigation', recordId: 'OOS-26-018', summary: 'Phase I review completed – assignable cause not found', ip: '10.22.3.14' },
  { id: 'EV-90391', at: '2026-10-12T14:10:00.000Z', userId: 'smiller', action: 'Create', recordType: 'CAPA', recordId: 'CAPA-26-034', summary: 'CAPA raised from deviation DEV-26-121', ip: '10.12.1.18' },
  { id: 'EV-90388', at: '2026-10-12T11:47:00.000Z', userId: 'rchen', action: 'Edit', recordType: 'Sample', recordId: 'SMP-26-0412', summary: 'Storage location changed: Fridge 2 → Fridge 4', ip: '10.12.4.31' },
  { id: 'EV-90380', at: '2026-10-11T12:48:00.000Z', userId: 'kiyer', action: 'Create', recordType: 'EM record', recordId: 'EMR-26-1038', summary: 'Settle plate result entered: 3 CFU', ip: '10.22.5.9' },
  { id: 'EV-90377', at: '2026-10-10T10:30:00.000Z', userId: 'jmorris', action: 'Export', recordType: 'Audit trail', recordId: 'LIMS', summary: 'Audit trail extract exported for periodic review', ip: '10.31.2.40', proposed: true },
  { id: 'EV-90371', at: '2026-10-10T09:00:00.000Z', userId: 'admin.it', action: 'Create', recordType: 'User', recordId: 'nfernandes', summary: 'User created with role Auditor, pending activation', ip: '10.12.0.5' },
  { id: 'EV-90366', at: '2026-10-09T09:10:00.000Z', userId: 'mshah', action: 'Login failed', recordType: 'Session', recordId: '—', summary: 'Invalid password (attempt 5 of 5)', ip: '10.22.4.77' },
  { id: 'EV-90352', at: '2026-10-08T15:35:00.000Z', userId: 'admin.it', action: 'Update', recordType: 'Role', recordId: 'Analyst', summary: 'Granted Edit on Environmental monitoring', ip: '10.12.0.5' },
  { id: 'EV-90344', at: '2026-10-08T14:00:00.000Z', userId: 'lwilson', action: 'Read', recordType: 'SOP', recordId: 'SOP-WH-021', summary: 'Viewed effective version v2.1', ip: '10.12.7.3', proposed: true },
  { id: 'EV-90331', at: '2026-10-07T10:18:00.000Z', userId: 'rchen', action: 'Sign', recordType: 'SOP', recordId: 'SOP-QC-014', summary: 'E-signature applied (Authored) on v3.0', ip: '10.12.4.31' },
  { id: 'EV-90322', at: '2026-10-06T09:31:00.000Z', userId: 'smiller', action: 'Sign', recordType: 'Change control', recordId: 'CC-26-044', summary: 'E-signature applied (Reviewed) on Rev 1', ip: '10.12.1.18' },
  { id: 'EV-90310', at: '2026-10-05T17:02:00.000Z', userId: 'dokafor', action: 'Delete', recordType: 'Draft', recordId: 'DOC-DRAFT-219', summary: 'Unreleased draft discarded with reason', ip: '10.12.1.22', proposed: true },
]

export const ACTIONS = [...new Set(activity.map((a) => a.action))]
export const RECORD_TYPES = [...new Set(activity.map((a) => a.recordType))]
export const userName = (id: string) => getUser(id)?.name ?? id
