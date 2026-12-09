import type { DmsAction, DmsDocument, DmsState, Folder, PermissionGrant, Principal, ScopeType } from './types'

export interface ScopeRef {
  type: ScopeType
  id: string
}

export const ORG_SCOPE_ID = 'org'

export function folderAncestors(state: DmsState, folderId: string): Folder[] {
  const chain: Folder[] = []
  const seen = new Set<string>()
  let current = state.folders.find((f) => f.id === folderId)
  while (current && !seen.has(current.id)) {
    seen.add(current.id)
    chain.unshift(current)
    current = current.parentId ? state.folders.find((f) => f.id === current!.parentId) : undefined
  }
  return chain
}

/** Every scope that governs a folder, broadest first: organization, site, department, folder chain. */
export function folderScopes(state: DmsState, folderId: string): ScopeRef[] {
  const chain = folderAncestors(state, folderId)
  const leaf = chain.at(-1)
  const scopes: ScopeRef[] = [{ type: 'organization', id: ORG_SCOPE_ID }]
  if (leaf) {
    scopes.push({ type: 'site', id: leaf.site }, { type: 'department', id: departmentScopeId(leaf.site, leaf.department) })
  }
  for (const f of chain) scopes.push({ type: 'folder', id: f.id })
  return scopes
}

export function documentScopes(state: DmsState, doc: DmsDocument): ScopeRef[] {
  return [...folderScopes(state, doc.folderId), { type: 'document', id: doc.id }]
}

export const departmentScopeId = (site: string, department: string) => `${site}/${department}`

function grantApplies(grant: PermissionGrant, principal: Principal) {
  return grant.subjectType === 'role' ? grant.subject === principal.role : grant.subject === principal.id
}

/** Grants are additive: a principal holds the union of actions granted at any scope in the chain. */
export function effectiveActions(state: DmsState, principal: Principal, scopes: ScopeRef[]): Set<DmsAction> {
  const actions = new Set<DmsAction>()
  for (const grant of state.grants) {
    if (!grantApplies(grant, principal)) continue
    if (!scopes.some((s) => s.type === grant.scopeType && s.id === grant.scopeId)) continue
    for (const a of grant.actions) actions.add(a)
  }
  if (actions.has('manage')) for (const a of ['view', 'download', 'upload', 'edit', 'archive'] as const) actions.add(a)
  if (actions.size > 0) actions.add('view')
  return actions
}

export function can(state: DmsState, principal: Principal, action: DmsAction, scopes: ScopeRef[]) {
  return effectiveActions(state, principal, scopes).has(action)
}
