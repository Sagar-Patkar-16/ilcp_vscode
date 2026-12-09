export type LinkBasis = 'Recorded' | 'Illustrative'

export type RelatedRecord = { id: string; type: string; href: string; relation: string; basis: LinkBasis }

const ROUTES: [prefix: string, type: string, base: string][] = [
  ['DEV-', 'Deviation', '/quality/deviations'],
  ['CAPA-', 'CAPA', '/quality/capa'],
  ['CC-', 'Change control', '/quality/change-control'],
  ['NC-', 'Non-conformance', '/quality/non-conformance'],
  ['AUD-', 'Audit', '/audits'],
  ['SOP-', 'SOP', '/sop-issuance'],
  ['TRN-', 'Training', '/training'],
  ['SMP-', 'Sample', '/samples'],
  ['LIR-', 'Lab investigation', '/lab-investigations'],
  ['VEN-', 'Vendor', '/vendors'],
  ['INV-', 'Inventory item', '/inventory'],
  ['EQ-', 'Equipment', '/assets'],
]

function resolve(id: string) {
  const r = ROUTES.find(([p]) => id.startsWith(p))
  return r ? { type: r[1], href: `${r[2]}/${id}` } : undefined
}

/** [from, to, relation from→to, relation to→from, basis] — every ID exists in the module demo data. */
const LINKS: [string, string, string, string, LinkBasis][] = [
  ['AUD-26-009', 'NC-2026-0046', 'Finding FND-26-039 raised', 'Raised from audit finding FND-26-039', 'Recorded'],
  ['AUD-26-011', 'CAPA-2026-0056', 'Finding FND-26-036 → CAPA', 'Addresses audit finding FND-26-036', 'Recorded'],
  ['AUD-26-011', 'CAPA-2026-0057', 'Finding FND-26-037 → CAPA', 'Addresses audit finding FND-26-037', 'Recorded'],
  ['SOP-QA-001', 'TRN-26-030', 'Training on this SOP', 'Trains on SOP', 'Recorded'],
  ['SOP-PR-022', 'TRN-26-044', 'Training on this SOP', 'Trains on SOP', 'Recorded'],
  ['SOP-MB-007', 'TRN-26-039', 'Training on this SOP', 'Trains on SOP', 'Recorded'],
  ['VEN-0012', 'INV-CH-0104', 'Supplies', 'Supplied by', 'Recorded'],
  ['VEN-0012', 'INV-RG-0217', 'Supplies', 'Supplied by', 'Recorded'],
  ['VEN-0012', 'INV-CH-0088', 'Supplies', 'Supplied by', 'Recorded'],
  ['VEN-0021', 'INV-RS-0031', 'Supplies', 'Supplied by', 'Recorded'],
  ['VEN-0021', 'INV-RS-0044', 'Supplies', 'Supplied by', 'Recorded'],
  ['VEN-0018', 'INV-RG-0203', 'Supplies', 'Supplied by', 'Recorded'],
  ['VEN-0027', 'INV-CN-0412', 'Supplies', 'Supplied by', 'Recorded'],
  ['SMP-26-0148', 'LIR-26-041', 'Investigated in', 'Source sample', 'Illustrative'],
  ['LIR-26-041', 'DEV-2026-0142', 'Escalated to deviation', 'Originating lab investigation', 'Illustrative'],
  ['CC-2026-0039', 'SOP-QC-014', 'Affected SOP', 'Revised under change control', 'Illustrative'],
  ['CC-2026-0039', 'EQ-HPLC-007', 'Affected equipment', 'Affected by change control', 'Illustrative'],
]

export function relatedFor(recordId: string): RelatedRecord[] {
  const out: RelatedRecord[] = []
  for (const [a, b, ab, ba, basis] of LINKS) {
    const other = a === recordId ? { id: b, relation: ab } : b === recordId ? { id: a, relation: ba } : undefined
    const target = other && resolve(other.id)
    if (other && target) out.push({ id: other.id, relation: other.relation, basis, ...target })
  }
  return out
}
