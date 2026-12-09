'use client'

import { OpsForm, type FormSectionDef } from '@/components/ilcp/ops/ops-form'
import { Detail, SectionCard } from '@/components/ilcp/ops/ops-shared'
import { CsvSubnav } from '@/components/ilcp/csv/csv-ui'
import { CSV_DELIVERABLES, GAMP_CATEGORIES, GXP_IMPACT } from '@/lib/csv-data'

const sections: FormSectionDef[] = [
  {
    title: 'System identification',
    fields: [
      { key: 'systemName', label: 'System name', required: true, wide: true, placeholder: 'e.g. LabWare LIMS' },
      { key: 'version', label: 'Version / release', required: true },
      { key: 'supplier', label: 'Supplier', required: true },
      { key: 'gampCategory', label: 'GAMP 5 category', type: 'select', options: GAMP_CATEGORIES, required: true },
      { key: 'gxpImpact', label: 'GxP impact', type: 'select', options: GXP_IMPACT, required: true },
      { key: 'department', label: 'Business area', proposed: true },
    ],
  },
  {
    title: 'Ownership',
    fields: [
      { key: 'owner', label: 'System owner', required: true },
      { key: 'validationLead', label: 'Validation lead', required: true },
      { key: 'qaReviewer', label: 'QA reviewer / approver', required: true },
      { key: 'changeControlId', label: 'Linked change control', placeholder: 'e.g. CC-2026-0034', proposed: true },
    ],
  },
  {
    title: 'Scope & schedule',
    fields: [
      { key: 'scope', label: 'Validation scope', type: 'textarea', required: true, wide: true, placeholder: 'Functions, interfaces and data in scope of this validation.' },
      { key: 'startDate', label: 'Start date', type: 'date', required: true },
      { key: 'targetDate', label: 'Target go-live date', type: 'date', required: true },
      { key: 'periodicReview', label: 'Periodic review frequency', type: 'select', options: ['12 months', '24 months', '36 months'], proposed: true },
    ],
  },
]

export function CsvForm() {
  return (
    <OpsForm
      breadcrumbs={[{ label: 'Computer system validation', href: '/csv' }, { label: 'Create project' }]}
      eyebrow="Advanced modules"
      title="Create validation project"
      description="Register a computerised system for validation. The deliverable set is generated from the GAMP category."
      subnav={<CsvSubnav />}
      sections={sections}
      cancelHref="/csv"
      submitLabel="Validation project created"
      successHref="/csv/register"
      aside={(values) => (
        <SectionCard title="Project summary">
          <dl className="grid gap-3">
            <Detail label="Project ID">Assigned on save</Detail>
            <Detail label="System">{[values.systemName, values.version && `v${values.version}`].filter(Boolean).join(' ') || '—'}</Detail>
            <Detail label="Initial status">Planning</Detail>
          </dl>
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-muted-foreground">Deliverables to be created</span>
            <ul className="flex flex-wrap gap-1">
              {CSV_DELIVERABLES.filter((d) => !(values.gampCategory?.startsWith('Category 3') && (d === 'FS' || d === 'DS'))).map((d) => (
                <li key={d} className="rounded border px-1.5 py-px text-xs">
                  {d}
                </li>
              ))}
            </ul>
          </div>
          <p className="text-xs text-muted-foreground">Category 3 systems skip the FS and DS. The system cannot be used for GxP work until QA approves the validation report.</p>
        </SectionCard>
      )}
    />
  )
}
