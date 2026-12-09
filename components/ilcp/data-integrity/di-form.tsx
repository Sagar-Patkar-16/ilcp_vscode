'use client'

import { OpsForm, type FormSectionDef } from '@/components/ilcp/ops/ops-form'
import { Detail, SectionCard } from '@/components/ilcp/ops/ops-shared'
import { DiSubnav } from '@/components/ilcp/data-integrity/di-ui'
import { ALCOA, REVIEW_STATUSES, REVIEW_TYPES, RISK_LEVELS, systems } from '@/lib/di-data'

const sections: FormSectionDef[] = [
  {
    title: 'Review scope',
    fields: [
      { key: 'type', label: 'Review type', type: 'select', options: REVIEW_TYPES, required: true },
      { key: 'system', label: 'System', type: 'select', options: systems.map((x) => x.name), required: true },
      { key: 'recordRef', label: 'Record reference', required: true, wide: true, placeholder: 'e.g. SEQ-2026-0930 · Assay batch B2412' },
    ],
  },
  {
    title: 'Observed activity',
    description: 'Illustrative fields describing the event or record under review.',
    proposed: true,
    fields: [
      { key: 'activity', label: 'Activity / event', required: true, wide: true },
      { key: 'user', label: 'User or account', required: true },
      { key: 'timestamp', label: 'Event date', type: 'date', required: true },
      { key: 'principle', label: 'ALCOA+ principle affected', type: 'select', options: ALCOA },
    ],
  },
  {
    title: 'Review outcome',
    fields: [
      { key: 'risk', label: 'Risk level', type: 'select', options: RISK_LEVELS, required: true },
      { key: 'status', label: 'Review status', type: 'select', options: REVIEW_STATUSES, required: true },
      { key: 'reviewer', label: 'Reviewer', required: true },
      { key: 'observations', label: 'Observations', type: 'textarea', required: true, wide: true, placeholder: 'What was reviewed, what was found and whether it is acceptable.' },
    ],
  },
]

export function DiForm() {
  return (
    <OpsForm
      breadcrumbs={[{ label: 'Data integrity', href: '/data-integrity' }, { label: 'Log review' }]}
      eyebrow="Data integrity"
      title="Log data integrity review"
      description="Record an audit trail, user access or electronic record review. Choosing 'Finding raised' opens a finding for remediation."
      subnav={<DiSubnav />}
      sections={sections}
      cancelHref="/data-integrity"
      submitLabel="Review logged"
      successHref="/data-integrity/audit-trail"
      aside={(v) => (
        <SectionCard title="Review summary">
          <dl className="grid gap-3">
            <Detail label="Review ID">Assigned on save</Detail>
            <Detail label="Type">{v.type || '—'}</Detail>
            <Detail label="System">{v.system || '—'}</Detail>
            <Detail label="Outcome">{v.status || '—'}</Detail>
          </dl>
          <p className="text-xs text-muted-foreground">High-risk observations require QA review within 2 working days.</p>
        </SectionCard>
      )}
    />
  )
}
