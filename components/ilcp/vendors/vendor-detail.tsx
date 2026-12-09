'use client'

import { useState } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { toast } from 'sonner'
import { Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { DataTable } from '@/components/ilcp/data-table'
import { StatusBadge } from '@/components/ilcp/status-badge'
import { DateFlag, Detail, EmptyNote, HistoryList, ProposedTag, SectionCard, staticNotice } from '@/components/ilcp/ops/ops-shared'
import { ApprovalBadge, AssessmentBadge, QualificationBadge, RiskBadge, RiskMeter, SupplyChips, VendorLifecycle } from '@/components/ilcp/vendors/vendor-ui'
import { formatDate } from '@/lib/format'
import { ASSESSMENT_AREAS, getVendor, isOnAvl, vendorAlerts, type ReviewRecord, type Vendor, type VendorAudit } from '@/lib/vendor-data'
import { cn } from '@/lib/utils'

const TABS = ['overview', 'assessment', 'qualification', 'audits', 'risk', 'reviews', 'history'] as const
type Tab = (typeof TABS)[number]

export function VendorDetail({ id, initialTab }: { id: string; initialTab?: string }) {
  const [tab, setTab] = useState<Tab>((TABS as readonly string[]).includes(initialTab ?? '') ? (initialTab as Tab) : 'overview')
  const v = getVendor(id)
  if (!v) notFound()

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Vendor management', href: '/vendors' }, { label: 'Vendor register', href: '/vendors/register' }, { label: v.id }]}
        eyebrow={`${v.id} · ${v.category}`}
        title={v.name}
        description={`${v.criticality} · Contact ${v.contactName}`}
        meta={
          <>
            <ApprovalBadge status={v.approvalStatus} />
            <QualificationBadge status={v.qualificationStatus} />
            <RiskBadge level={v.riskLevel} />
          </>
        }
        actions={
          <Button variant="outline" render={<Link href={`/vendors/${v.id}/edit`} />} nativeButton={false}>
            <Pencil data-icon="inline-start" />
            Edit
          </Button>
        }
      />
      <div className="flex flex-col gap-6">
        <DemoNotice>Static design preview. Assessments, approvals, audits and suspensions only show a confirmation; nothing is saved.</DemoNotice>
        <SectionCard title="Qualification lifecycle">
          <VendorLifecycle vendor={v} />
        </SectionCard>
        <Tabs value={tab} onValueChange={(val) => setTab(val as Tab)}>
          <TabsList className="w-full justify-start overflow-x-auto">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="assessment">Assessment</TabsTrigger>
            <TabsTrigger value="qualification">Qualification checklist</TabsTrigger>
            <TabsTrigger value="audits">Vendor audits</TabsTrigger>
            <TabsTrigger value="risk">Risk</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="pt-4">
            <OverviewPanel v={v} />
          </TabsContent>
          <TabsContent value="assessment" className="pt-4">
            <AssessmentPanel v={v} />
          </TabsContent>
          <TabsContent value="qualification" className="pt-4">
            <QualificationPanel v={v} />
          </TabsContent>
          <TabsContent value="audits" className="pt-4">
            <AuditsPanel v={v} />
          </TabsContent>
          <TabsContent value="risk" className="pt-4">
            <RiskPanel v={v} />
          </TabsContent>
          <TabsContent value="reviews" className="pt-4">
            <ReviewsPanel v={v} />
          </TabsContent>
          <TabsContent value="history" className="pt-4">
            <SectionCard title="Audit history">
              <HistoryList entries={v.history} />
            </SectionCard>
          </TabsContent>
        </Tabs>
      </div>
    </>
  )
}

function OverviewPanel({ v }: { v: Vendor }) {
  const alerts = vendorAlerts().filter((a) => a.vendor.id === v.id)
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <SectionCard title="Vendor details" className="lg:col-span-2">
        <dl className="grid gap-4 sm:grid-cols-3">
          <Detail label="Vendor ID">{v.id}</Detail>
          <Detail label="Vendor name">{v.name}</Detail>
          <Detail label="Category">{v.category}</Detail>
          <Detail label="Contact details" className="sm:col-span-2">
            <span className="flex flex-col">
              <span>{v.contactName}</span>
              <a href={`mailto:${v.email}`} className="text-primary underline-offset-4 hover:underline">
                {v.email}
              </a>
              <span className="text-muted-foreground">{v.phone}</span>
            </span>
          </Detail>
          <Detail label="Approval status">
            <ApprovalBadge status={v.approvalStatus} />
          </Detail>
          <Detail label="Address" className="sm:col-span-3">
            {v.address}
          </Detail>
          <Detail label="Supplied materials / services" className="sm:col-span-3">
            <SupplyChips items={v.supplies} />
          </Detail>
          <Detail label="Qualification status">
            <QualificationBadge status={v.qualificationStatus} />
          </Detail>
          <Detail label="Assessment status">
            <AssessmentBadge status={v.assessmentStatus} />
          </Detail>
          <Detail label="Last review date">{v.lastReview ? formatDate(v.lastReview) : 'Not reviewed'}</Detail>
          <Detail label="Next review date">{v.nextReview ? <DateFlag date={v.nextReview} warnWithin={45} past="Overdue" soon="Due" /> : '—'}</Detail>
          <Detail label={<>Criticality <ProposedTag /></>}>{v.criticality}</Detail>
          <Detail label={<>Approved until <ProposedTag /></>}>{v.approvedUntil ? formatDate(v.approvedUntil) : '—'}</Detail>
          <Detail label={<>Certifications <ProposedTag /></>} className="sm:col-span-2">
            {v.certifications.length ? v.certifications.join(', ') : 'None on file'}
          </Detail>
          <Detail label={<>Tax / GST ID <ProposedTag /></>}>{v.taxId ?? '—'}</Detail>
        </dl>
      </SectionCard>
      <div className="flex flex-col gap-6">
        <SectionCard title="Risk score">
          <RiskMeter score={v.riskScore} level={v.riskLevel} />
        </SectionCard>
        {v.performance && (
          <SectionCard title={<>Performance <ProposedTag /></>}>
            <dl className="grid grid-cols-3 gap-3">
              <Detail label="On-time">{v.performance.onTimeDelivery}%</Detail>
              <Detail label="Rejections">{v.performance.rejectionRate}%</Detail>
              <Detail label="Complaints">{v.performance.complaints}</Detail>
            </dl>
          </SectionCard>
        )}
        <SectionCard title="Alerts">
          {alerts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No active alerts.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {alerts.map((a, i) => (
                <li key={i} className={cn('flex flex-col gap-1 rounded-lg border-l-4 bg-muted/40 p-3', a.tone === 'danger' ? 'border-l-destructive' : 'border-l-warning')}>
                  <StatusBadge tone={a.tone} className="self-start">
                    {a.kind}
                  </StatusBadge>
                  <span className="text-sm">{a.detail}</span>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
        {v.materialIds.length > 0 && (
          <SectionCard title="Linked inventory">
            <ul className="flex flex-wrap gap-2">
              {v.materialIds.map((m) => (
                <li key={m}>
                  <Link href={`/inventory/${m}`} className="font-mono text-xs font-medium text-primary underline-offset-4 hover:underline">
                    {m}
                  </Link>
                </li>
              ))}
            </ul>
          </SectionCard>
        )}
      </div>
    </div>
  )
}

function AssessmentPanel({ v }: { v: Vendor }) {
  const a = v.assessment
  const scored = a.scores.filter((s) => s.score !== undefined)
  const avg = scored.length ? scored.reduce((sum, s) => sum + (s.score ?? 0), 0) / scored.length : undefined
  return (
    <div className="flex flex-col gap-6">
      <SectionCard
        title="Vendor assessment"
        description={a.assessor ? `Assessed by ${a.assessor}${a.date ? ` on ${formatDate(a.date)}` : ''}` : 'Assessment not yet assigned.'}
        action={
          v.assessmentStatus !== 'Completed' ? (
            <Button size="sm" onClick={() => toast.success(staticNotice('Assessment submitted for QA review'))}>
              Submit assessment
            </Button>
          ) : undefined
        }
      >
        <div className="flex flex-wrap items-center gap-3">
          <AssessmentBadge status={v.assessmentStatus} />
          {avg !== undefined && <span className="text-sm text-muted-foreground">Average score {avg.toFixed(1)} / 5</span>}
        </div>
        <ul className="flex flex-col divide-y rounded-lg border">
          {ASSESSMENT_AREAS.map((area) => {
            const s = a.scores.find((x) => x.area === area.area)
            return (
              <li key={area.area} className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between">
                <span className="flex flex-col gap-0.5">
                  <span className="flex items-center gap-2 text-sm font-medium">
                    {area.area}
                    {area.proposed && <ProposedTag />}
                  </span>
                  <span className="text-xs text-muted-foreground">{s?.remark ?? area.guidance}</span>
                </span>
                <span className="flex items-center gap-1" aria-label={s?.score !== undefined ? `Score ${s.score} of 5` : 'Not scored'}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <span key={n} className={cn('size-2.5 rounded-full', s?.score !== undefined && n <= s.score ? 'bg-primary' : 'bg-muted')} aria-hidden />
                  ))}
                  <span className="ml-2 w-8 text-right text-sm tabular-nums">{s?.score ?? '—'}</span>
                </span>
              </li>
            )
          })}
        </ul>
        {a.summary && <p className="text-sm">{a.summary}</p>}
      </SectionCard>
    </div>
  )
}

function QualificationPanel({ v }: { v: Vendor }) {
  const done = v.checklist.filter((c) => c.state !== 'Pending').length
  const complete = done === v.checklist.length
  return (
    <SectionCard
      title="Qualification checklist"
      description={`${done} of ${v.checklist.length} items closed`}
      action={
        complete && !isOnAvl(v) ? (
          <Button size="sm" onClick={() => toast.success(staticNotice('QA approval signed; vendor added to AVL'))}>
            Approve & add to AVL
          </Button>
        ) : undefined
      }
    >
      <div className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
        <div className="h-full rounded-full bg-primary" style={{ width: `${(done / v.checklist.length) * 100}%` }} />
      </div>
      <ul className="flex flex-col divide-y rounded-lg border">
        {v.checklist.map((c) => (
          <li key={c.item} className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="flex flex-col gap-0.5">
              <span className="text-sm font-medium">{c.item}</span>
              <span className="text-xs text-muted-foreground">
                {c.state === 'Complete' ? `${c.evidence} · ${c.by} · ${c.date ? formatDate(c.date) : ''}` : c.state === 'Not applicable' ? 'Not required for this vendor' : 'Awaiting evidence'}
              </span>
            </span>
            {c.state === 'Pending' ? (
              <Button size="sm" variant="outline" className="self-start sm:self-auto" onClick={() => toast.success(staticNotice(`"${c.item}" marked complete`))}>
                Mark complete
              </Button>
            ) : (
              <StatusBadge tone={c.state === 'Complete' ? 'success' : 'neutral'}>{c.state}</StatusBadge>
            )}
          </li>
        ))}
      </ul>
    </SectionCard>
  )
}

function AuditsPanel({ v }: { v: Vendor }) {
  return (
    <SectionCard title="Vendor audits" action={<Button size="sm" variant="outline" onClick={() => toast.success(staticNotice('Vendor audit scheduled'))}>Schedule audit</Button>}>
      {v.audits.length === 0 ? (
        <EmptyNote>No vendor audits recorded.</EmptyNote>
      ) : (
        <DataTable<VendorAudit>
          caption="Vendor audits"
          rows={v.audits}
          getRowId={(a) => a.id}
          columns={[
            { id: 'id', header: 'Audit ID', cell: (a) => <span className="font-mono text-xs font-medium">{a.id}</span> },
            { id: 'date', header: 'Date', cell: (a) => <span className="text-sm tabular-nums">{formatDate(a.date)}</span> },
            { id: 'type', header: 'Type', cell: (a) => <span className="text-sm">{a.type}</span> },
            { id: 'auditor', header: 'Auditor', cell: (a) => <span className="text-sm">{a.auditor}</span> },
            { id: 'status', header: 'Status', cell: (a) => <StatusBadge tone={a.status === 'Completed' ? 'success' : a.status === 'Planned' ? 'info' : 'warning'}>{a.status}</StatusBadge> },
            { id: 'outcome', header: 'Outcome', cell: (a) => (a.outcome ? <StatusBadge tone={a.outcome === 'Satisfactory' ? 'success' : a.outcome === 'Unsatisfactory' ? 'danger' : 'warning'}>{a.outcome}</StatusBadge> : <span className="text-sm text-muted-foreground">—</span>) },
            { id: 'findings', header: 'Findings', cell: (a) => <span className="text-sm tabular-nums">{a.findings}</span> },
            { id: 'capa', header: 'CAPA', cell: (a) => (a.capa ? <Link href={`/capa/${a.capa}`} className="font-mono text-xs text-primary hover:underline">{a.capa}</Link> : <span className="text-sm text-muted-foreground">—</span>) },
          ]}
        />
      )}
    </SectionCard>
  )
}

function RiskPanel({ v }: { v: Vendor }) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <SectionCard title="Overall risk">
        <RiskMeter score={v.riskScore} level={v.riskLevel} />
        <p className="text-xs text-muted-foreground">Higher scores mean higher supply and quality risk. Scoring weights are a proposal for QA to confirm.</p>
        {v.approvalStatus !== 'Suspended' && v.approvalStatus !== 'Disqualified' && (
          <Button size="sm" variant="destructive" className="self-start" onClick={() => toast.success(staticNotice('Vendor suspended pending review'))}>
            Suspend vendor
          </Button>
        )}
      </SectionCard>
      <SectionCard title="Risk factors" className="lg:col-span-2">
        <ul className="flex flex-col divide-y rounded-lg border">
          {v.riskFactors.map((f) => (
            <li key={f.factor} className="flex items-center justify-between gap-3 p-3">
              <span className="flex flex-col gap-0.5">
                <span className="text-sm font-medium">{f.factor}</span>
                <span className="text-xs text-muted-foreground">{f.note}</span>
              </span>
              <RiskBadge level={f.level} />
            </li>
          ))}
        </ul>
      </SectionCard>
    </div>
  )
}

function ReviewsPanel({ v }: { v: Vendor }) {
  return (
    <div className="flex flex-col gap-6">
      <SectionCard
        title="Periodic review & requalification"
        description={v.nextReview ? `Next review ${formatDate(v.nextReview)}` : 'No review scheduled'}
        action={<Button size="sm" variant="outline" onClick={() => toast.success(staticNotice('Periodic review started'))}>Start review</Button>}
      >
        <dl className="grid gap-4 sm:grid-cols-3">
          <Detail label="Last review">{v.lastReview ? formatDate(v.lastReview) : '—'}</Detail>
          <Detail label="Next review">{v.nextReview ? <DateFlag date={v.nextReview} warnWithin={45} past="Overdue" soon="Due" /> : '—'}</Detail>
          <Detail label={<>Approved until <ProposedTag /></>}>{v.approvedUntil ? formatDate(v.approvedUntil) : '—'}</Detail>
        </dl>
      </SectionCard>
      <SectionCard title="Review records">
        {v.reviews.length === 0 ? (
          <EmptyNote>No reviews recorded yet.</EmptyNote>
        ) : (
          <DataTable<ReviewRecord>
            caption="Review records"
            rows={v.reviews}
            getRowId={(r) => `${r.date}-${r.type}`}
            columns={[
              { id: 'date', header: 'Date', cell: (r) => <span className="text-sm tabular-nums">{formatDate(r.date)}</span> },
              { id: 'type', header: 'Type', cell: (r) => <span className="text-sm">{r.type}</span> },
              { id: 'reviewer', header: 'Reviewer', cell: (r) => <span className="text-sm">{r.reviewer}</span> },
              { id: 'outcome', header: 'Outcome', cell: (r) => <span className="text-sm">{r.outcome}</span> },
            ]}
          />
        )}
      </SectionCard>
    </div>
  )
}
