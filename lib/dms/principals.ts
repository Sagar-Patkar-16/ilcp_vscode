import type { Principal } from './types'

/**
 * Simulated identities. The server resolves the acting principal from a cookie and
 * enforces authorization against it, but the cookie itself is not authenticated:
 * replace `resolvePrincipal` with a real session lookup before production use.
 */
export const PRINCIPALS: Principal[] = [
  { id: 'u-admin', name: 'Sarah Miller', role: 'Administrator', site: 'Boston', department: 'Quality Assurance' },
  { id: 'u-qa', name: 'D. Okafor', role: 'QA approver', site: 'Boston', department: 'Quality Assurance' },
  { id: 'u-author', name: 'R. Chen', role: 'Document author', site: 'Boston', department: 'Quality Control' },
  { id: 'u-author-2', name: 'J. Morris', role: 'Document author', site: 'Dublin', department: 'Manufacturing' },
  { id: 'u-reader', name: 'L. Wilson', role: 'Reader', site: 'Dublin', department: 'Manufacturing' },
]

export const PRINCIPAL_COOKIE = 'ilcp_dms_principal'
export const DEFAULT_PRINCIPAL_ID = 'u-admin'

export function findPrincipal(id: string | undefined | null): Principal | undefined {
  return PRINCIPALS.find((p) => p.id === id)
}
