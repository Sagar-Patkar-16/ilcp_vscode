'use client'

import { useState } from 'react'
import { AttachmentPanel, Chips, LimsHeader, MasterTable, Mono, Pill, SectionTabs } from '@/components/ilcp/samples/lims-kit'
import { Detail, SectionCard } from '@/components/ilcp/samples/sample-shared'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import { samples } from '@/lib/sample-data'
import { businessAssociates, contacts, costingTotals, costings, currencies, money, purchaseOrders, quotations, taxes, testPlans, withTax, type Attachment } from '@/lib/lims-data'

const currencyCodes = currencies.filter((c) => c.status === 'Active').map((c) => c.code)
const taxNames = taxes.filter((t) => t.status === 'Active').map((t) => t.name)
const associateOptions = businessAssociates.map((b) => ({ value: b.name, label: b.name, hint: b.id }))
const contactOptions = contacts.map((c) => ({ value: c.name, label: c.name, hint: c.associate }))
const referenceOptions = [...testPlans.map((p) => ({ value: p.id, label: p.id, hint: p.name })), ...samples.map((s) => ({ value: s.id, label: s.id, hint: s.product }))]

function AttachmentSection<T>({ rows, id, title, label }: { rows: (T & { attachments: Attachment[] })[]; id: (r: T) => string; title: string; label: string }) {
  const [selected, setSelected] = useState(id(rows[0]))
  const row = rows.find((r) => id(r) === selected) ?? rows[0]
  return (
    <SectionCard title={title} description="Select a record to view its attachments.">
      <div role="radiogroup" aria-label={`${label} record`} className="flex flex-wrap gap-1.5">
        {rows.map((r) => (
          <button
            key={id(r)}
            type="button"
            role="radio"
            aria-checked={selected === id(r)}
            onClick={() => setSelected(id(r))}
            className={cn('rounded-md border px-2.5 py-1 font-mono text-xs transition-colors', selected === id(r) ? 'border-primary bg-primary/10 text-foreground' : 'text-muted-foreground hover:bg-muted')}
          >
            {id(r)} · {r.attachments.length}
          </button>
        ))}
      </div>
      <AttachmentPanel items={row.attachments} label={label} />
    </SectionCard>
  )
}

function Costing() {
  const [open, setOpen] = useState(costings[0].id)
  const c = costings.find((x) => x.id === open)!
  const totals = costingTotals(c)
  return (
    <>
      <MasterTable
        title="Test costing"
        description="Per-test cost built from the test master rate card, with tax applied."
        caption="Test costing"
        rows={costings}
        getRowId={(r) => r.id}
        searchText={(r) => `${r.id} ${r.planId} ${r.sampleId} ${r.lines.map((l) => l.test).join(' ')}`}
        addLabel="New costing"
        fields={[
          { key: 'id', label: 'Costing ID', required: true },
          { key: 'planId', label: 'Test plan ID', type: 'search', options: testPlans.map((p) => ({ value: p.id, label: p.id, hint: p.name })), required: true },
          { key: 'sampleId', label: 'Sample ID', type: 'search', options: samples.map((s) => ({ value: s.id, label: s.id, hint: s.product })), required: true },
          { key: 'category', label: 'Test category' },
          { key: 'tests', label: 'Selected tests', wide: true },
          { key: 'currency', label: 'Currency', type: 'select', options: currencyCodes, required: true },
          { key: 'taxName', label: 'Tax', type: 'select', options: taxNames, required: true },
          { key: 'date', label: 'Costing date', type: 'date', required: true },
        ]}
        toRecord={(r) => ({ ...r, tests: r.lines.map((l) => l.test).join(', '), date: r.date.slice(0, 10) }) as unknown as Record<string, string>}
        columns={[
          { id: 'id', header: 'Costing', cell: (r) => <button type="button" onClick={() => setOpen(r.id)} className="font-mono text-xs text-primary underline-offset-2 hover:underline">{r.id}</button> },
          { id: 'ref', header: 'Plan / sample', cell: (r) => <span className="flex flex-col"><Mono>{r.planId}</Mono><Mono>{r.sampleId}</Mono></span> },
          { id: 'cat', header: 'Category', cell: (r) => r.category },
          { id: 'tests', header: 'Selected tests', cell: (r) => <Chips items={r.lines.map((l) => l.test)} />, className: 'min-w-56' },
          { id: 'sub', header: 'Total test cost', cell: (r) => <span className="whitespace-nowrap tabular-nums">{money(costingTotals(r).subtotal, r.currency)}</span> },
          { id: 'tax', header: 'Tax', cell: (r) => <span className="flex flex-col whitespace-nowrap"><span className="tabular-nums">{money(costingTotals(r).tax, r.currency)}</span><span className="text-xs text-muted-foreground">{r.taxName}</span></span> },
          { id: 'final', header: 'Final amount', cell: (r) => <span className="whitespace-nowrap font-medium text-foreground tabular-nums">{money(costingTotals(r).total, r.currency)}</span> },
          { id: 'date', header: 'Costing date', cell: (r) => <span className="whitespace-nowrap">{formatDate(r.date)}</span> },
          { id: 'files', header: 'Files', cell: (r) => <span className="tabular-nums">{r.attachments.length}</span> },
        ]}
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard title={`Cost breakdown · ${c.id}`} description={`${c.planId} · ${c.sampleId} · ${c.currency}`}>
          <table className="w-full text-sm">
            <caption className="sr-only">Individual test costs for {c.id}</caption>
            <thead>
              <tr className="border-b text-left text-xs text-muted-foreground">
                <th scope="col" className="py-1.5 font-medium">Test</th>
                <th scope="col" className="py-1.5 text-right font-medium">Individual test cost</th>
              </tr>
            </thead>
            <tbody>
              {c.lines.map((l) => (
                <tr key={l.test} className="border-b">
                  <td className="py-1.5">{l.test}</td>
                  <td className="py-1.5 text-right tabular-nums">{money(l.cost, c.currency)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="text-sm">
              <tr>
                <th scope="row" className="pt-2 text-left font-normal text-muted-foreground">Total test cost</th>
                <td className="pt-2 text-right tabular-nums">{money(totals.subtotal, c.currency)}</td>
              </tr>
              <tr>
                <th scope="row" className="text-left font-normal text-muted-foreground">{c.taxName}</th>
                <td className="text-right tabular-nums">{money(totals.tax, c.currency)}</td>
              </tr>
              <tr>
                <th scope="row" className="pt-1 text-left font-semibold">Final amount</th>
                <td className="pt-1 text-right font-semibold tabular-nums">{money(totals.total, c.currency)}</td>
              </tr>
            </tfoot>
          </table>
        </SectionCard>
        <SectionCard title={`Attachments · ${c.id}`}>
          <AttachmentPanel items={c.attachments} label="costing" />
        </SectionCard>
      </div>
    </>
  )
}

function Quotations() {
  return (
    <>
      <MasterTable
        title="Test quotations"
        description="Quotations issued to business associates for contract testing."
        caption="Test quotations"
        rows={quotations}
        getRowId={(r) => r.number}
        searchText={(r) => `${r.number} ${r.associate} ${r.contact} ${r.reference} ${r.status}`}
        addLabel="New quotation"
        fields={[
          { key: 'number', label: 'Quotation number', required: true },
          { key: 'date', label: 'Quotation date', type: 'date', required: true },
          { key: 'associate', label: 'Business associate', type: 'search', options: associateOptions, required: true },
          { key: 'contact', label: 'Contact person', type: 'search', options: contactOptions, required: true },
          { key: 'reference', label: 'Sample ID / test plan ID', type: 'search', options: referenceOptions, required: true },
          { key: 'currency', label: 'Currency', type: 'select', options: currencyCodes, required: true },
          { key: 'tests', label: 'Quoted tests', wide: true },
          { key: 'amount', label: 'Quotation amount', type: 'number', required: true },
          { key: 'taxRate', label: 'Tax (%)', type: 'number' },
          { key: 'validUntil', label: 'Quotation validity', type: 'date', required: true },
        ]}
        toRecord={(r) => ({ ...r, date: r.date.slice(0, 10), validUntil: r.validUntil.slice(0, 10), tests: r.tests.join(', '), amount: String(r.amount), taxRate: String(r.taxRate) }) as unknown as Record<string, string>}
        columns={[
          { id: 'no', header: 'Quotation', cell: (r) => <span className="flex flex-col"><Mono>{r.number}</Mono><span className="text-xs text-muted-foreground">{formatDate(r.date)}</span></span> },
          { id: 'ba', header: 'Business associate', cell: (r) => <span className="flex flex-col"><span className="font-medium text-foreground">{r.associate}</span><span className="text-xs text-muted-foreground">{r.contact}</span></span>, className: 'min-w-44' },
          { id: 'ref', header: 'Sample / plan', cell: (r) => <Mono>{r.reference}</Mono> },
          { id: 'tests', header: 'Quoted tests', cell: (r) => <Chips items={r.tests} />, className: 'min-w-56' },
          { id: 'amt', header: 'Amount', cell: (r) => <span className="whitespace-nowrap tabular-nums">{money(r.amount, r.currency)}</span> },
          { id: 'tax', header: 'Tax', cell: (r) => <span className="whitespace-nowrap tabular-nums">{money(withTax(r.amount, r.taxRate).tax, r.currency)} <span className="text-xs text-muted-foreground">({r.taxRate}%)</span></span> },
          { id: 'final', header: 'Final amount', cell: (r) => <span className="whitespace-nowrap font-medium text-foreground tabular-nums">{money(withTax(r.amount, r.taxRate).total, r.currency)}</span> },
          { id: 'valid', header: 'Valid until', cell: (r) => <span className="whitespace-nowrap">{formatDate(r.validUntil)}</span> },
          { id: 'status', header: 'Status', cell: (r) => <Pill value={r.status} /> },
        ]}
      />
      <AttachmentSection rows={quotations} id={(r) => r.number} title="Quotation attachments" label="quotation" />
    </>
  )
}

function PurchaseOrders() {
  return (
    <>
      <MasterTable
        title="Test purchase orders"
        description="Purchase orders received from business associates against accepted quotations."
        caption="Test purchase orders"
        rows={purchaseOrders}
        getRowId={(r) => r.number}
        searchText={(r) => `${r.number} ${r.associate} ${r.contact} ${r.quotation} ${r.reference}`}
        addLabel="New purchase order"
        fields={[
          { key: 'number', label: 'Purchase order number', required: true },
          { key: 'date', label: 'Purchase order date', type: 'date', required: true },
          { key: 'associate', label: 'Business associate', type: 'search', options: associateOptions, required: true },
          { key: 'contact', label: 'Contact person', type: 'search', options: contactOptions },
          { key: 'quotation', label: 'Quotation reference', type: 'search', options: quotations.map((q) => ({ value: q.number, label: q.number, hint: q.associate })), required: true },
          { key: 'reference', label: 'Sample ID / test plan ID', type: 'search', options: referenceOptions },
          { key: 'currency', label: 'Currency', type: 'select', options: currencyCodes, required: true },
          { key: 'amount', label: 'PO amount', type: 'number', required: true },
          { key: 'taxRate', label: 'Tax (%)', type: 'number' },
        ]}
        toRecord={(r) => ({ ...r, date: r.date.slice(0, 10), amount: String(r.amount), taxRate: String(r.taxRate) }) as unknown as Record<string, string>}
        columns={[
          { id: 'no', header: 'Purchase order', cell: (r) => <span className="flex flex-col"><Mono>{r.number}</Mono><span className="text-xs text-muted-foreground">{formatDate(r.date)}</span></span> },
          { id: 'ba', header: 'Business associate', cell: (r) => <span className="flex flex-col"><span className="font-medium text-foreground">{r.associate}</span><span className="text-xs text-muted-foreground">{r.contact}</span></span>, className: 'min-w-44' },
          { id: 'qtn', header: 'Quotation ref.', cell: (r) => <Mono>{r.quotation}</Mono> },
          { id: 'ref', header: 'Sample / plan', cell: (r) => <Mono>{r.reference}</Mono> },
          { id: 'amt', header: 'PO amount', cell: (r) => <span className="whitespace-nowrap tabular-nums">{money(r.amount, r.currency)}</span> },
          { id: 'tax', header: 'Tax', cell: (r) => <span className="whitespace-nowrap tabular-nums">{money(withTax(r.amount, r.taxRate).tax, r.currency)}</span> },
          { id: 'final', header: 'Final amount', cell: (r) => <span className="whitespace-nowrap font-medium text-foreground tabular-nums">{money(withTax(r.amount, r.taxRate).total, r.currency)}</span> },
          { id: 'status', header: 'Status', cell: (r) => <Pill value={r.status} /> },
        ]}
      />
      <AttachmentSection rows={purchaseOrders} id={(r) => r.number} title="Purchase order attachments" label="purchase order" />
    </>
  )
}

function Summary() {
  const open = quotations.filter((q) => q.status === 'Sent' || q.status === 'Draft').length
  return (
    <dl className="mb-6 grid gap-4 rounded-xl border bg-card p-4 sm:grid-cols-3">
      <Detail label="Costing sheets">{costings.length}</Detail>
      <Detail label="Open quotations">{open}</Detail>
      <Detail label="Purchase orders">{purchaseOrders.length}</Detail>
    </dl>
  )
}

export function LimsCommercial({ initialTab }: { initialTab?: string }) {
  return (
    <>
      <LimsHeader crumb="Commercial" title="Test costing and commercial documents" description="Costing, quotations and purchase orders for contract and customer-funded testing." />
      <Summary />
      <SectionTabs
        initial={initialTab}
        tabs={[
          { value: 'costing', label: 'Test costing', count: costings.length, content: <Costing /> },
          { value: 'quotations', label: 'Test quotations', count: quotations.length, content: <Quotations /> },
          { value: 'purchase-orders', label: 'Test purchase orders', count: purchaseOrders.length, content: <PurchaseOrders /> },
        ]}
      />
    </>
  )
}
