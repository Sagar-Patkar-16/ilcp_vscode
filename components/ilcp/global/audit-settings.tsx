'use client'

import Link from 'next/link'
import { toast } from 'sonner'
import { Download, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { StatusBadge } from '@/components/ilcp/status-badge'
import { OpsRegister } from '@/components/ilcp/ops/ops-register'
import { Detail, ProposedTag, SectionCard, staticNotice } from '@/components/ilcp/ops/ops-shared'
import { SettingsSubnav } from '@/components/ilcp/admin/admin-ui'
import { ACTIONS, RECORD_TYPES, activity, userName, type ActivityEvent } from '@/lib/admin-data'
import { categoriesConfig, departmentsConfig, sites, statusLabelsConfig } from '@/lib/global-data'
import { formatDateTime } from '@/lib/format'

export function AuditTrailViewer() {
  return (
    <OpsRegister<ActivityEvent>
      breadcrumbs={[{ label: 'Administration', href: '/settings' }, { label: 'Audit trail' }]}
      eyebrow="Administration"
      title="Audit trail viewer"
      description="Who did what, to which record, and when. Entries are illustrative and read-only."
      subnav={
        <div className="flex flex-col gap-4">
          <SettingsSubnav />
          <DemoNotice>Illustrative audit trail. Fields marked proposed (IP address, proposed action types) are not specified in the reference.</DemoNotice>
        </div>
      }
      newHref="/settings/audit-trail"
      newLabel="Export extract"
      rows={activity}
      getRowId={(r) => r.id}
      noun="events"
      searchPlaceholder="Search user, record ID or summary"
      searchText={(r) => [r.userId, userName(r.userId), r.recordId, r.summary, r.id]}
      filters={[
        { id: 'action', label: 'Action', options: ACTIONS, get: (r) => r.action },
        { id: 'type', label: 'Record type', options: RECORD_TYPES, get: (r) => r.recordType },
      ]}
      defaultSort={{ id: 'at', direction: 'desc' }}
      columns={[
        { id: 'at', header: 'Timestamp (UTC)', cell: (r) => <span className="whitespace-nowrap tabular-nums">{formatDateTime(r.at)}</span>, sortValue: (r) => r.at },
        {
          id: 'user',
          header: 'User',
          cell: (r) => (
            <Link href={`/settings/users/${r.userId}`} className="flex flex-col hover:underline">
              <span className="font-medium text-primary">{userName(r.userId)}</span>
              <span className="font-mono text-xs text-muted-foreground">{r.userId}</span>
            </Link>
          ),
          sortValue: (r) => r.userId,
        },
        {
          id: 'action',
          header: 'Action',
          cell: (r) => (
            <span className="flex items-center gap-1.5">
              <StatusBadge tone={r.action.includes('failed') || r.action === 'Delete' ? 'danger' : r.action === 'Approve' || r.action === 'Sign' ? 'success' : 'neutral'}>{r.action}</StatusBadge>
              {r.proposed && <ProposedTag />}
            </span>
          ),
          sortValue: (r) => r.action,
        },
        { id: 'type', header: 'Record type', cell: (r) => r.recordType, sortValue: (r) => r.recordType },
        { id: 'record', header: 'Record ID', cell: (r) => <span className="font-mono text-xs">{r.recordId}</span>, sortValue: (r) => r.recordId },
        { id: 'summary', header: 'Event summary', cell: (r) => <span className="text-sm">{r.summary}</span> },
        { id: 'ip', header: 'IP address', cell: (r) => <span className="font-mono text-xs text-muted-foreground">{r.ip}</span> },
      ]}
    />
  )
}

export function SystemSettings() {
  const notify = (m: string) => toast.success(staticNotice(m))
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Administration' }]}
        eyebrow="Administration"
        title="System settings"
        description="Organization and site configuration, departments, categories and status labels."
        actions={
          <Button variant="outline" onClick={() => notify('Configuration export prepared')}>
            <Download data-icon="inline-start" />
            Export configuration
          </Button>
        }
      />
      <SettingsSubnav />
      <div className="flex flex-col gap-6">
        <DemoNotice>Configuration is illustrative. Changes here are not saved and do not alter other screens.</DemoNotice>

        <SectionCard title="Organization" action={<Button variant="outline" size="sm" onClick={() => notify('Organization details saved')}>Edit</Button>}>
          <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Detail label="Organization name">ILCP Pharmaceuticals Ltd.</Detail>
            <Detail label="Default time zone">UTC (displayed in local site time)</Detail>
            <Detail label="Date format">DD MMM YYYY</Detail>
            <Detail label="Default language">English (UK)</Detail>
            <Detail label="Record ID prefix">{'<MODULE>-<YY>-<SEQ>'}</Detail>
            <Detail label="Session timeout"><span className="flex items-center gap-2">15 minutes <ProposedTag /></span></Detail>
            <Detail label="Password expiry"><span className="flex items-center gap-2">90 days <ProposedTag /></span></Detail>
            <Detail label="Audit trail retention"><span className="flex items-center gap-2">Life of record + 5 years <ProposedTag /></span></Detail>
          </dl>
        </SectionCard>

        <SectionCard title="Sites" description={`${sites.length} sites configured`} action={<Button variant="outline" size="sm" onClick={() => notify('New site draft created')}><Plus data-icon="inline-start" />Add site</Button>}>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full min-w-[40rem] text-sm">
              <caption className="sr-only">Configured sites</caption>
              <thead className="bg-muted/50 text-xs">
                <tr>
                  {['Code', 'Site', 'Type', 'Time zone', 'Users', 'Status'].map((h) => <th key={h} scope="col" className="px-3 py-2 text-left font-medium">{h}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y">
                {sites.map((s) => (
                  <tr key={s.code}>
                    <td className="px-3 py-2 font-mono text-xs">{s.code}</td>
                    <th scope="row" className="px-3 py-2 text-left font-medium">{s.name}</th>
                    <td className="px-3 py-2 text-muted-foreground">{s.type}</td>
                    <td className="px-3 py-2 text-xs">{s.timezone}</td>
                    <td className="px-3 py-2 tabular-nums">{s.users}</td>
                    <td className="px-3 py-2"><StatusBadge tone={s.status === 'Active' ? 'success' : 'warning'}>{s.status}</StatusBadge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>

        <div className="grid gap-6 lg:grid-cols-2">
          <SectionCard title="Departments" action={<Button variant="outline" size="sm" onClick={() => notify('New department draft created')}><Plus data-icon="inline-start" />Add</Button>}>
            <ul className="flex flex-col divide-y">
              {departmentsConfig.map((d) => (
                <li key={d.code} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span className="flex items-center gap-3">
                    <span className="w-10 font-mono text-xs text-muted-foreground">{d.code}</span>
                    <span className="flex flex-col">
                      <span className="font-medium">{d.name}</span>
                      <span className="text-xs text-muted-foreground">{`Head: ${d.head}`}</span>
                    </span>
                  </span>
                  <span className="text-xs tabular-nums text-muted-foreground">{`${d.users} users`}</span>
                </li>
              ))}
            </ul>
          </SectionCard>

          <SectionCard title="Status labels" description="Shared lifecycle labels and their display tone.">
            <ul className="flex flex-col divide-y">
              {statusLabelsConfig.map((s) => (
                <li key={s.label} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <StatusBadge tone={s.tone}>{s.label}</StatusBadge>
                  <span className="text-right text-xs text-muted-foreground">{s.usedIn}</span>
                </li>
              ))}
            </ul>
          </SectionCard>
        </div>

        <SectionCard title="Categories" description="Picklist values used across modules.">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {categoriesConfig.map((c) => (
              <div key={c.group} className="flex flex-col gap-2 rounded-lg border p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold">{c.group}</h3>
                  <button type="button" className="text-xs text-primary hover:underline" onClick={() => notify(`${c.group} updated`)}>Edit</button>
                </div>
                <ul className="flex flex-wrap gap-1.5">
                  {c.values.map((v) => <li key={v} className="rounded-md bg-muted px-2 py-0.5 text-xs">{v}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </>
  )
}
