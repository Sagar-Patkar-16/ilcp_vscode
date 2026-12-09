'use client'

import { useState } from 'react'
import { notFound } from 'next/navigation'
import { toast } from 'sonner'
import { ClipboardCheck, FileText, Flag, Link2, ListChecks, PlayCircle, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { ConfirmDialog } from '@/components/ilcp/confirm-dialog'
import { AuditSummaryPanel, AuditWorkflow, SectionCard, staticNotice } from '@/components/ilcp/audits/audit-shared'
import { ChecklistPanel, ClosurePanel, ExecutionPanel, FindingsPanel, PlanPanel, ReportPanel, TimelinePanel } from '@/components/ilcp/audits/audit-panels'
import { FindingDialog } from '@/components/ilcp/audits/finding-dialogs'
import { auditFindings, getAudit, isAuditOverdue, type Audit } from '@/lib/audit-data'
import { AUDIT_ROUTING } from '@/lib/workflow-routing'
import { RoutingPanel } from '@/components/ilcp/workflows/workflow-routing'

const TABS = ['plan', 'checklist', 'execution', 'findings', 'report', 'closure', 'timeline'] as const
type Tab = (typeof TABS)[number]

type Step = { title: string; body: string; label: string; icon: typeof Flag; tab?: Tab; action?: 'start' | 'finding' }

function nextStep(audit: Audit): Step {
  const unlinked = auditFindings(audit.id).filter((f) => f.status !== 'Closed' && !f.linked).length
  switch (audit.status) {
    case 'Planned':
      return { title: 'Create the checklist', body: `Generate the checklist from "${audit.checklistTemplate}" and complete preparation.`, label: 'Create checklist', icon: ListChecks, tab: 'checklist' }
    case 'Checklist ready':
      return { title: 'Start the audit', body: 'The checklist is approved. Hold the opening meeting and begin execution.', label: 'Start audit', icon: PlayCircle, action: 'start' }
    case 'In progress':
      return { title: 'Execute and record findings', body: 'Work through the checklist, collect evidence and record findings.', label: 'Record finding', icon: Flag, action: 'finding' }
    case 'Findings recorded':
      return { title: 'Raise NC / CAPA', body: unlinked ? `${unlinked} open findings are not yet linked to a non-conformance or CAPA.` : 'All findings are linked. Issue the report.', label: unlinked ? 'Link NC / CAPA' : 'View report', icon: Link2, tab: unlinked ? 'findings' : 'report' }
    case 'CAPA follow-up':
      return { title: 'Closure review', body: 'Track linked CAPA to completion, then submit the audit for closure.', label: 'Closure review', icon: ShieldCheck, tab: 'closure' }
    case 'Closed':
      return { title: 'Audit closed', body: 'All findings were closed and the closure was approved.', label: 'View report', icon: FileText, tab: 'report' }
  }
}

export function AuditDetail({ id, initialTab }: { id: string; initialTab?: string }) {
  const audit = getAudit(id)
  const [tab, setTab] = useState<Tab>(TABS.includes(initialTab as Tab) ? (initialTab as Tab) : 'plan')
  const [recording, setRecording] = useState(false)
  const [starting, setStarting] = useState(false)
  if (!audit) notFound()

  const step = nextStep(audit)
  const list = auditFindings(audit.id)
  const act = () => {
    if (step.action === 'start') setStarting(true)
    else if (step.action === 'finding') setRecording(true)
    else if (step.tab) setTab(step.tab)
  }

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Audit management', href: '/audits' }, { label: 'Audit register', href: '/audits/register' }, { label: audit.id }]}
        eyebrow={`${audit.type} audit · ${audit.standard}`}
        title={audit.title}
        meta={
          <>
            <span className="font-mono text-xs text-muted-foreground">{audit.id}</span>
            {isAuditOverdue(audit) && <span className="text-xs font-medium text-destructive">Overdue</span>}
          </>
        }
        actions={
          <>
            <Button variant="outline" onClick={() => setTab('report')}>
              <FileText data-icon="inline-start" />
              Report
            </Button>
            <Button variant={audit.status === 'Closed' ? 'outline' : 'default'} onClick={act}>
              <step.icon data-icon="inline-start" />
              {step.label}
            </Button>
          </>
        }
      />
      <DemoNotice>Static preview with mock records. Actions show a confirmation only; nothing is saved.</DemoNotice>

      <AuditSummaryPanel audit={audit} />

      <RoutingPanel status={audit.status} routing={AUDIT_ROUTING} />

      <div className="mb-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <SectionCard title="Workflow">
          <AuditWorkflow audit={audit} />
        </SectionCard>
        <section aria-label="Next step" className="flex flex-col justify-between gap-3 rounded-xl border border-primary/25 bg-primary/5 p-5">
          <div className="flex items-start gap-3">
            <ClipboardCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
            <div className="flex flex-col gap-0.5">
              <h2 className="text-sm font-semibold text-foreground">{step.title}</h2>
              <p className="text-sm text-muted-foreground text-pretty">{step.body}</p>
            </div>
          </div>
          <Button size="sm" variant="outline" className="self-start bg-card" onClick={act}>
            {step.label}
          </Button>
        </section>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)} className="min-w-0">
        <TabsList className="max-w-full overflow-x-auto">
          <TabsTrigger value="plan">Audit plan</TabsTrigger>
          <TabsTrigger value="checklist">Checklist ({audit.checklist.length})</TabsTrigger>
          <TabsTrigger value="execution">Execution</TabsTrigger>
          <TabsTrigger value="findings">Findings ({list.length})</TabsTrigger>
          <TabsTrigger value="report">Report</TabsTrigger>
          <TabsTrigger value="closure">Closure</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
        </TabsList>
        <TabsContent value="plan" className="mt-4">
          <PlanPanel audit={audit} />
        </TabsContent>
        <TabsContent value="checklist" className="mt-4">
          <ChecklistPanel audit={audit} />
        </TabsContent>
        <TabsContent value="execution" className="mt-4">
          <ExecutionPanel audit={audit} onRecordFinding={() => setRecording(true)} />
        </TabsContent>
        <TabsContent value="findings" className="mt-4">
          <FindingsPanel audit={audit} onRecordFinding={() => setRecording(true)} />
        </TabsContent>
        <TabsContent value="report" className="mt-4">
          <ReportPanel audit={audit} />
        </TabsContent>
        <TabsContent value="closure" className="mt-4">
          <ClosurePanel audit={audit} />
        </TabsContent>
        <TabsContent value="timeline" className="mt-4">
          <TimelinePanel audit={audit} />
        </TabsContent>
      </Tabs>

      <FindingDialog open={recording} onOpenChange={setRecording} audit={audit} />
      <ConfirmDialog
        open={starting}
        onOpenChange={setStarting}
        title={`Start ${audit.id}?`}
        description="The audit moves to execution. The opening meeting time is recorded on the timeline."
        confirmLabel="Start audit"
        onConfirm={() => toast.success(staticNotice(`${audit.id} started`))}
      />
    </>
  )
}
