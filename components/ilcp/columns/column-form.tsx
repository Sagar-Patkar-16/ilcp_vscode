'use client'

import { OpsForm, type FormSectionDef } from '@/components/ilcp/ops/ops-form'
import { Detail, SectionCard } from '@/components/ilcp/ops/ops-shared'
import { ColumnSubnav } from '@/components/ilcp/columns/column-ui'
import { COLUMN_MANUFACTURERS, COLUMN_TYPES, METHODS, getColumn } from '@/lib/column-data'

const sections: FormSectionDef[] = [
  {
    title: 'Column identification',
    fields: [
      { key: 'serialNumber', label: 'Serial number', required: true, placeholder: 'e.g. CC18-2309-55172' },
      { key: 'type', label: 'Column type', type: 'select', options: COLUMN_TYPES, required: true },
      { key: 'manufacturer', label: 'Manufacturer', type: 'select', options: COLUMN_MANUFACTURERS, required: true },
      { key: 'chemistry', label: 'Stationary phase / chemistry', required: true, placeholder: 'e.g. C18 (end-capped)' },
      { key: 'partNumber', label: 'Part / catalogue number', proposed: true },
      { key: 'lot', label: 'Packing lot number', proposed: true },
    ],
  },
  {
    title: 'Dimensions & specifications',
    fields: [
      { key: 'dimensions', label: 'Dimensions (L × ID)', required: true, placeholder: 'e.g. 150 × 4.6 mm' },
      { key: 'particleSize', label: 'Particle size / film', required: true, placeholder: 'e.g. 5 µm' },
      { key: 'maxPressure', label: 'Max pressure (bar)', type: 'number', proposed: true },
      { key: 'phRange', label: 'pH range', proposed: true, placeholder: 'e.g. 2–8' },
    ],
  },
  {
    title: 'Dates & usage tracking',
    description: 'Injection and usage-hour tracking start from zero for new columns.',
    fields: [
      { key: 'purchaseDate', label: 'Purchase date', type: 'date', required: true },
      { key: 'expiryDate', label: 'Expiry date', type: 'date', required: true },
      { key: 'injectionCount', label: 'Starting injection count', type: 'number', required: true },
      { key: 'usageHours', label: 'Starting usage hours', type: 'number', required: true },
      { key: 'injectionLimit', label: 'Injection limit', type: 'number', proposed: true, description: 'Used for the column-life indicator.' },
    ],
  },
  {
    title: 'Method linkage',
    fields: [
      { key: 'method', label: 'Primary method', type: 'select', options: METHODS.map((m) => `${m.id} · ${m.title}`), required: true, wide: true },
      { key: 'instrument', label: 'Mounted on instrument', proposed: true, placeholder: 'e.g. EQ-HPLC-007' },
      { key: 'custodian', label: 'Column custodian', proposed: true },
      { key: 'location', label: 'Storage location', proposed: true, wide: true },
    ],
  },
]

export function ColumnForm({ id }: { id?: string }) {
  const c = id ? getColumn(id) : undefined
  const initial: Record<string, string> = c
    ? {
        serialNumber: c.serialNumber,
        type: c.type,
        manufacturer: c.manufacturer,
        chemistry: c.chemistry,
        partNumber: c.partNumber,
        dimensions: c.dimensions,
        particleSize: c.particleSize,
        purchaseDate: c.purchaseDate,
        expiryDate: c.expiryDate,
        injectionCount: String(c.injectionCount),
        usageHours: String(c.usageHours),
        injectionLimit: String(c.injectionLimit),
        method: (() => {
          const m = METHODS.find((x) => x.id === (c.methods.find((l) => l.primary) ?? c.methods[0])?.id)
          return m ? `${m.id} · ${m.title}` : ''
        })(),
        instrument: c.instrumentId ?? '',
        custodian: c.custodian,
        location: c.location,
      }
    : { injectionCount: '0', usageHours: '0', purchaseDate: '2026-10-13' }
  return (
    <OpsForm
      breadcrumbs={[{ label: 'Column management', href: '/columns' }, ...(c ? [{ label: c.id, href: `/columns/${c.id}` }, { label: 'Edit' }] : [{ label: 'Register column' }])]}
      eyebrow="Laboratory resources"
      title={c ? `Edit ${c.id}` : 'Register column'}
      description="Capture identification, specifications, expiry, usage tracking and method linkage."
      subnav={<ColumnSubnav />}
      sections={sections}
      initial={initial}
      cancelHref={c ? `/columns/${c.id}` : '/columns'}
      submitLabel={c ? 'Save changes' : 'Register column'}
      successHref={c ? `/columns/${c.id}` : '/columns/COL-UP-0042?tab=qualification'}
      aside={(v) => (
        <SectionCard title="Registration summary" description="Next step after registration: initial qualification.">
          <dl className="grid gap-3">
            <Detail label="Column ID">{c?.id ?? 'Assigned on save'}</Detail>
            <Detail label="Type">{v.type || '—'}</Detail>
            <Detail label="Chemistry">{v.chemistry || '—'}</Detail>
            <Detail label="Dimensions">{[v.dimensions, v.particleSize].filter(Boolean).join(', ') || '—'}</Detail>
            <Detail label="Primary method">{v.method || '—'}</Detail>
            <Detail label="Initial status">{c ? c.status : 'Registered → Qualification'}</Detail>
          </dl>
        </SectionCard>
      )}
    />
  )
}
