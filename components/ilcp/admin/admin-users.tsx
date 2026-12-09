'use client'

import Link from 'next/link'
import { notFound } from 'next/navigation'
import { toast } from 'sonner'
import { KeyRound, Lock, Pencil, ShieldCheck, Unlock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageHeader } from '@/components/ilcp/page-header'
import { DataTable } from '@/components/ilcp/data-table'
import { StatusBadge } from '@/components/ilcp/status-badge'
import { OpsRegister } from '@/components/ilcp/ops/ops-register'
import { OpsForm, type FormSectionDef } from '@/components/ilcp/ops/ops-form'
import { Detail, ProposedTag, SectionCard, staticNotice } from '@/components/ilcp/ops/ops-shared'
import { RoleBadge, SettingsSubnav, UserAvatar, UserStatusBadge } from '@/components/ilcp/admin/admin-ui'
import { PermissionGrid } from '@/components/ilcp/admin/admin-roles'
import { DEPARTMENTS, ROLE_NAMES, SITE_NAMES, USER_STATUSES, activity, getUser, roles, users, type ActivityEvent, type User } from '@/lib/admin-data'
import { formatDate, formatDateTime } from '@/lib/format'

export function UserRegister({ initialView }: { initialView?: string }) {
  return (
    <OpsRegister<User>
      breadcrumbs={[{ label: 'Administration', href: '/settings' }, { label: 'Users' }]}
      eyebrow="Administration"
      title="User register"
      description="Accounts, roles, status and site assignment for every ILCP user."
      subnav={<SettingsSubnav />}
      newHref="/settings/users/new"
      newLabel="Add user"
      rows={users}
      getRowId={(u) => u.id}
      noun="users"
      searchPlaceholder="Search user ID, name or email"
      searchText={(u) => [u.id, u.name, u.email]}
      filters={[
        { id: 'role', label: 'Role', options: ROLE_NAMES, get: (u) => u.role },
        { id: 'status', label: 'Status', options: USER_STATUSES, get: (u) => u.status },
        { id: 'site', label: 'Site', options: SITE_NAMES, get: (u) => u.site },
      ]}
      views={{
        active: { label: 'Active', match: (u) => u.status === 'Active' },
        attention: { label: 'Needs attention', match: (u) => u.status === 'Locked' || u.status === 'Pending activation' },
      }}
      initialView={initialView}
      defaultSort={{ id: 'name', direction: 'asc' }}
      columns={[
        { id: 'id', header: 'User ID', cell: (u) => <Link href={`/settings/users/${u.id}`} className="font-mono text-sm font-medium text-primary hover:underline">{u.id}</Link>, sortValue: (u) => u.id },
        {
          id: 'name',
          header: 'Full name',
          cell: (u) => (
            <span className="flex items-center gap-2">
              <UserAvatar name={u.name} />
              <span className="font-medium">{u.name}</span>
            </span>
          ),
          sortValue: (u) => u.name,
        },
        { id: 'email', header: 'Email', cell: (u) => <span className="text-sm text-muted-foreground">{u.email}</span>, sortValue: (u) => u.email },
        { id: 'role', header: 'Role', cell: (u) => <RoleBadge role={u.role} />, sortValue: (u) => u.role },
        { id: 'status', header: 'Status', cell: (u) => <UserStatusBadge status={u.status} />, sortValue: (u) => u.status },
        {
          id: 'dept',
          header: 'Department / site',
          cell: (u) => (
            <span className="flex flex-col">
              <span>{u.department}</span>
              <span className="text-xs text-muted-foreground">{u.site}</span>
            </span>
          ),
          sortValue: (u) => u.department,
        },
        { id: 'created', header: 'Created', cell: (u) => formatDate(u.createdAt), sortValue: (u) => u.createdAt },
      ]}
    />
  )
}

const sections: FormSectionDef[] = [
  {
    title: 'Identity',
    fields: [
      { key: 'id', label: 'User ID', required: true, placeholder: 'e.g. jdoe' },
      { key: 'name', label: 'Full name', required: true },
      { key: 'email', label: 'Email', type: 'email', required: true, wide: true },
    ],
  },
  {
    title: 'Access',
    fields: [
      { key: 'role', label: 'Role', type: 'select', options: ROLE_NAMES, required: true },
      { key: 'status', label: 'Status', type: 'select', options: USER_STATUSES, required: true },
      { key: 'department', label: 'Department', type: 'select', options: DEPARTMENTS, required: true },
      { key: 'site', label: 'Site', type: 'select', options: SITE_NAMES, required: true },
    ],
  },
  {
    title: 'Account policy',
    description: 'Not specified in the reference.',
    proposed: true,
    fields: [
      { key: 'manager', label: 'Reporting manager' },
      { key: 'mfa', label: 'Multi-factor authentication', type: 'select', options: ['Required', 'Optional'] },
      { key: 'expiry', label: 'Account expiry', type: 'date' },
      { key: 'reason', label: 'Reason for change', type: 'textarea', wide: true, placeholder: 'Captured in the audit trail' },
    ],
  },
]

export function UserForm({ id }: { id?: string }) {
  const user = id ? getUser(id) : undefined
  if (id && !user) notFound()
  const editing = Boolean(user)
  return (
    <OpsForm
      breadcrumbs={[{ label: 'Administration', href: '/settings' }, { label: 'Users', href: '/settings/users' }, ...(user ? [{ label: user.id, href: `/settings/users/${user.id}` }] : []), { label: editing ? 'Edit' : 'Add user' }]}
      eyebrow="Administration"
      title={editing ? `Edit ${user?.name}` : 'Add user'}
      description={editing ? 'Update role, status or site assignment. Changes are recorded in the audit trail.' : 'Create an account and assign a role. The user receives an activation email (illustrative).'}
      subnav={<SettingsSubnav />}
      sections={sections}
      initial={user ? { id: user.id, name: user.name, email: user.email, role: user.role, status: user.status, department: user.department, site: user.site, manager: user.manager, mfa: user.mfa ? 'Required' : 'Optional' } : { status: 'Pending activation', mfa: 'Required' }}
      cancelHref={user ? `/settings/users/${user.id}` : '/settings/users'}
      submitLabel={editing ? 'User updated' : 'User created'}
      successHref={user ? `/settings/users/${user.id}` : '/settings/users'}
      aside={(v) => {
        const role = roles.find((r) => r.name === v.role)
        return (
          <SectionCard title="Role preview" description="Access granted by the selected role.">
            {role ? (
              <div className="flex flex-col gap-3">
                <RoleBadge role={role.name} />
                <p className="text-sm">{role.description}</p>
                <p className="text-xs text-muted-foreground">{role.scope}</p>
                <Link href={`/settings/roles/permissions?role=${encodeURIComponent(role.name)}`} className="text-sm text-primary hover:underline">View permission matrix</Link>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Select a role to preview its access.</p>
            )}
          </SectionCard>
        )
      }}
    />
  )
}

export function ActivityTable({ rows, showUser = true, caption = 'Activity history' }: { rows: ActivityEvent[]; showUser?: boolean; caption?: string }) {
  return (
    <DataTable
      caption={caption}
      rows={rows}
      getRowId={(r) => r.id}
      columns={[
        { id: 'at', header: 'Timestamp (UTC)', cell: (r) => <span className="whitespace-nowrap tabular-nums">{formatDateTime(r.at)}</span>, sortValue: (r) => r.at },
        ...(showUser ? [{ id: 'user', header: 'User', cell: (r: ActivityEvent) => <Link href={`/settings/users/${r.userId}`} className="font-mono text-sm text-primary hover:underline">{r.userId}</Link>, sortValue: (r: ActivityEvent) => r.userId }] : []),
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
        { id: 'record', header: 'Record ID', cell: (r) => <span className="font-mono text-xs">{r.recordId}</span> },
        { id: 'summary', header: 'Event summary', cell: (r) => <span className="text-sm">{r.summary}</span> },
      ]}
    />
  )
}

export function UserDetail({ id }: { id: string }) {
  const user = getUser(id)
  if (!user) notFound()
  const events = activity.filter((a) => a.userId === user.id)
  const notify = (m: string) => toast.success(staticNotice(m))
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Administration', href: '/settings' }, { label: 'Users', href: '/settings/users' }, { label: user.id }]}
        eyebrow={`User · ${user.id}`}
        title={user.name}
        description={`${user.email} · ${user.department} · ${user.site}`}
        meta={
          <>
            <RoleBadge role={user.role} />
            <UserStatusBadge status={user.status} />
          </>
        }
        actions={
          <>
            {user.status === 'Locked' ? (
              <Button variant="outline" onClick={() => notify(`${user.id} unlocked`)}>
                <Unlock data-icon="inline-start" />
                Unlock
              </Button>
            ) : (
              <Button variant="outline" onClick={() => notify(`${user.id} locked`)}>
                <Lock data-icon="inline-start" />
                Lock
              </Button>
            )}
            <Button variant="outline" onClick={() => notify(`Password reset link sent to ${user.email}`)}>
              <KeyRound data-icon="inline-start" />
              Reset password
            </Button>
            <Button render={<Link href={`/settings/users/${user.id}/edit`} />} nativeButton={false}>
              <Pencil data-icon="inline-start" />
              Edit user
            </Button>
          </>
        }
      />
      <SettingsSubnav />
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="access">Access and permissions</TabsTrigger>
          <TabsTrigger value="activity">{`Activity history (${events.length})`}</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="mt-6">
          <div className="grid gap-6 lg:grid-cols-3">
            <SectionCard title="Account" className="lg:col-span-2">
              <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <Detail label="User ID"><span className="font-mono">{user.id}</span></Detail>
                <Detail label="Full name">{user.name}</Detail>
                <Detail label="Email">{user.email}</Detail>
                <Detail label="Role"><RoleBadge role={user.role} /></Detail>
                <Detail label="Status"><UserStatusBadge status={user.status} /></Detail>
                <Detail label="Department">{user.department}</Detail>
                <Detail label="Site">{user.site}</Detail>
                <Detail label="Created">{formatDate(user.createdAt)}</Detail>
                <Detail label="Last login">{user.lastLogin ? formatDateTime(user.lastLogin) : 'Never'}</Detail>
              </dl>
            </SectionCard>
            <SectionCard title={<span className="flex items-center gap-2">Security <ProposedTag /></span>}>
              <dl className="grid gap-4">
                <Detail label="Reporting manager">{user.manager}</Detail>
                <Detail label="Multi-factor authentication">
                  <StatusBadge tone={user.mfa ? 'success' : 'warning'}>{user.mfa ? 'Enrolled' : 'Not enrolled'}</StatusBadge>
                </Detail>
                <Detail label="Password last changed">{formatDate('2026-08-14')}</Detail>
                <Detail label="Active sessions">{user.status === 'Active' ? '1 (QC workstation)' : '0'}</Detail>
              </dl>
            </SectionCard>
          </div>
        </TabsContent>
        <TabsContent value="access" className="mt-6">
          <SectionCard
            title={`Permissions inherited from ${user.role}`}
            description="Access is granted through the assigned role. Direct user overrides are not supported in the reference."
            action={
              <Button variant="outline" size="sm" render={<Link href={`/settings/roles/permissions?role=${encodeURIComponent(user.role)}`} />} nativeButton={false}>
                <ShieldCheck data-icon="inline-start" />
                Open matrix
              </Button>
            }
          >
            <PermissionGrid role={user.role} />
          </SectionCard>
        </TabsContent>
        <TabsContent value="activity" className="mt-6">
          <SectionCard title="Activity history" description="Logins, record changes and signatures by this user (illustrative).">
            {events.length ? <ActivityTable rows={events} showUser={false} caption={`Activity history for ${user.id}`} /> : <p className="text-sm text-muted-foreground">No activity recorded for this user.</p>}
          </SectionCard>
        </TabsContent>
      </Tabs>
    </>
  )
}
