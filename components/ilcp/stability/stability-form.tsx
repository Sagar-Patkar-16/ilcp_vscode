'use client'

import { OpsForm, type FormSectionDef } from '@/components/ilcp/ops/ops-form'
import { Detail, SectionCard } from '@/components/ilcp/ops/ops-shared'
import { StabilitySubnav } from '@/components/ilcp/stability/stability-ui'
import { STUDY_TYPES, addMonths } from '@/lib/stability-data'
import { formatDate } from '@/lib/format'

const TIME_POINT_SETS: Record<string, number[]> = {
  'Long-term (0, 3, 6, 9, 12, 18, 24, 36M)': [0, 3, 6, 9, 12, 18, 24, 36],
  'Intermediate (0, 3, 6, 12M)': [0, 3, 6, 12],
  'Accelerated (0, 1, 2, 3, 6M)': [0, 1, 2, 3, 6],
}

const sections: FormSectionDef[] = [
  {
    title: 'Product and batch',
    fields: [
      { key: 'product', label: 'Product', required: true },
      { key: 'batch', label: 'Batch', required: true },
      { key: 'packaging', label: 'Container closure', wide: true },
    ],
  },
  {
    title: 'Study design',
    fields: [
      { key: 'studyType', label: 'Study type', type: 'select', options: STUDY_TYPES, required: true },
      { key: 'condition', label: 'Storage condition', type: 'select', options: ['25 °C / 60 %RH', '30 °C / 65 %RH', '30 °C / 75 %RH', '40 °C / 75 %RH', '5 °C ± 3 °C', 'ICH Q1B Option 2'], required: true },
      { key: 'timePoints', label: 'Time points', type: 'select', options: Object.keys(TIME_POINT_SETS), required: true, wide: true },
      { key: 'startDate', label: 'Study start (T0)', type: 'date', required: true },
      { key: 'owner', label: 'Study owner', required: true },
    ],
  },
  {
    title: 'Testing and storage',
    description: 'Not specified in the reference.',
    proposed: true,
    fields: [
      { key: 'tests', label: 'Tests per pull', placeholder: 'e.g. Assay, Related substances, Dissolution', wide: true },
      { key: 'chamber', label: 'Chamber', placeholder: 'e.g. SC-03' },
      { key: 'units', label: 'Units per pull', placeholder: 'e.g. 60' },
    ],
  },
]

export function StabilityForm() {
  return (
    <OpsForm
      breadcrumbs={[{ label: 'Stability', href: '/stability' }, { label: 'Create protocol' }]}
      eyebrow="Stability"
      title="Create stability protocol"
      description="Define the study design. Pull dates are scheduled from the start date and the selected time points."
      subnav={<StabilitySubnav />}
      sections={sections}
      cancelHref="/stability"
      submitLabel="Protocol saved as draft"
      successHref="/stability/protocols"
      aside={(v) => {
        const months = TIME_POINT_SETS[v.timePoints ?? '']
        return (
          <SectionCard title="Scheduled pulls" description="Preview from start date and time points.">
            {months && v.startDate ? (
              <ol className="flex flex-col divide-y">
                {months.map((mo) => (
                  <li key={mo} className="flex items-center justify-between py-1.5 text-sm">
                    <span className="font-mono text-xs">{`${mo}M`}</span>
                    <span className="tabular-nums text-muted-foreground">{formatDate(addMonths(v.startDate, mo))}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-muted-foreground">Choose time points and a start date to preview the schedule.</p>
            )}
            <dl className="grid gap-3 border-t pt-3">
              <Detail label="Condition">{v.condition || '—'}</Detail>
              <Detail label="Initial status">Draft</Detail>
            </dl>
          </SectionCard>
        )
      }}
    />
  )
}
