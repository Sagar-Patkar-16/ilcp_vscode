'use client'

import { Chips, LimsHeader, MasterTable, Mono, Pill, SectionTabs, type FormFieldDef } from '@/components/ilcp/samples/lims-kit'
import { SectionCard } from '@/components/ilcp/samples/sample-shared'
import { MasterSampleList } from '@/components/ilcp/samples/master-sample-list'
import { useMasterStore } from '@/lib/master-sample-store'
import { DataTable } from '@/components/ilcp/data-table'
import { formatDateTime } from '@/lib/format'
import { SAMPLE_TYPES } from '@/lib/sample-data'
import {
  COMM_PREFERENCES,
  MASTER_STATUSES,
  SPECIFICATION_IDS,
  TAX_TYPES,
  TEST_CATEGORIES,
  businessAssociates,
  contacts,
  currencies,
  emailLog,
  groupName,
  groups,
  materialLabel,
  productMaterials,
  sampleTypeMasters,
  serviceProviders,
  taxes,
  testMasters,
} from '@/lib/lims-data'

const status: FormFieldDef = { key: 'status', label: 'Status', type: 'select', options: MASTER_STATUSES, required: true }
const materialOptions = productMaterials.map((p) => ({ value: p.code, label: `${p.name} (${p.code})`, hint: p.specificationId }))
const groupOptions = groups.map((g) => ({ value: g.id, label: g.name, hint: g.id }))
const associateOptions = businessAssociates.map((b) => ({ value: b.name, label: b.name, hint: b.id }))

function Materials() {
  return (
    <>
      <MasterTable
        title="Product materials"
        description="Materials that samples are registered against, with their governing specification and group."
        caption="Product material master"
        rows={productMaterials}
        getRowId={(r) => r.code}
        searchText={(r) => `${r.code} ${r.name} ${r.category} ${r.specificationId}`}
        addLabel="New product material"
        fields={[
          { key: 'code', label: 'Material code', required: true },
          { key: 'name', label: 'Material name', required: true },
          { key: 'category', label: 'Category', type: 'select', options: ['API', 'Excipient', 'Finished product', 'Packaging', 'Utility', 'Environment'], required: true },
          { key: 'defaultSampleType', label: 'Default sample type', type: 'select', options: SAMPLE_TYPES, required: true },
          { key: 'specificationId', label: 'Specification ID', type: 'search', options: SPECIFICATION_IDS, required: true },
          { key: 'groupId', label: 'Group name', type: 'search', options: groupOptions },
          status,
        ]}
        toRecord={(r) => ({ ...r })}
        columns={[
          { id: 'code', header: 'Code', cell: (r) => <Mono>{r.code}</Mono>, sortValue: (r) => r.code },
          { id: 'name', header: 'Product material', cell: (r) => <span className="font-medium text-foreground">{r.name}</span> },
          { id: 'category', header: 'Category', cell: (r) => r.category },
          { id: 'type', header: 'Default sample type', cell: (r) => r.defaultSampleType },
          { id: 'spec', header: 'Specification ID', cell: (r) => <Mono>{r.specificationId}</Mono> },
          { id: 'group', header: 'Group', cell: (r) => groupName(r.groupId) },
          { id: 'status', header: 'Status', cell: (r) => <Pill value={r.status} /> },
        ]}
      />
      <MasterTable
        title="Sample types"
        description="Sample type master used by registration, test applicability and retention."
        caption="Sample type master"
        rows={sampleTypeMasters}
        getRowId={(r) => r.code}
        searchText={(r) => `${r.code} ${r.name} ${r.description}`}
        addLabel="New sample type"
        fields={[
          { key: 'code', label: 'Type code', required: true },
          { key: 'name', label: 'Sample type', required: true },
          { key: 'defaultCategory', label: 'Default test category', type: 'select', options: TEST_CATEGORIES },
          { key: 'retentionMonths', label: 'Retention (months)', type: 'number' },
          { key: 'description', label: 'Description', type: 'textarea' },
          status,
        ]}
        toRecord={(r) => ({ ...r, retentionMonths: String(r.retentionMonths) })}
        columns={[
          { id: 'code', header: 'Code', cell: (r) => <Mono>{r.code}</Mono> },
          { id: 'name', header: 'Sample type', cell: (r) => <span className="font-medium text-foreground">{r.name}</span> },
          { id: 'desc', header: 'Description', cell: (r) => <span className="text-muted-foreground">{r.description}</span>, className: 'min-w-64' },
          { id: 'cat', header: 'Default category', cell: (r) => r.defaultCategory },
          { id: 'ret', header: 'Retention', cell: (r) => `${r.retentionMonths} mo` },
          { id: 'tests', header: 'Applicable tests', cell: (r) => <span className="tabular-nums">{testMasters.filter((t) => t.sampleTypes.includes(r.name)).length}</span> },
          { id: 'status', header: 'Status', cell: (r) => <Pill value={r.status} /> },
        ]}
      />
    </>
  )
}

function Groups() {
  return (
    <MasterTable
      title="Group master"
      description="Groups organise product materials and sample types for planning, reporting and COA templates."
      caption="Group master"
      rows={groups}
      getRowId={(r) => r.id}
      searchText={(r) => `${r.id} ${r.name} ${r.description}`}
      addLabel="New group"
      fields={[
        { key: 'id', label: 'Group ID', required: true },
        { key: 'name', label: 'Group name', required: true },
        { key: 'description', label: 'Group description', type: 'textarea' },
        { key: 'materials', label: 'Associated product materials', wide: true, placeholder: 'Comma-separated material codes' },
        { key: 'sampleTypes', label: 'Associated sample types', wide: true, placeholder: 'Comma-separated sample types' },
        status,
      ]}
      toRecord={(r) => ({ ...r, materials: r.materials.join(', '), sampleTypes: r.sampleTypes.join(', ') })}
      columns={[
        { id: 'id', header: 'Group ID', cell: (r) => <Mono>{r.id}</Mono> },
        { id: 'name', header: 'Group name', cell: (r) => <span className="font-medium text-foreground">{r.name}</span> },
        { id: 'desc', header: 'Description', cell: (r) => <span className="text-muted-foreground">{r.description}</span>, className: 'min-w-56' },
        { id: 'materials', header: 'Product materials', cell: (r) => <Chips items={r.materials.map(materialLabel)} /> },
        { id: 'types', header: 'Sample types', cell: (r) => <Chips items={r.sampleTypes} /> },
        { id: 'status', header: 'Status', cell: (r) => <Pill value={r.status} /> },
      ]}
    />
  )
}

function CurrencyTax() {
  return (
    <>
      <MasterTable
        title="Currency registration"
        description="Currencies available on costing, quotations and purchase orders. Exchange rate is to INR and optional."
        caption="Currency master"
        rows={currencies}
        getRowId={(r) => r.code}
        searchText={(r) => `${r.code} ${r.name}`}
        addLabel="New currency"
        fields={[
          { key: 'code', label: 'Currency code', required: true, placeholder: 'e.g. USD' },
          { key: 'name', label: 'Currency name', required: true },
          { key: 'symbol', label: 'Currency symbol', required: true },
          { key: 'exchangeRate', label: 'Exchange rate to INR (optional)', type: 'number' },
          status,
        ]}
        toRecord={(r) => ({ ...r, exchangeRate: r.exchangeRate ? String(r.exchangeRate) : '' })}
        columns={[
          { id: 'code', header: 'Code', cell: (r) => <Mono>{r.code}</Mono> },
          { id: 'name', header: 'Currency name', cell: (r) => <span className="font-medium text-foreground">{r.name}</span> },
          { id: 'symbol', header: 'Symbol', cell: (r) => r.symbol },
          { id: 'rate', header: 'Exchange rate (INR)', cell: (r) => <span className="tabular-nums">{r.exchangeRate ?? '—'}</span> },
          { id: 'status', header: 'Status', cell: (r) => <Pill value={r.status} /> },
        ]}
      />
      <MasterTable
        title="Tax registration"
        description="Tax rates applied to costing, quotations and purchase orders. CGST + SGST apply intra-state; IGST applies inter-state."
        caption="Tax master"
        rows={taxes}
        getRowId={(r) => r.name}
        searchText={(r) => `${r.name} ${r.type} ${r.region} ${r.registrationNumber}`}
        addLabel="New tax"
        fields={[
          { key: 'name', label: 'Tax name', required: true },
          { key: 'type', label: 'Tax type', type: 'select', options: TAX_TYPES, required: true },
          { key: 'registrationNumber', label: 'Tax registration number', required: true },
          { key: 'rate', label: 'Tax percentage / rate', type: 'number', required: true },
          { key: 'region', label: 'Applicable state / region' },
          status,
        ]}
        toRecord={(r) => ({ ...r, rate: String(r.rate) })}
        columns={[
          { id: 'name', header: 'Tax name', cell: (r) => <span className="font-medium text-foreground">{r.name}</span> },
          { id: 'type', header: 'Type', cell: (r) => r.type },
          { id: 'reg', header: 'Registration no.', cell: (r) => <Mono>{r.registrationNumber}</Mono> },
          { id: 'rate', header: 'Rate', cell: (r) => <span className="tabular-nums">{r.rate}%</span> },
          { id: 'region', header: 'State / region', cell: (r) => r.region },
          { id: 'status', header: 'Status', cell: (r) => <Pill value={r.status} /> },
        ]}
      />
    </>
  )
}

function Contacts() {
  return (
    <>
      <MasterTable
        title="Contact persons"
        description="Contacts at business associates who receive sample, quotation and purchase order communication."
        caption="Contact persons"
        rows={contacts}
        getRowId={(r) => r.email}
        searchText={(r) => `${r.name} ${r.associate} ${r.email} ${r.department}`}
        addLabel="New contact person"
        fields={[
          { key: 'name', label: 'Contact person name', required: true },
          { key: 'associate', label: 'Business associate', type: 'search', options: associateOptions, required: true },
          { key: 'designation', label: 'Designation' },
          { key: 'department', label: 'Department' },
          { key: 'email', label: 'Email address', type: 'email', required: true },
          { key: 'phone', label: 'Contact number' },
          { key: 'preference', label: 'Communication preference', type: 'select', options: COMM_PREFERENCES },
          { key: 'emailStatus', label: 'Email communication status', type: 'select', options: ['Verified', 'Pending verification', 'Bounced', 'Opted out'] },
        ]}
        toRecord={(r) => ({ ...r })}
        columns={[
          { id: 'name', header: 'Contact', cell: (r) => <span className="flex flex-col"><span className="font-medium text-foreground">{r.name}</span><span className="text-xs text-muted-foreground">{r.designation}</span></span> },
          { id: 'ba', header: 'Business associate', cell: (r) => r.associate },
          { id: 'dept', header: 'Department', cell: (r) => r.department },
          { id: 'email', header: 'Email', cell: (r) => <a href={`mailto:${r.email}`} className="text-primary underline-offset-2 hover:underline">{r.email}</a> },
          { id: 'phone', header: 'Contact number', cell: (r) => <span className="whitespace-nowrap tabular-nums">{r.phone}</span> },
          { id: 'pref', header: 'Preference', cell: (r) => r.preference },
          { id: 'es', header: 'Email status', cell: (r) => <Pill value={r.emailStatus} /> },
        ]}
      />
      <SectionCard title="Email communication history" description="Mock log only. Emails are not sent from this preview.">
        <div className="overflow-x-auto">
          <DataTable
            caption="Email communication history"
            rows={[...emailLog].sort((a, b) => b.at.localeCompare(a.at))}
            getRowId={(r) => r.at + r.subject}
            columns={[
              { id: 'at', header: 'Date and time', cell: (r) => <span className="whitespace-nowrap">{formatDateTime(r.at)}</span> },
              { id: 'to', header: 'Recipient', cell: (r) => r.recipient },
              { id: 'subject', header: 'Subject', cell: (r) => <span className="font-medium text-foreground">{r.subject}</span>, className: 'min-w-64' },
              { id: 'rel', header: 'Related record', cell: (r) => <Mono>{r.related}</Mono> },
              { id: 'status', header: 'Status', cell: (r) => <Pill value={r.status} /> },
              { id: 'remarks', header: 'Remarks', cell: (r) => <span className="text-muted-foreground">{r.remarks || '—'}</span>, className: 'min-w-48' },
            ]}
          />
        </div>
      </SectionCard>
    </>
  )
}

function Associates() {
  return (
    <MasterTable
      title="Business associates"
      description="Customers, vendors and internal sites that samples are received from or tested for."
      caption="Business associates"
      rows={businessAssociates}
      getRowId={(r) => r.id}
      searchText={(r) => `${r.id} ${r.name} ${r.organization} ${r.contactPerson}`}
      addLabel="New business associate"
      fields={[
        { key: 'id', label: 'Associate ID', required: true },
        { key: 'name', label: 'Business associate name', required: true },
        { key: 'organization', label: 'Organization name', required: true },
        { key: 'contactPerson', label: 'Contact person' },
        { key: 'address', label: 'Address', type: 'textarea' },
        { key: 'email', label: 'Email', type: 'email' },
        { key: 'phone', label: 'Contact number' },
        { key: 'taxNumber', label: 'Tax registration number' },
        { key: 'currency', label: 'Associated currency', type: 'select', options: currencies.map((c) => c.code) },
        status,
      ]}
      toRecord={(r) => ({ ...r })}
      columns={[
        { id: 'id', header: 'ID', cell: (r) => <Mono>{r.id}</Mono> },
        { id: 'name', header: 'Business associate', cell: (r) => <span className="flex flex-col"><span className="font-medium text-foreground">{r.name}</span><span className="text-xs text-muted-foreground">{r.organization}</span></span>, className: 'min-w-48' },
        { id: 'addr', header: 'Address', cell: (r) => <span className="text-muted-foreground">{r.address}</span>, className: 'min-w-56' },
        { id: 'contact', header: 'Contact person', cell: (r) => <span className="flex flex-col"><span>{r.contactPerson}</span><span className="text-xs text-muted-foreground">{r.email}</span></span> },
        { id: 'phone', header: 'Contact number', cell: (r) => <span className="whitespace-nowrap tabular-nums">{r.phone}</span> },
        { id: 'tax', header: 'Tax reg. no.', cell: (r) => <Mono>{r.taxNumber}</Mono> },
        { id: 'cur', header: 'Currency', cell: (r) => <Mono>{r.currency}</Mono> },
        { id: 'status', header: 'Status', cell: (r) => <Pill value={r.status} /> },
      ]}
    />
  )
}

function Providers() {
  return (
    <MasterTable
      title="Service providers"
      description="External laboratories and services used for outsourced testing, calibration, transport and disposal."
      caption="Service providers"
      rows={serviceProviders}
      getRowId={(r) => r.id}
      searchText={(r) => `${r.id} ${r.name} ${r.category} ${r.services.join(' ')}`}
      addLabel="New service provider"
      fields={[
        { key: 'id', label: 'Service provider ID', required: true },
        { key: 'name', label: 'Service provider name', required: true },
        { key: 'category', label: 'Service category', type: 'select', options: ['Contract laboratory', 'Calibration', 'Courier', 'Microbiology', 'Waste disposal'], required: true },
        { key: 'contactPerson', label: 'Contact person' },
        { key: 'email', label: 'Email', type: 'email' },
        { key: 'phone', label: 'Contact number' },
        { key: 'address', label: 'Address', type: 'textarea' },
        { key: 'services', label: 'Associated tests / services', wide: true, placeholder: 'Comma-separated' },
        status,
      ]}
      toRecord={(r) => ({ ...r, services: r.services.join(', ') })}
      columns={[
        { id: 'id', header: 'ID', cell: (r) => <Mono>{r.id}</Mono> },
        { id: 'name', header: 'Service provider', cell: (r) => <span className="font-medium text-foreground">{r.name}</span> },
        { id: 'cat', header: 'Category', cell: (r) => r.category },
        { id: 'contact', header: 'Contact person', cell: (r) => <span className="flex flex-col"><span>{r.contactPerson}</span><span className="text-xs text-muted-foreground">{r.email}</span></span> },
        { id: 'phone', header: 'Contact number', cell: (r) => <span className="whitespace-nowrap tabular-nums">{r.phone}</span> },
        { id: 'addr', header: 'Address', cell: (r) => <span className="text-muted-foreground">{r.address}</span>, className: 'min-w-48' },
        { id: 'svc', header: 'Tests / services', cell: (r) => <Chips items={r.services} />, className: 'min-w-56' },
        { id: 'status', header: 'Status', cell: (r) => <Pill value={r.status} /> },
      ]}
    />
  )
}

export function LimsMasters({ initialTab }: { initialTab?: string }) {
  const masterCount = useMasterStore((s) => s.masters.length)
  return (
    <>
      <LimsHeader crumb="Masters" title="LIMS masters" description="Master samples, and the reference data they draw on for registration, test planning and commercial documents." />
      <SectionTabs
        initial={initialTab}
        tabs={[
          { value: 'master-samples', label: 'Master samples', count: masterCount, content: <MasterSampleList /> },
          { value: 'materials', label: 'Product material & sample type', count: productMaterials.length, content: <Materials /> },
          { value: 'groups', label: 'Group master', count: groups.length, content: <Groups /> },
          { value: 'currency-tax', label: 'Currency & tax', count: currencies.length + taxes.length, content: <CurrencyTax /> },
          { value: 'contacts', label: 'Contacts & email', count: contacts.length, content: <Contacts /> },
          { value: 'associates', label: 'Business associates', count: businessAssociates.length, content: <Associates /> },
          { value: 'providers', label: 'Service providers', count: serviceProviders.length, content: <Providers /> },
        ]}
      />
    </>
  )
}

export { materialOptions, groupOptions, associateOptions }
