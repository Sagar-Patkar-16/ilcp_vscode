'use client'

import { OpsForm, type FormSectionDef } from '@/components/ilcp/ops/ops-form'
import { Detail, SectionCard } from '@/components/ilcp/ops/ops-shared'
import { LabSubnav } from '@/components/ilcp/lab/lab-ui'
import { INV_TYPES, INV_TYPE_INFO, type InvType } from '@/lib/lab-data'

const sections: FormSectionDef[] = [
  {
    title: 'Investigation type',
    fields: [
      { key: 'type', label: 'Investigation type', type: 'select', options: INV_TYPES, required: true },
      { key: 'owner', label: 'Investigation owner', required: true },
      { key: 'title', label: 'Short title', required: true, wide: true },
    ],
  },
  {
    title: 'Sample and test reference',
    fields: [
      { key: 'product', label: 'Product', required: true },
      { key: 'batch', label: 'Batch', required: true },
      { key: 'sampleRef', label: 'Sample / test reference', required: true },
      { key: 'test', label: 'Test', required: true },
      { key: 'method', label: 'Method', required: true, placeholder: 'e.g. QC-M-012 v6' },
      { key: 'specification', label: 'Specification', placeholder: 'Leave blank for OOE' },
      { key: 'observedResult', label: 'Observed result', required: true, wide: true },
    ],
  },
  {
    title: 'Initial assessment',
    description: 'First-pass review before the full investigation starts.',
    fields: [
      { key: 'initialAssessment', label: 'Initial assessment', type: 'textarea', required: true, wide: true, placeholder: 'Immediate checks performed and whether an obvious laboratory error was found.' },
      { key: 'dueOn', label: 'Target completion', type: 'date', required: true },
    ],
  },
  {
    title: 'Type-specific details',
    description: 'Not specified in the reference. Shown for the selected type.',
    proposed: true,
    fields: [
      { key: 'phase', label: 'OOS phase', type: 'select', options: ['Phase I', 'Phase II', 'Phase III'] },
      { key: 'trendLimit', label: 'OOT trend limit', placeholder: 'e.g. ≤ 0.30 %' },
      { key: 'expected', label: 'OOE expected range' },
      { key: 'category', label: 'Deviation category', type: 'select', options: ['Equipment', 'Method', 'Analyst', 'Material', 'Environment'] },
    ],
  },
]

export function LabForm() {
  return (
    <OpsForm
      breadcrumbs={[{ label: 'Laboratory investigations', href: '/lab-investigations' }, { label: 'New investigation' }]}
      eyebrow="Laboratory investigations"
      title="New investigation"
      description="Raise an OOS, OOT, OOE or laboratory deviation investigation and record the initial assessment."
      subnav={<LabSubnav />}
      sections={sections}
      cancelHref="/lab-investigations"
      submitLabel="Investigation raised"
      successHref="/lab-investigations/register"
      aside={(v) => (
        <SectionCard title="Summary">
          <dl className="grid gap-3">
            <Detail label="Investigation ID">Assigned on save</Detail>
            <Detail label="Type">{v.type ? `${v.type} · ${INV_TYPE_INFO[v.type as InvType].name}` : '—'}</Detail>
            <Detail label="Owner">{v.owner || '—'}</Detail>
            <Detail label="Initial stage">Initial assessment</Detail>
          </dl>
          {v.type && <p className="text-xs text-muted-foreground">{INV_TYPE_INFO[v.type as InvType].description}</p>}
        </SectionCard>
      )}
    />
  )
}
