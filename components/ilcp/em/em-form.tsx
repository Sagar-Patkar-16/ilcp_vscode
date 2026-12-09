'use client'

import { OpsForm, type FormSectionDef } from '@/components/ilcp/ops/ops-form'
import { Detail, SectionCard } from '@/components/ilcp/ops/ops-shared'
import { EmSubnav, GradeChip, ThresholdBar } from '@/components/ilcp/em/em-ui'
import { points } from '@/lib/em-data'

const pointOptions = points.map((p) => `${p.id} · ${p.location}`)

const sections: FormSectionDef[] = [
  {
    title: 'Monitoring point',
    fields: [
      { key: 'point', label: 'Location / monitoring point', type: 'select', options: pointOptions, required: true, wide: true },
      { key: 'date', label: 'Monitoring date', type: 'date', required: true },
      { key: 'sampleRef', label: 'Sample reference', required: true, placeholder: 'e.g. CP-GR3-261013-01' },
    ],
  },
  {
    title: 'Sampling',
    description: 'Not specified in the reference.',
    proposed: true,
    fields: [
      { key: 'sampledBy', label: 'Sampled by' },
      { key: 'shift', label: 'Shift', type: 'select', options: ['Shift A', 'Shift B', 'Shift C', 'Continuous'] },
      { key: 'incubation', label: 'Media and incubation', placeholder: 'e.g. TSA · 30–35 °C · 5 d', wide: true },
    ],
  },
  {
    title: 'Result',
    fields: [
      { key: 'result', label: 'Result', placeholder: 'Leave blank while incubating' },
      { key: 'relatedAction', label: 'Related action', placeholder: 'e.g. DEV or CAPA reference' },
      { key: 'notes', label: 'Observations', type: 'textarea', wide: true },
    ],
  },
]

export function EmForm() {
  return (
    <OpsForm
      breadcrumbs={[{ label: 'Environmental monitoring', href: '/environmental-monitoring' }, { label: 'Create record' }]}
      eyebrow="Environmental monitoring"
      title="Create monitoring record"
      description="Log a sample against a monitoring point. Enter the result once incubation is complete."
      subnav={<EmSubnav />}
      sections={sections}
      cancelHref="/environmental-monitoring"
      submitLabel="Monitoring record created"
      successHref="/environmental-monitoring/register"
      aside={(v) => {
        const point = points.find((p) => v.point?.startsWith(p.id))
        const result = v.result && !Number.isNaN(Number(v.result)) ? Number(v.result) : null
        return (
          <SectionCard title="Limits preview" description="Levels configured for the selected point.">
            {point ? (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm">{point.sampleType}</span>
                  <GradeChip grade={point.grade} />
                </div>
                <ThresholdBar point={point} result={result} />
                <dl className="grid grid-cols-2 gap-3">
                  <Detail label="Alert level">{`${point.alertLevel.toLocaleString('en-GB')} ${point.unit}`}</Detail>
                  <Detail label="Action level">{`${point.actionLevel.toLocaleString('en-GB')} ${point.unit}`}</Detail>
                </dl>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Select a monitoring point to see its alert and action levels.</p>
            )}
          </SectionCard>
        )
      }}
    />
  )
}
