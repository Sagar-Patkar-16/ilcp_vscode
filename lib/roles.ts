import { ROLE_NAMES, type RoleName } from './admin-data'

export { ROLE_NAMES, type RoleName }

export type Access = 'write' | 'read' | 'none'

export type Persona = { role: RoleName; userId: string; name: string; initials: string; title: string; site: string }

/** One demo identity per documented role. Names match the user register in admin-data. */
export const PERSONAS: Record<RoleName, Persona> = {
  'Super Admin': { role: 'Super Admin', userId: 'admin.it', name: 'Priya Nair', initials: 'PN', title: 'System administrator', site: 'All sites' },
  'QA Manager': { role: 'QA Manager', userId: 'smiller', name: 'Sarah Miller', initials: 'SM', title: 'QA manager', site: 'Pune – Plant 1' },
  Analyst: { role: 'Analyst', userId: 'rchen', name: 'Rachel Chen', initials: 'RC', title: 'QC analyst', site: 'Pune – Plant 1' },
  Auditor: { role: 'Auditor', userId: 'jmorris', name: 'James Morris', initials: 'JM', title: 'Internal auditor', site: 'All sites' },
  Viewer: { role: 'Viewer', userId: 'lwilson', name: 'Laura Wilson', initials: 'LW', title: 'Read-only stakeholder', site: 'Pune – Plant 1' },
}

export const DEFAULT_ROLE: RoleName = 'QA Manager'

const W: Access = 'write'
const R: Access = 'read'
const N: Access = 'none'

/**
 * Simulated module access, ordered [Super Admin, QA Manager, Analyst, Auditor, Viewer].
 * The source documents name the roles and describe their scope; module-level grants here
 * are a proposed configuration derived from those descriptions, not documented rules.
 */
const MATRIX: Record<string, [Access, Access, Access, Access, Access]> = {
  '/quality/deviations': [W, W, W, R, R],
  '/quality/capa': [W, W, R, R, R],
  '/quality/change-control': [W, W, R, R, R],
  '/quality/risk-management': [W, W, N, R, N],
  '/quality/incidents': [W, W, W, R, N],
  '/quality/complaints': [W, W, N, R, N],
  '/quality/non-conformance': [W, W, N, W, N],
  '/documents': [W, W, R, R, R],
  '/sop-issuance': [W, W, R, R, R],
  '/samples': [W, W, W, R, R],
  '/lab-investigations': [W, W, W, R, N],
  '/columns': [W, W, W, R, N],
  '/audits': [W, W, N, W, R],
  '/training': [W, W, R, R, R],
  '/inventory': [W, W, W, N, R],
  '/vendors': [W, W, N, R, N],
  '/assets': [W, W, R, R, N],
  '/stability': [W, W, W, R, R],
  '/environmental-monitoring': [W, W, W, R, R],
  '/csv': [W, W, N, R, N],
  '/data-integrity': [W, W, N, W, N],
  '/e-signatures': [W, W, W, R, N],
  // Analytics actions are exports and filters, which every permitted role may use.
  '/analytics': [W, W, W, W, W],
  '/settings/audit-trail': [W, R, N, R, N],
  '/settings': [W, N, N, N, N],
}

const PERSONAL = ['/', '/tasks', '/notifications', '/profile', '/sites', '/search', '/workflows', '/my-work', '/suite']

function matchKey(pathname: string) {
  let best: string | undefined
  for (const key of Object.keys(MATRIX)) {
    if ((pathname === key || pathname.startsWith(`${key}/`)) && (!best || key.length > best.length)) best = key
  }
  return best
}

export function accessFor(role: RoleName, pathname: string): Access {
  const path = pathname.split('?')[0]
  if (path === '/quality') return ROLE_QUALITY_ACCESS(role)
  const key = matchKey(path)
  if (key) return MATRIX[key][ROLE_NAMES.indexOf(role)]
  if (PERSONAL.some((p) => (p === '/' ? path === '/' : path === p || path.startsWith(`${p}/`)))) return 'write'
  return 'read'
}

function ROLE_QUALITY_ACCESS(role: RoleName): Access {
  const i = ROLE_NAMES.indexOf(role)
  const levels = Object.entries(MATRIX).filter(([k]) => k.startsWith('/quality/')).map(([, v]) => v[i])
  return levels.includes('write') ? 'write' : levels.includes('read') ? 'read' : 'none'
}

export const canView = (role: RoleName, href: string) => accessFor(role, href) !== 'none'
export const canWrite = (role: RoleName, href: string) => accessFor(role, href) === 'write'

/** Creation and edit routes are blocked for roles with read access only. */
export const isWriteRoute = (pathname: string) => /\/(new|edit)(\/|$)/.test(pathname)

export const ROLE_TONE: Record<RoleName, 'danger' | 'info' | 'success' | 'warning' | 'neutral'> = {
  'Super Admin': 'danger',
  'QA Manager': 'info',
  Analyst: 'success',
  Auditor: 'warning',
  Viewer: 'neutral',
}
