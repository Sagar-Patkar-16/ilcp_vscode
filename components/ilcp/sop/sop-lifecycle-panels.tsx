// 'use client'

// import Link from 'next/link'
// import { useState } from 'react'
// import { toast } from 'sonner'
// import { Archive, BadgeCheck, FileX2, Megaphone, Send } from 'lucide-react'
// import { Button } from '@/components/ui/button'
// import { DataTable, type DataTableColumn } from '@/components/ilcp/data-table'
// import { ConfirmDialog } from '@/components/ilcp/confirm-dialog'
// import { StatusBadge } from '@/components/ilcp/status-badge'
// import { SectionCard, SopDocumentPreview, SopStatusBadge, TrainingBadge, staticNotice } from '@/components/ilcp/sop/sop-shared'
// import { SopEsignDialog } from '@/components/ilcp/sop/sop-esign-dialog'
// import { Detail } from '@/components/ilcp/sop/sop-review-panels'
// import { cn } from '@/lib/utils'
// import { formatDate } from '@/lib/format'
// import { getSop, type DistributionEntry, type Sop, type SopVersion, type TrainingEntry } from '@/lib/sop-data'

// const distributionColumns: DataTableColumn<DistributionEntry>[] = [
//   { id: 'recipient', header: 'Recipient', cell: (d) => <span className="flex flex-col"><span className="font-medium">{d.recipient}</span><span className="text-xs text-muted-foreground">{d.department}</span></span> },
//   { id: 'type', header: 'Copy type', cell: (d) => d.copyType },
//   { id: 'copy', header: 'Copy no.', cell: (d) => <span className="font-mono text-xs">{d.copyNumber ?? '—'}</span> },
//   { id: 'location', header: 'Location', cell: (d) => d.location },
//   { id: 'status', header: 'Status', cell: (d) => <StatusBadge tone={d.status === 'Issued' ? 'success' : d.status === 'Retrieved' ? 'neutral' : 'warning'}>{d.status}</StatusBadge> },
// ]

// const trainingColumns: DataTableColumn<TrainingEntry>[] = [
//   { id: 'employee', header: 'Employee', cell: (t) => <span className="flex flex-col"><span className="font-medium">{t.employee}</span><span className="text-xs text-muted-foreground">{t.role}</span></span> },
//   { id: 'department', header: 'Department', cell: (t) => t.department },
//   { id: 'due', header: 'Due', cell: (t) => formatDate(t.dueAt) },
//   { id: 'status', header: 'Training', cell: (t) => <TrainingBadge status={t.status} /> },
//   { id: 'ack', header: 'Acknowledged', cell: (t) => (t.acknowledgedAt ? formatDate(t.acknowledgedAt) : '—') },
// ]

// export function TrainingSummary({ sop }: { sop: Sop }) {
//   const total = sop.training.length
//   const done = sop.training.filter((t) => t.status === 'Completed').length
//   const overdue = sop.training.filter((t) => t.status === 'Overdue').length
//   const pct = total ? Math.round((done / total) * 100) : 0
//   return (
//     <div className="flex flex-col gap-2">
//       <div className="flex items-baseline justify-between text-sm">
//         <span className="font-medium text-foreground">
//           <span className="tabular-nums">{done}</span> of <span className="tabular-nums">{total}</span> acknowledged
//         </span>
//         <span className="tabular-nums text-muted-foreground">{pct}%</span>
//       </div>
//       <div role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Training completion" className="h-2 overflow-hidden rounded-full bg-muted">
//         <div className="h-full rounded-full bg-success" style={{ width: `${pct}%` }} />
//       </div>
//       {overdue > 0 && <p className="text-xs font-medium text-destructive">{overdue} overdue</p>}
//     </div>
//   )
// }

// export function SopIssuancePanel({ sop }: { sop: Sop }) {
//   const [signing, setSigning] = useState(false)
//   const canIssue = sop.status === 'Approved'
//   const issued = sop.status === 'Issued' || sop.status === 'Under Revision'

//   return (
//     <div className="flex flex-col gap-6">
//       <SectionCard
//         title="Issuance"
//         description={canIssue ? 'Approved and ready to issue. Publishing makes this version effective and assigns training.' : issued ? 'This version is in force.' : 'Issuance is available once the SOP is Approved.'}
//         action={
//           canIssue && (
//             <Button size="sm" onClick={() => setSigning(true)}>
//               <Megaphone data-icon="inline-start" />
//               Issue and publish
//             </Button>
//           )
//         }
//       >
//         <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
//           <Detail label="Active version">
//             <span className="font-medium">{issued ? sop.versions.find((v) => v.state === 'Current')?.version ?? sop.version : canIssue ? `${sop.version} (pending issue)` : '—'}</span>
//           </Detail>
//           <Detail label="Publication date">{sop.publishedAt ? formatDate(sop.publishedAt) : canIssue ? 'On issue' : '—'}</Detail>
//           <Detail label="Effective date">{sop.effectiveDate ? formatDate(sop.effectiveDate) : '—'}</Detail>
//           <Detail label="Controlled copy">
//             <span className={cn('inline-flex items-center gap-1.5 font-medium', sop.controlledCopy ? 'text-success' : 'text-muted-foreground')}>
//               <BadgeCheck className="size-4" aria-hidden />
//               {sop.controlledCopy ? 'Controlled copy issued' : 'Not a controlled copy'}
//             </span>
//           </Detail>
//         </dl>
//       </SectionCard>

//       <SectionCard title="Distribution list" description="Where copies of this SOP are held.">
//         <DataTable caption={`Distribution list for ${sop.number}`} columns={distributionColumns} rows={sop.distribution} getRowId={(d) => d.id} />
//       </SectionCard>

//       <SectionCard
//         title="Training and acknowledgement"
//         description="Employees assigned read-and-understood training for this version."
//         action={
//           <Button variant="outline" size="sm" onClick={() => toast.success(staticNotice('Training reminders sent'))}>
//             <Send data-icon="inline-start" />
//             Send reminders
//           </Button>
//         }
//       >
//         <TrainingSummary sop={sop} />
//         <DataTable caption={`Training assignments for ${sop.number}`} columns={trainingColumns} rows={sop.training} getRowId={(t) => t.id} />
//       </SectionCard>

//       <SopEsignDialog sop={sop} open={signing} onOpenChange={setSigning} signer="Dr. Meera Iyer" action="You are issuing" onSigned={() => toast.success(staticNotice(`${sop.number} issued`))} />
//     </div>
//   )
// }

// const versionColumns: DataTableColumn<SopVersion>[] = [
//   { id: 'version', header: 'Version', cell: (v) => <span className="font-medium tabular-nums">{v.version}</span> },
//   { id: 'state', header: 'State', cell: (v) => <StatusBadge tone={v.state === 'Current' ? 'success' : v.state === 'Proposed' ? 'warning' : 'neutral'}>{v.state}</StatusBadge> },
//   { id: 'author', header: 'Author', cell: (v) => v.author },
//   { id: 'effective', header: 'Effective', cell: (v) => (v.effectiveDate ? formatDate(v.effectiveDate) : '—') },
//   { id: 'archived', header: 'Archived', cell: (v) => (v.archivedAt ? formatDate(v.archivedAt) : '—') },
//   { id: 'summary', header: 'Change summary', className: 'min-w-64 whitespace-normal', cell: (v) => <span className="text-sm text-muted-foreground">{v.changeSummary}</span> },
// ]

// export function SopRevisionPanel({ sop }: { sop: Sop }) {
//   const proposed = sop.proposedSections
//   const current = sop.versions.find((v) => v.state === 'Current')
//   const next = sop.versions.find((v) => v.state === 'Proposed')
//   const changed = new Set(proposed?.filter((p) => sop.sections.find((s) => s.heading === p.heading)?.body !== p.body).map((p) => p.heading))

//   return (
//     <div className="flex flex-col gap-6">
//       {proposed && next ? (
//         <>
//           <SectionCard title="Revision notes" description={`Version ${current?.version ?? sop.version} → ${next.version}`}>
//             <dl className="grid gap-4 md:grid-cols-2">
//               <Detail label="Change summary">
//                 <span className="text-pretty">{next.changeSummary}</span>
//               </Detail>
//               <Detail label="Revision notes">
//                 <span className="text-pretty">{sop.revisionNotes ?? '—'}</span>
//               </Detail>
//               <Detail label="Changed sections">
//                 <span className="flex flex-wrap gap-1.5">
//                   {[...changed].map((h) => (
//                     <StatusBadge key={h} tone="warning">
//                       {h}
//                     </StatusBadge>
//                   ))}
//                 </span>
//               </Detail>
//               <Detail label="Revision started">{sop.revisionStartedAt ? formatDate(sop.revisionStartedAt) : '—'}</Detail>
//             </dl>
//           </SectionCard>
//           <div className="grid gap-6 xl:grid-cols-2">
//             <div className="flex flex-col gap-2">
//               <h2 className="text-sm font-semibold text-foreground">Previous · version {current?.version ?? sop.version} (in force)</h2>
//               <SopDocumentPreview sop={sop} version={current?.version} />
//             </div>
//             <div className="flex flex-col gap-2">
//               <h2 className="text-sm font-semibold text-foreground">
//                 Proposed · version {next.version} <span className="font-normal text-muted-foreground">(changed sections highlighted)</span>
//               </h2>
//               <SopDocumentPreview sop={{ ...sop, controlledCopy: false, effectiveDate: undefined }} sections={proposed} version={next.version} highlight={changed} />
//             </div>
//           </div>
//         </>
//       ) : (
//         <SectionCard title="Revision comparison" description="No revision is in progress for this SOP.">
//           <p className="text-sm text-muted-foreground">
//             A side-by-side comparison appears here once a revision is started. See{' '}
//             <Link href="/sop-issuance/SOP-EN-031?tab=revisions" className="font-medium text-primary underline-offset-4 hover:underline">
//               SOP-EN-031
//             </Link>{' '}
//             for an example.
//           </p>
//         </SectionCard>
//       )}
//       <SectionCard title="Version history" description="Current, proposed and archived versions.">
//         <DataTable caption={`Version history for ${sop.number}`} columns={versionColumns} rows={sop.versions} getRowId={(v) => v.version} />
//       </SectionCard>
//     </div>
//   )
// }

// export function SopObsoletePanel({ sop }: { sop: Sop }) {
//   const [requesting, setRequesting] = useState(false)
//   const o = sop.obsolete
//   const replacement = o?.replacement && getSop(o.replacement.number)

//   if (!o) {
//     return (
//       <SectionCard
//         title="Obsolescence"
//         description="This SOP is not obsolete."
//         action={
//           (sop.status === 'Issued' || sop.status === 'Under Revision') && (
//             <Button variant="outline" size="sm" onClick={() => setRequesting(true)}>
//               <FileX2 data-icon="inline-start" />
//               Request obsolescence
//             </Button>
//           )
//         }
//       >
//         <p className="text-sm text-muted-foreground">
//           An obsolete SOP shows its reason, replacement and archive details here. See{' '}
//           <Link href="/sop-issuance/SOP-QA-018?tab=obsolete" className="font-medium text-primary underline-offset-4 hover:underline">
//             SOP-QA-018
//           </Link>{' '}
//           for an example.
//         </p>
//         <ConfirmDialog
//           open={requesting}
//           onOpenChange={setRequesting}
//           title={`Request obsolescence of ${sop.number}?`}
//           description="QA approves the request. Then controlled copies are retrieved and the SOP is archived."
//           confirmLabel="Submit request"
//           destructive
//           commentLabel="Obsolescence reason"
//           onConfirm={() => toast.success(staticNotice('Obsolescence requested'))}
//         />
//       </SectionCard>
//     )
//   }

//   return (
//     <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
//       <div className="flex flex-col gap-6">
//         <SectionCard title="Obsolescence record" action={<SopStatusBadge status="Obsolete" />}>
//           <dl className="grid gap-4 sm:grid-cols-2">
//             <Detail label="Obsolescence reason" className="sm:col-span-2">
//               <span className="text-pretty">{o.reason}</span>
//             </Detail>
//             <Detail label="Replacement SOP">
//               {o.replacement ? (
//                 replacement ? (
//                   <Link href={`/sop-issuance/${replacement.id}`} className="font-medium text-primary underline-offset-4 hover:underline">
//                     {o.replacement.number} · {o.replacement.title}
//                   </Link>
//                 ) : (
//                   `${o.replacement.number} · ${o.replacement.title}`
//                 )
//               ) : (
//                 'None (withdrawn)'
//               )}
//             </Detail>
//             <Detail label="Archive date">{formatDate(o.archivedAt)}</Detail>
//             <Detail label="Requested by">{o.requestedBy}</Detail>
//             <Detail label="Approved by">{o.approvedBy}</Detail>
//             <Detail label="Archive location">{o.archiveLocation}</Detail>
//             <Detail label="Retain until">{formatDate(o.retentionUntil)}</Detail>
//           </dl>
//         </SectionCard>
//         <SectionCard title="Copy retrieval" description="Controlled copies retrieved and stamped OBSOLETE.">
//           <DataTable caption={`Retrieved copies of ${sop.number}`} columns={distributionColumns} rows={sop.distribution} getRowId={(d) => d.id} />
//         </SectionCard>
//       </div>
//       <SectionCard title="History" className="h-fit" action={<Archive className="size-4 text-muted-foreground" aria-hidden />}>
//         <EventList sop={sop} />
//       </SectionCard>
//     </div>
//   )
// }

// export function EventList({ sop }: { sop: Sop }) {
//   const events = [...sop.events].reverse()
//   if (events.length === 0) return <p className="text-sm text-muted-foreground">No activity recorded.</p>
//   return (
//     <ol className="flex flex-col">
//       {events.map((e, i) => (
//         <li key={`${e.at}-${i}`} className="relative flex gap-3 pb-4 last:pb-0">
//           {i < events.length - 1 && <span aria-hidden className="absolute left-[5px] top-3 h-full w-px bg-border" />}
//           <span aria-hidden className="mt-1.5 size-2.5 shrink-0 rounded-full border-2 border-primary bg-card" />
//           <div className="flex min-w-0 flex-col gap-0.5 text-sm">
//             <span className="font-medium text-foreground">{e.action}</span>
//             {e.detail && <span className="text-pretty text-muted-foreground">{e.detail}</span>}
//             <span className="text-xs text-muted-foreground">
//               {e.actor} · {formatDate(e.at)}
//             </span>
//           </div>
//         </li>
//       ))}
//     </ol>
//   )
// }

'use client'

import Link from 'next/link'
import { useState } from 'react'
import { toast } from 'sonner'
import { Archive, BadgeCheck, BellRing, Copy, FileCheck2, FileX2, GraduationCap, Megaphone, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DataTable, type DataTableColumn } from '@/components/ilcp/data-table'
import { ConfirmDialog } from '@/components/ilcp/confirm-dialog'
import { StatusBadge } from '@/components/ilcp/status-badge'
import { SectionCard, SopDocumentPreview, SopStatusBadge, TrainingBadge, staticNotice } from '@/components/ilcp/sop/sop-shared'
import { SopEsignDialog } from '@/components/ilcp/sop/sop-esign-dialog'
import { Detail } from '@/components/ilcp/sop/sop-review-panels'
import { cn } from '@/lib/utils'
import { formatDate } from '@/lib/format'
import { getSop, type DistributionEntry, type Sop, type SopVersion, type TrainingEntry } from '@/lib/sop-data'

const distributionColumns: DataTableColumn<DistributionEntry>[] = [
  { id: 'recipient', header: 'Recipient', cell: (d) => <span className="flex flex-col"><span className="font-medium">{d.recipient}</span><span className="text-xs text-muted-foreground">{d.department}</span></span> },
  { id: 'type', header: 'Copy type', cell: (d) => d.copyType },
  { id: 'copy', header: 'Copy no.', cell: (d) => <span className="font-mono text-xs">{d.copyNumber ?? '—'}</span> },
  { id: 'location', header: 'Location', cell: (d) => d.location },
  { id: 'status', header: 'Status', cell: (d) => <StatusBadge tone={d.status === 'Issued' ? 'success' : d.status === 'Retrieved' ? 'neutral' : 'warning'}>{d.status}</StatusBadge> },
]

const trainingColumns: DataTableColumn<TrainingEntry>[] = [
  { id: 'employee', header: 'Employee', cell: (t) => <span className="flex flex-col"><span className="font-medium">{t.employee}</span><span className="text-xs text-muted-foreground">{t.role}</span></span> },
  { id: 'department', header: 'Department', cell: (t) => t.department },
  { id: 'due', header: 'Due', cell: (t) => formatDate(t.dueAt) },
  { id: 'status', header: 'Training', cell: (t) => <TrainingBadge status={t.status} /> },
  { id: 'ack', header: 'Acknowledged', cell: (t) => (t.acknowledgedAt ? formatDate(t.acknowledgedAt) : '—') },
]

export function TrainingSummary({ sop }: { sop: Sop }) {
  const total = sop.training.length
  const done = sop.training.filter((t) => t.status === 'Completed').length
  const overdue = sop.training.filter((t) => t.status === 'Overdue').length
  const pct = total ? Math.round((done / total) * 100) : 0
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-medium text-foreground">
          <span className="tabular-nums">{done}</span> of <span className="tabular-nums">{total}</span> completed in TMS
        </span>
        <span className="tabular-nums text-muted-foreground">{pct}%</span>
      </div>
      <div role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="TMS training completion" className="h-2 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-success" style={{ width: `${pct}%` }} />
      </div>
      {overdue > 0 && <p className="text-xs font-medium text-destructive">{overdue} overdue in TMS</p>}
    </div>
  )
}

export function SopIssuancePanel({ sop }: { sop: Sop }) {
  const [signing, setSigning] = useState(false)
  const [copyMode, setCopyMode] = useState<'Controlled Copy' | 'Uncontrolled Copy'>('Controlled Copy')
  const [qaVerified, setQaVerified] = useState(sop.status === 'Issued' || sop.status === 'Under Revision')

  const totalTrainees = sop.training.length
  const completedTrainees = sop.training.filter((t) => t.status === 'Completed').length
  const allTrained = totalTrainees === 0 || completedTrainees === totalTrainees
  const canIssue = sop.status === 'Approved'
  const issued = sop.status === 'Issued' || sop.status === 'Under Revision'

  return (
    <div className="flex flex-col gap-6">
      <SectionCard
        title="SOP Issuance & Effectiveness Gate"
        description={
          canIssue
            ? allTrained || qaVerified
              ? 'TMS training verified. QA can make this SOP Effective (auto-obsoleting earlier version and populating Next Revision Date).'
              : 'Held at 75% (DMS Authorized). Till the completion of training of all applicable individuals in TMS, SOP shall not be made effective.'
            : issued
              ? 'Effective (100%) — earlier version automatically Obsolete, SOP Index updated with Next Review Date.'
              : 'Issuance unlocks after DMS Head QA Authorization (75%) and TMS Training completion.'
        }
        action={
          <div className="flex flex-wrap gap-2">
            {canIssue && !allTrained && !qaVerified && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setQaVerified(true)
                  toast.success(staticNotice(`In-app notification sent to QA: TMS training verified for ${sop.number}`))
                }}
              >
                <FileCheck2 data-icon="inline-start" />
                QA: Verify TMS Training
              </Button>
            )}
            {canIssue && (
              <Button size="sm" disabled={!allTrained && !qaVerified} onClick={() => setSigning(true)}>
                <Megaphone data-icon="inline-start" />
                Make Effective &amp; Issue
              </Button>
            )}
          </div>
        }
      >
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Detail label="Active version">
            <span className="font-medium">{issued ? sop.versions.find((v) => v.state === 'Current')?.version ?? sop.version : canIssue ? `${sop.version} (75% · pending TMS)` : '—'}</span>
          </Detail>
          <Detail label="Effective date">{sop.effectiveDate ? formatDate(sop.effectiveDate) : 'Auto-set on Effective'}</Detail>
          <Detail label="Next review date (Auto)">{sop.reviewDate ? formatDate(sop.reviewDate) : 'Auto-populated on Effective'}</Detail>
          <Detail label="Copy issuance status">
            <span className={cn('inline-flex items-center gap-1.5 font-medium', sop.controlledCopy ? 'text-success' : 'text-muted-foreground')}>
              <BadgeCheck className="size-4" aria-hidden />
              {sop.controlledCopy ? 'Controlled Copy Issued' : 'Uncontrolled / Pending'}
            </span>
          </Detail>
        </dl>
      </SectionCard>

      <SectionCard
        title="Copy Issuance (Controlled vs. Uncontrolled Copy)"
        description="Issue Controlled Copies (tracked for system retrieval on obsolescence) or Uncontrolled Copies for reference."
        action={
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant={copyMode === 'Controlled Copy' ? 'default' : 'outline'}
              onClick={() => {
                setCopyMode('Controlled Copy')
                toast.success(staticNotice(`Controlled Copy issued for ${sop.number} — in-app notification sent to recipients`))
              }}
            >
              <BadgeCheck data-icon="inline-start" />
              Issue Controlled Copy
            </Button>
            <Button
              size="sm"
              variant={copyMode === 'Uncontrolled Copy' ? 'default' : 'outline'}
              onClick={() => {
                setCopyMode('Uncontrolled Copy')
                toast.success(staticNotice(`Uncontrolled Copy generated for ${sop.number} (stamped UNCONTROLLED)`))
              }}
            >
              <Copy data-icon="inline-start" />
              Issue Uncontrolled Copy
            </Button>
          </div>
        }
      >
        <DataTable caption={`Distribution list for ${sop.number}`} columns={distributionColumns} rows={sop.distribution} getRowId={(d) => d.id} />
      </SectionCard>

      <SectionCard
        title="TMS Integration — Training & Acknowledgement"
        description="Integration with TMS: Author/designee schedules training in TMS; in-app notifications are sent to attendees."
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" render={<Link href="/training/new" />} nativeButton={false}>
              <GraduationCap data-icon="inline-start" />
              Schedule in TMS
            </Button>
            <Button variant="outline" size="sm" onClick={() => toast.success(staticNotice('In-app training notifications sent to attendees'))}>
              <BellRing data-icon="inline-start" />
              Notify Attendees
            </Button>
          </div>
        }
      >
        <TrainingSummary sop={sop} />
        <DataTable caption={`Training assignments for ${sop.number}`} columns={trainingColumns} rows={sop.training} getRowId={(t) => t.id} />
      </SectionCard>

      <SopEsignDialog
        sop={sop}
        open={signing}
        onOpenChange={setSigning}
        signer="Dr. Meera Iyer"
        action="You are making effective and issuing"
        onSigned={() =>
          toast.success(
            staticNotice(
              `${sop.number} is now Effective (${copyMode}) — earlier version auto-Obsolete, SOP Index updated, in-app notifications sent`,
            ),
          )
        }
      />
    </div>
  )
}

const versionColumns: DataTableColumn<SopVersion>[] = [
  { id: 'version', header: 'Version', cell: (v) => <span className="font-medium tabular-nums">{v.version}</span> },
  { id: 'state', header: 'State', cell: (v) => <StatusBadge tone={v.state === 'Current' ? 'success' : v.state === 'Proposed' ? 'warning' : 'neutral'}>{v.state}</StatusBadge> },
  { id: 'author', header: 'Author', cell: (v) => v.author },
  { id: 'effective', header: 'Effective', cell: (v) => (v.effectiveDate ? formatDate(v.effectiveDate) : '—') },
  { id: 'archived', header: 'Archived', cell: (v) => (v.archivedAt ? formatDate(v.archivedAt) : '—') },
  { id: 'summary', header: 'Change summary', className: 'min-w-64 whitespace-normal', cell: (v) => <span className="text-sm text-muted-foreground">{v.changeSummary}</span> },
]

export function SopRevisionPanel({ sop }: { sop: Sop }) {
  const proposed = sop.proposedSections
  const current = sop.versions.find((v) => v.state === 'Current')
  const next = sop.versions.find((v) => v.state === 'Proposed')
  const changed = new Set(proposed?.filter((p) => sop.sections.find((s) => s.heading === p.heading)?.body !== p.body).map((p) => p.heading))

  return (
    <div className="flex flex-col gap-6">
      {proposed && next ? (
        <>
          <SectionCard title="Revision notes" description={`Version ${current?.version ?? sop.version} → ${next.version}`}>
            <dl className="grid gap-4 md:grid-cols-2">
              <Detail label="Change summary">
                <span className="text-pretty">{next.changeSummary}</span>
              </Detail>
              <Detail label="Revision notes">
                <span className="text-pretty">{sop.revisionNotes ?? '—'}</span>
              </Detail>
              <Detail label="Changed sections">
                <span className="flex flex-wrap gap-1.5">
                  {[...changed].map((h) => (
                    <StatusBadge key={h} tone="warning">
                      {h}
                    </StatusBadge>
                  ))}
                </span>
              </Detail>
              <Detail label="Revision started">{sop.revisionStartedAt ? formatDate(sop.revisionStartedAt) : '—'}</Detail>
            </dl>
          </SectionCard>
          <div className="grid gap-6 xl:grid-cols-2">
            <div className="flex flex-col gap-2">
              <h2 className="text-sm font-semibold text-foreground">Previous · version {current?.version ?? sop.version} (in force)</h2>
              <SopDocumentPreview sop={sop} version={current?.version} />
            </div>
            <div className="flex flex-col gap-2">
              <h2 className="text-sm font-semibold text-foreground">
                Proposed · version {next.version} <span className="font-normal text-muted-foreground">(changed sections highlighted)</span>
              </h2>
              <SopDocumentPreview sop={{ ...sop, controlledCopy: false, effectiveDate: undefined }} sections={proposed} version={next.version} highlight={changed} />
            </div>
          </div>
        </>
      ) : (
        <SectionCard title="Revision comparison" description="No revision is in progress for this SOP.">
          <p className="text-sm text-muted-foreground">
            A side-by-side comparison appears here once a revision is started. See{' '}
            <Link href="/sop-issuance/SOP-EN-031?tab=revisions" className="font-medium text-primary underline-offset-4 hover:underline">
              SOP-EN-031
            </Link>{' '}
            for an example.
          </p>
        </SectionCard>
      )}
      <SectionCard title="Version history" description="Current, proposed and archived versions.">
        <DataTable caption={`Version history for ${sop.number}`} columns={versionColumns} rows={sop.versions} getRowId={(v) => v.version} />
      </SectionCard>
    </div>
  )
}

export function SopObsoletePanel({ sop }: { sop: Sop }) {
  const [requesting, setRequesting] = useState(false)
  const o = sop.obsolete
  const replacement = o?.replacement && getSop(o.replacement.number)

  if (!o) {
    return (
      <SectionCard
        title="Archival & Retrieval"
        description="Once a newer version becomes Effective, this version becomes Obsolete automatically and issued copies are retrieved by the system."
        action={
          (sop.status === 'Issued' || sop.status === 'Under Revision') && (
            <Button variant="outline" size="sm" onClick={() => setRequesting(true)}>
              <FileX2 data-icon="inline-start" />
              Retrieve Copies &amp; Archive
            </Button>
          )
        }
      >
        <p className="text-sm text-muted-foreground">
          An obsolete SOP shows its system copy retrieval log, replacement SOP, and restricted archive details here. See{' '}
          <Link href="/sop-issuance/SOP-QA-018?tab=obsolete" className="font-medium text-primary underline-offset-4 hover:underline">
            SOP-QA-018
          </Link>{' '}
          for an example.
        </p>
        <ConfirmDialog
          open={requesting}
          onOpenChange={setRequesting}
          title={`Retrieve issued copies & archive ${sop.number}?`}
          description="Issued copies will be retrieved by the system, the SOP will be archived as Obsolete (accessible to QA/Admin only), and in-app notifications will be sent."
          confirmLabel="Retrieve & Archive"
          destructive
          commentLabel="Obsolescence / archival reason"
          onConfirm={() => toast.success(staticNotice('System copy retrieval triggered and archival notification sent to QA'))}
        />
      </SectionCard>
    )
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex flex-col gap-6">
        <SectionCard title="Archival & Obsolescence Record" description="Obsolete version is archived and accessible to authorized QA & Audit roles only." action={<SopStatusBadge status="Obsolete" />}>
          <dl className="grid gap-4 sm:grid-cols-2">
            <Detail label="Obsolescence reason" className="sm:col-span-2">
              <span className="text-pretty">{o.reason}</span>
            </Detail>
            <Detail label="Replacement SOP">
              {o.replacement ? (
                replacement ? (
                  <Link href={`/sop-issuance/${replacement.id}`} className="font-medium text-primary underline-offset-4 hover:underline">
                    {o.replacement.number} · {o.replacement.title}
                  </Link>
                ) : (
                  `${o.replacement.number} · ${o.replacement.title}`
                )
              ) : (
                'None (withdrawn)'
              )}
            </Detail>
            <Detail label="Archive date">{formatDate(o.archivedAt)}</Detail>
            <Detail label="Requested by">{o.requestedBy}</Detail>
            <Detail label="Approved by">{o.approvedBy}</Detail>
            <Detail label="Archive location">{o.archiveLocation}</Detail>
            <Detail label="Retain until">{formatDate(o.retentionUntil)}</Detail>
          </dl>
        </SectionCard>
        <SectionCard
          title="System Copy Retrieval Log"
          description="Issued copies retrieved back by the system and stamped OBSOLETE."
          action={
            <Button size="sm" variant="outline" onClick={() => toast.success(staticNotice('In-app retrieval confirmation sent to copy holders'))}>
              <RotateCcw data-icon="inline-start" />
              Verify Retrieval
            </Button>
          }
        >
          <DataTable caption={`Retrieved copies of ${sop.number}`} columns={distributionColumns} rows={sop.distribution} getRowId={(d) => d.id} />
        </SectionCard>
      </div>
      <SectionCard title="History" className="h-fit" action={<Archive className="size-4 text-muted-foreground" aria-hidden />}>
        <EventList sop={sop} />
      </SectionCard>
    </div>
  )
}

export function EventList({ sop }: { sop: Sop }) {
  const events = [...sop.events].reverse()
  if (events.length === 0) return <p className="text-sm text-muted-foreground">No activity recorded.</p>
  return (
    <ol className="flex flex-col">
      {events.map((e, i) => (
        <li key={`${e.at}-${i}`} className="relative flex gap-3 pb-4 last:pb-0">
          {i < events.length - 1 && <span aria-hidden className="absolute left-[5px] top-3 h-full w-px bg-border" />}
          <span aria-hidden className="mt-1.5 size-2.5 shrink-0 rounded-full border-2 border-primary bg-card" />
          <div className="flex min-w-0 flex-col gap-0.5 text-sm">
            <span className="font-medium text-foreground">{e.action}</span>
            {e.detail && <span className="text-pretty text-muted-foreground">{e.detail}</span>}
            <span className="text-xs text-muted-foreground">
              {e.actor} · {formatDate(e.at)}
            </span>
          </div>
        </li>
      ))}
    </ol>
  )
}