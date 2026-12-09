'use client'

import Link from 'next/link'
import { useState } from 'react'
import { notFound } from 'next/navigation'
import { toast } from 'sonner'
import { FileText, FileX2, GitBranch, Megaphone, Pencil, Send, Signature } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { ConfirmDialog } from '@/components/ilcp/confirm-dialog'
import { ConfigurableTag, SectionCard, SopDocumentPreview, SopLifecycle, SopStatusBadge, staticNotice } from '@/components/ilcp/sop/sop-shared'
import { Detail, SopApprovalPanel, SopReviewPanel } from '@/components/ilcp/sop/sop-review-panels'
import { EventList, SopIssuancePanel, SopObsoletePanel, SopRevisionPanel, TrainingSummary } from '@/components/ilcp/sop/sop-lifecycle-panels'
import { formatDate, formatFileSize } from '@/lib/format'
import { getSop, reviewTiming, type Sop } from '@/lib/sop-data'

const TABS = ['overview', 'review', 'approval', 'issuance', 'revisions', 'obsolete'] as const
type Tab = (typeof TABS)[number]

function primaryAction(sop: Sop, go: (tab: Tab) => void, submit: () => void) {
  switch (sop.status) {
    case 'Draft':
      return (
        <Button onClick={submit}>
          <Send data-icon="inline-start" />
          Submit for review
        </Button>
      )
    case 'Under Review':
      return (
        <Button onClick={() => go(sop.approval.status === 'Pending' ? 'approval' : 'review')}>
          <Signature data-icon="inline-start" />
          {sop.approval.status === 'Pending' ? 'Open approval' : 'Open review'}
        </Button>
      )
    case 'Approved':
      return (
        <Button onClick={() => go('issuance')}>
          <Megaphone data-icon="inline-start" />
          Issue and publish
        </Button>
      )
    case 'Issued':
      return (
        <Button onClick={() => toast.success(staticNotice('Revision started'))}>
          <GitBranch data-icon="inline-start" />
          Start revision
        </Button>
      )
    case 'Under Revision':
      return (
        <Button onClick={() => go('revisions')}>
          <GitBranch data-icon="inline-start" />
          Compare versions
        </Button>
      )
    case 'Obsolete':
      return (
        <Button variant="outline" onClick={() => go('obsolete')}>
          <FileX2 data-icon="inline-start" />
          View archive record
        </Button>
      )
  }
}

export function SopDetail({ id, initialTab }: { id: string; initialTab?: string }) {
  const sop = getSop(id)
  const [tab, setTab] = useState<Tab>(TABS.includes(initialTab as Tab) ? (initialTab as Tab) : 'overview')
  const [submitting, setSubmitting] = useState(false)
  if (!sop) notFound()

  const timing = reviewTiming(sop)
  const editable = sop.status === 'Draft' || sop.status === 'Under Revision'

  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: 'SOP issuance', href: '/sop-issuance' },
          { label: 'SOP register', href: '/sop-issuance/register' },
          { label: sop.number },
        ]}
        eyebrow={`${sop.number} · Version ${sop.version}`}
        title={sop.title}
        meta={
          <>
            <SopStatusBadge status={sop.status} />
            <span className="text-xs text-muted-foreground">
              {sop.department} · {sop.category}
            </span>
            {timing && <span className={timing === 'overdue' ? 'text-xs font-medium text-destructive' : 'text-xs font-medium text-warning'}>Periodic review {timing === 'overdue' ? 'overdue' : 'due soon'}</span>}
          </>
        }
        actions={
          <>
            {editable && (
              <Button variant="outline" render={<Link href={`/sop-issuance/${sop.id}/edit`} />} nativeButton={false}>
                <Pencil data-icon="inline-start" />
                Edit
              </Button>
            )}
            {primaryAction(sop, setTab, () => setSubmitting(true))}
          </>
        }
      />
      <DemoNotice>Static preview with mock records. Actions show a confirmation only; nothing is saved.</DemoNotice>

      <SectionCard title="Lifecycle" className="mb-6">
        <SopLifecycle sop={sop} />
      </SectionCard>

      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)} className="min-w-0">
        <TabsList className="max-w-full overflow-x-auto">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="review">Review ({sop.reviews.length})</TabsTrigger>
          <TabsTrigger value="approval">Approval</TabsTrigger>
          <TabsTrigger value="issuance">Issuance and training</TabsTrigger>
          <TabsTrigger value="revisions">Revisions ({sop.versions.length})</TabsTrigger>
          <TabsTrigger value="obsolete">Obsolete / archive</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="mt-4">
          <Overview sop={sop} go={setTab} />
        </TabsContent>
        <TabsContent value="review" className="mt-4">
          <SopReviewPanel sop={sop} />
        </TabsContent>
        <TabsContent value="approval" className="mt-4">
          <SopApprovalPanel sop={sop} />
        </TabsContent>
        <TabsContent value="issuance" className="mt-4">
          <SopIssuancePanel sop={sop} />
        </TabsContent>
        <TabsContent value="revisions" className="mt-4">
          <SopRevisionPanel sop={sop} />
        </TabsContent>
        <TabsContent value="obsolete" className="mt-4">
          <SopObsoletePanel sop={sop} />
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={submitting}
        onOpenChange={setSubmitting}
        title={`Submit ${sop.number} for review?`}
        description={`${sop.reviewer} will be assigned as reviewer. You can't edit the draft while it is under review.`}
        confirmLabel="Submit for review"
        onConfirm={() => toast.success(staticNotice(`${sop.number} submitted for review`))}
      />
    </>
  )
}

function Overview({ sop, go }: { sop: Sop; go: (tab: Tab) => void }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex min-w-0 flex-col gap-6">
        <SectionCard title="Metadata" description="Fields from the reference documents.">
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Detail label="SOP number">
              <span className="font-mono text-xs">{sop.number}</span>
            </Detail>
            <Detail label="Current version">{sop.version}</Detail>
            <Detail label="Department">{sop.department}</Detail>
            <Detail label="Category">{sop.category}</Detail>
            <Detail label="Author">{sop.author}</Detail>
            <Detail label="Status">
              <SopStatusBadge status={sop.status} />
            </Detail>
            <Detail label="Effective date">{sop.effectiveDate ? formatDate(sop.effectiveDate) : 'Not yet effective'}</Detail>
            <Detail label="Review date">{formatDate(sop.reviewDate)}</Detail>
            <Detail label="Attachment">
              <span className="inline-flex items-center gap-1.5">
                <FileText className="size-3.5 text-muted-foreground" aria-hidden />
                {sop.attachment.name}
              </span>
              <span className="text-xs text-muted-foreground">
                {formatFileSize(sop.attachment.sizeKb)} · {sop.attachment.pages} pages
              </span>
            </Detail>
          </dl>
        </SectionCard>

        <SectionCard title="Additional metadata" action={<ConfigurableTag />}>
          <dl className="grid gap-4 sm:grid-cols-2">
            <Detail label="Document owner">{sop.owner}</Detail>
            <Detail label="Applicable sites">{sop.sites.join(', ')}</Detail>
            <Detail label="Applicable departments">{sop.applicableDepartments.join(', ')}</Detail>
            <Detail label="Revision summary">
              <span className="text-pretty">{sop.revisionSummary}</span>
            </Detail>
            <Detail label="Purpose" className="sm:col-span-2">
              <span className="text-pretty">{sop.purpose}</span>
            </Detail>
            <Detail label="Scope" className="sm:col-span-2">
              <span className="text-pretty">{sop.scope}</span>
            </Detail>
            <Detail label="Related documents" className="sm:col-span-2">
              <ul className="flex flex-col gap-1">
                {sop.relatedDocuments.map((doc) => {
                  const linked = getSop(doc.number)
                  return (
                    <li key={doc.number}>
                      {linked ? (
                        <Link href={`/sop-issuance/${linked.id}`} className="text-primary underline-offset-4 hover:underline">
                          <span className="font-mono text-xs">{doc.number}</span> · {doc.title}
                        </Link>
                      ) : (
                        <>
                          <span className="font-mono text-xs">{doc.number}</span> · {doc.title}
                        </>
                      )}
                    </li>
                  )
                })}
              </ul>
            </Detail>
          </dl>
        </SectionCard>

        <div className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold text-foreground">Attachment preview</h2>
          <SopDocumentPreview sop={sop} />
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <SectionCard title="Reviewer and approver">
          <dl className="flex flex-col gap-3">
            <Detail label="Reviewer">
              <span className="font-medium">{sop.reviewer}</span>
              <span className="text-xs text-muted-foreground">{sop.reviews.at(-1)?.decision ?? 'Not yet assigned'}</span>
            </Detail>
            <Detail label="Approver">
              <span className="font-medium">{sop.approval.approver}</span>
              <span className="text-xs text-muted-foreground">
                {sop.approval.role} · {sop.approval.signature}
              </span>
            </Detail>
          </dl>
        </SectionCard>
        <SectionCard
          title="Related training"
          action={
            <Button variant="link" size="sm" className="h-auto p-0" onClick={() => go('issuance')}>
              View all
            </Button>
          }
        >
          <TrainingSummary sop={sop} />
        </SectionCard>
        <SectionCard
          title="Revision history"
          action={
            <Button variant="link" size="sm" className="h-auto p-0" onClick={() => go('revisions')}>
              Compare
            </Button>
          }
        >
          <ul className="flex flex-col divide-y text-sm">
            {sop.versions.map((v) => (
              <li key={v.version} className="flex items-start justify-between gap-3 py-2 first:pt-0 last:pb-0">
                <span className="flex flex-col gap-0.5">
                  <span className="font-medium text-foreground">Version {v.version}</span>
                  <span className="text-xs text-pretty text-muted-foreground">{v.changeSummary}</span>
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">{v.state}</span>
              </li>
            ))}
          </ul>
        </SectionCard>
        <SectionCard title="Activity">
          <EventList sop={sop} />
        </SectionCard>
      </div>
    </div>
  )
}
