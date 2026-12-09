'use client'

import { OpsForm, type FormSectionDef } from '@/components/ilcp/ops/ops-form'
import { Detail, SectionCard } from '@/components/ilcp/ops/ops-shared'
import { AssetSubnav } from '@/components/ilcp/assets/asset-ui'
import { ASSET_CATEGORIES, ASSET_QUAL_STATUSES, CAL_FREQUENCIES, PM_FREQUENCIES, getAsset } from '@/lib/asset-data'

const sections: FormSectionDef[] = [
  {
    title: 'Equipment details',
    fields: [
      { key: 'name', label: 'Equipment name', required: true, wide: true, placeholder: 'e.g. HPLC system with DAD' },
      { key: 'category', label: 'Category', type: 'select', options: ASSET_CATEGORIES, required: true },
      { key: 'manufacturer', label: 'Manufacturer', required: true },
      { key: 'model', label: 'Model', required: true },
      { key: 'serialNumber', label: 'Serial number', required: true },
      { key: 'location', label: 'Location', required: true, placeholder: 'e.g. QC Lab 1 · Bench 3' },
      { key: 'owner', label: 'Equipment owner', required: true },
    ],
  },
  {
    title: 'Procurement record',
    fields: [
      { key: 'poNumber', label: 'Purchase order no.', required: true },
      { key: 'procurementDate', label: 'Procurement date', type: 'date', required: true },
      { key: 'supplier', label: 'Supplier', required: true, wide: true },
      { key: 'cost', label: 'Purchase cost', proposed: true },
      { key: 'warrantyUntil', label: 'Warranty until', type: 'date', proposed: true },
    ],
  },
  {
    title: 'Installation & qualification',
    fields: [
      { key: 'installationDate', label: 'Installation date', type: 'date', description: 'Leave blank until the equipment is installed.' },
      { key: 'installedBy', label: 'Installed by', proposed: true },
      { key: 'qualificationStatus', label: 'Qualification status', type: 'select', options: ASSET_QUAL_STATUSES, required: true },
      { key: 'requalificationDue', label: 'Periodic requalification due', type: 'date', proposed: true },
    ],
  },
  {
    title: 'Calibration & maintenance',
    fields: [
      { key: 'calibrationFrequency', label: 'Calibration frequency', type: 'select', options: CAL_FREQUENCIES, proposed: true },
      { key: 'calibrationDue', label: 'Calibration due date', type: 'date', required: true },
      { key: 'maintenanceFrequency', label: 'PM frequency', type: 'select', options: PM_FREQUENCIES, proposed: true },
      { key: 'maintenanceDue', label: 'Maintenance due date', type: 'date', required: true },
    ],
  },
  {
    title: 'AMC details',
    description: 'Annual maintenance contract, if one is in place.',
    fields: [
      { key: 'amcProvider', label: 'AMC provider' },
      { key: 'amcContract', label: 'Contract no.' },
      { key: 'amcStart', label: 'Contract start', type: 'date' },
      { key: 'amcEnd', label: 'Contract end', type: 'date' },
      { key: 'amcType', label: 'Coverage', type: 'select', options: ['Comprehensive', 'Non-comprehensive'], proposed: true },
      { key: 'amcVisits', label: 'PM visits per year', type: 'number', proposed: true },
    ],
  },
]

export function AssetForm({ id }: { id?: string }) {
  const a = id ? getAsset(id) : undefined
  const initial: Record<string, string> = a
    ? {
        name: a.name,
        category: a.category,
        manufacturer: a.manufacturer,
        model: a.model,
        serialNumber: a.serialNumber,
        location: a.location,
        owner: a.owner,
        poNumber: a.procurement.poNumber,
        procurementDate: a.procurement.date,
        supplier: a.procurement.supplier,
        cost: a.procurement.cost,
        warrantyUntil: a.procurement.warrantyUntil ?? '',
        installationDate: a.installation?.date ?? '',
        installedBy: a.installation?.by ?? '',
        qualificationStatus: a.qualificationStatus,
        requalificationDue: a.requalificationDue ?? '',
        calibrationFrequency: a.calibrationFrequency ?? '',
        calibrationDue: a.calibrationDue ?? '',
        maintenanceFrequency: a.maintenanceFrequency ?? '',
        maintenanceDue: a.maintenanceDue ?? '',
        amcProvider: a.amc?.provider ?? '',
        amcContract: a.amc?.contractNo ?? '',
        amcStart: a.amc?.start ?? '',
        amcEnd: a.amc?.end ?? '',
        amcType: a.amc?.type ?? '',
        amcVisits: a.amc ? String(a.amc.visitsPerYear) : '',
      }
    : {}
  return (
    <OpsForm
      breadcrumbs={[{ label: 'Asset management', href: '/assets' }, ...(a ? [{ label: a.id, href: `/assets/${a.id}` }, { label: 'Edit' }] : [{ label: 'Register equipment' }])]}
      eyebrow="Laboratory resources"
      title={a ? `Edit ${a.id}` : 'Register equipment'}
      description="Record the procurement, installation, qualification, calibration and AMC details for a piece of laboratory equipment."
      subnav={<AssetSubnav />}
      sections={sections}
      initial={initial}
      cancelHref={a ? `/assets/${a.id}` : '/assets'}
      submitLabel={a ? 'Equipment updated' : 'Equipment registered'}
      successHref={a ? `/assets/${a.id}` : '/assets/register'}
      aside={(values) => (
        <SectionCard title="Asset summary">
          <dl className="grid gap-3">
            <Detail label="Asset ID">{a?.id ?? 'Assigned on save'}</Detail>
            <Detail label="Equipment">{values.name || '—'}</Detail>
            <Detail label="Make / model">{[values.manufacturer, values.model].filter(Boolean).join(' · ') || '—'}</Detail>
            <Detail label="Lifecycle status">{values.installationDate ? (values.qualificationStatus === 'Qualified' ? 'In service' : 'In qualification') : 'Procured'}</Detail>
          </dl>
          <p className="text-xs text-muted-foreground">Equipment cannot be used for GMP testing until IQ, OQ and PQ are approved by QA.</p>
        </SectionCard>
      )}
    />
  )
}
