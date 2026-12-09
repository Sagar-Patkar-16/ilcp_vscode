'use client'

import { OpsForm, type FormSectionDef } from '@/components/ilcp/ops/ops-form'
import { Detail, SectionCard } from '@/components/ilcp/ops/ops-shared'
import { InventorySubnav } from '@/components/ilcp/inventory/inventory-ui'
import { INVENTORY_CATEGORIES, INVENTORY_UNITS, INVENTORY_VENDORS, STORAGE_CONDITIONS, getMaterial } from '@/lib/inventory-data'

const sections: FormSectionDef[] = [
  {
    title: 'Material identification',
    fields: [
      { key: 'name', label: 'Material name', required: true, wide: true, placeholder: 'e.g. Methanol, HPLC grade' },
      { key: 'category', label: 'Material category', type: 'select', options: INVENTORY_CATEGORIES, required: true },
      { key: 'grade', label: 'Grade', proposed: true, placeholder: 'e.g. AR, HPLC, USP RS' },
      { key: 'casNumber', label: 'CAS number', proposed: true, placeholder: 'e.g. 67-56-1' },
      { key: 'catalogNumber', label: 'Catalogue number', proposed: true },
      { key: 'hazard', label: 'Hazard classification', proposed: true, placeholder: 'e.g. Flammable, Toxic' },
    ],
  },
  {
    title: 'Quantity, batch & expiry',
    fields: [
      { key: 'quantity', label: 'Quantity', type: 'number', required: true },
      { key: 'unit', label: 'Unit', type: 'select', options: INVENTORY_UNITS, required: true },
      { key: 'batch', label: 'Batch / lot number', required: true },
      { key: 'expiryDate', label: 'Expiry date', type: 'date', required: true },
      { key: 'reorderLevel', label: 'Reorder level', type: 'number', required: true, description: 'Low-stock alert triggers below this quantity.' },
      { key: 'reorderQuantity', label: 'Reorder quantity', type: 'number', proposed: true },
    ],
  },
  {
    title: 'Vendor & storage',
    fields: [
      { key: 'vendor', label: 'Vendor', type: 'select', options: INVENTORY_VENDORS.map((v) => `${v.id} · ${v.name}`), required: true, wide: true, description: 'Only vendors on the Approved Vendor List can be selected.' },
      { key: 'location', label: 'Storage location', required: true, placeholder: 'e.g. QC Lab 2 · Solvent store FC-01' },
      { key: 'storage', label: 'Storage condition', type: 'select', options: STORAGE_CONDITIONS, required: true },
      { key: 'owner', label: 'Material owner', proposed: true },
    ],
  },
]

export function InventoryForm({ id }: { id?: string }) {
  const m = id ? getMaterial(id) : undefined
  const initial: Record<string, string> = m
    ? {
        name: m.name,
        category: m.category,
        grade: m.grade,
        casNumber: m.casNumber ?? '',
        catalogNumber: m.catalogNumber,
        hazard: m.hazard ?? '',
        quantity: String(m.quantity),
        unit: m.unit,
        batch: m.batch,
        expiryDate: m.expiryDate,
        reorderLevel: String(m.reorderLevel),
        reorderQuantity: String(m.reorderQuantity),
        vendor: `${m.vendorId} · ${m.vendorName}`,
        location: m.location,
        storage: m.storage,
        owner: m.owner,
      }
    : {}
  return (
    <OpsForm
      breadcrumbs={[{ label: 'Inventory management', href: '/inventory' }, ...(m ? [{ label: m.id, href: `/inventory/${m.id}` }, { label: 'Edit' }] : [{ label: 'Add material' }])]}
      eyebrow="Laboratory resources"
      title={m ? `Edit ${m.id}` : 'Add material'}
      description="Create the material master record. Stock enters inventory through a goods receipt."
      subnav={<InventorySubnav />}
      sections={sections}
      initial={initial}
      cancelHref={m ? `/inventory/${m.id}` : '/inventory'}
      submitLabel={m ? 'Save changes' : 'Add material'}
      successHref={m ? `/inventory/${m.id}` : '/inventory/INV-RS-0044?tab=receipts'}
      aside={(v) => (
        <SectionCard title="Material summary" description="Next step: record the goods receipt.">
          <dl className="grid gap-3">
            <Detail label="Material ID">{m?.id ?? 'Assigned on save'}</Detail>
            <Detail label="Category">{v.category || '—'}</Detail>
            <Detail label="Quantity">{v.quantity ? `${v.quantity} ${v.unit ?? ''}` : '—'}</Detail>
            <Detail label="Reorder level">{v.reorderLevel || '—'}</Detail>
            <Detail label="Vendor">{v.vendor || '—'}</Detail>
            <Detail label="Storage">{v.storage || '—'}</Detail>
          </dl>
        </SectionCard>
      )}
    />
  )
}
