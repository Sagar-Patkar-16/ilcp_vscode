'use client'

import { OpsForm, type FormSectionDef } from '@/components/ilcp/ops/ops-form'
import { Detail, SectionCard } from '@/components/ilcp/ops/ops-shared'
import { VendorSubnav } from '@/components/ilcp/vendors/vendor-ui'
import { CRITICALITY, VENDOR_CATEGORIES, getVendor } from '@/lib/vendor-data'

const sections: FormSectionDef[] = [
  {
    title: 'Vendor details',
    fields: [
      { key: 'name', label: 'Vendor name', required: true, wide: true, placeholder: 'Registered company name' },
      { key: 'category', label: 'Vendor category', type: 'select', options: VENDOR_CATEGORIES, required: true },
      { key: 'criticality', label: 'Criticality', type: 'select', options: CRITICALITY, required: true, description: 'Critical vendors require an audit before approval.' },
      { key: 'address', label: 'Address', type: 'textarea', required: true, wide: true },
    ],
  },
  {
    title: 'Contact details',
    fields: [
      { key: 'contactName', label: 'Contact person', required: true },
      { key: 'email', label: 'Email', type: 'email', required: true },
      { key: 'phone', label: 'Phone', required: true },
      { key: 'website', label: 'Website', proposed: true },
    ],
  },
  {
    title: 'Supply scope',
    fields: [
      { key: 'supplies', label: 'Materials / services supplied', type: 'textarea', required: true, wide: true, placeholder: 'One item per line, e.g. HPLC grade solvents' },
      { key: 'justification', label: 'Business justification', type: 'textarea', required: true, wide: true },
      { key: 'requestedBy', label: 'Requested by', required: true },
    ],
  },
  {
    title: 'Compliance information',
    proposed: true,
    description: 'Collected up front to speed up assessment.',
    fields: [
      { key: 'certifications', label: 'Certifications held', placeholder: 'e.g. ISO 9001:2015, ISO 17034', wide: true },
      { key: 'taxId', label: 'Tax / GST registration' },
      { key: 'licence', label: 'Manufacturing / trade licence no.' },
    ],
  },
]

export function VendorForm({ id }: { id?: string }) {
  const v = id ? getVendor(id) : undefined
  const initial: Record<string, string> = v
    ? {
        name: v.name,
        category: v.category,
        criticality: v.criticality,
        address: v.address,
        contactName: v.contactName,
        email: v.email,
        phone: v.phone,
        website: v.website ?? '',
        supplies: v.supplies.join('\n'),
        justification: v.justification,
        requestedBy: v.requestedBy,
        certifications: v.certifications.join(', '),
        taxId: v.taxId ?? '',
      }
    : {}
  return (
    <OpsForm
      breadcrumbs={[{ label: 'Vendor management', href: '/vendors' }, ...(v ? [{ label: v.id, href: `/vendors/${v.id}` }, { label: 'Edit' }] : [{ label: 'Vendor request' }])]}
      eyebrow="Laboratory resources"
      title={v ? `Edit ${v.name}` : 'New vendor request'}
      description="Raise a request to add a vendor. QA assesses and qualifies it before it can join the Approved Vendor List."
      subnav={<VendorSubnav />}
      sections={sections}
      initial={initial}
      cancelHref={v ? `/vendors/${v.id}` : '/vendors'}
      submitLabel={v ? 'Vendor updated' : 'Vendor request submitted'}
      successHref={v ? `/vendors/${v.id}` : '/vendors/register'}
      aside={(values) => (
        <SectionCard title="What happens next">
          <ol className="flex list-decimal flex-col gap-2 pl-4 text-sm text-muted-foreground">
            <li>QA sends the vendor questionnaire and runs the assessment.</li>
            <li>The qualification checklist is completed{values.criticality === 'Critical (GMP impact)' ? ', including a vendor audit' : ''}.</li>
            <li>QA approves and adds the vendor to the AVL.</li>
          </ol>
          <dl className="grid gap-3">
            <Detail label="Vendor">{values.name || '—'}</Detail>
            <Detail label="Category">{values.category || '—'}</Detail>
          </dl>
        </SectionCard>
      )}
    />
  )
}
