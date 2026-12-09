import { allModules } from './navigation'
import type { Capa, ChangeRequest, ControlledDocument, Deviation, QualityEvent, RiskAssessment, WorkspaceTask } from './types'

export function searchWorkspace(
  query: string,
  deviations: Deviation[],
  capas: Capa[],
  changes: ChangeRequest[],
  risks: RiskAssessment[],
  tasks: WorkspaceTask[],
  events: QualityEvent[],
  documents: ControlledDocument[],
) {
  const q = query.trim().toLowerCase()
  if (!q) return { modules: [], deviations: [], capas: [], changes: [], risks: [], tasks: [], events: [], documents: [] }
  const has = (...values: (string | undefined)[]) => values.some((v) => v?.toLowerCase().includes(q))
  return {
    modules: allModules.filter((m) => has(m.label, m.description)),
    deviations: deviations.filter((d) => has(d.id, d.title, d.area, d.owner, d.product, d.batch, d.status)),
    capas: capas.filter((c) => has(c.id, c.title, c.owner, c.sourceRef, c.status, c.type)),
    changes: changes.filter((c) => has(c.id, c.title, c.owner, c.area, c.category, c.status)),
    risks: risks.filter((r) => has(r.id, r.title, r.owner, r.area, r.status, ...r.linkedRecords)),
    tasks: tasks.filter((t) => has(t.title, t.recordId, t.type)),
    events: events.filter((e) => has(e.id, e.title, e.kind, e.owner, e.area, e.status, e.product, e.batch, e.customer, e.material, e.supplier)),
    documents: documents.filter((d) => has(d.id, d.title, d.type, d.owner, d.area, d.status, ...d.linkedRecords)),
  }
}
