'use client'

import { useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { Check, MapPin, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { StatusBadge } from '@/components/ilcp/status-badge'
import { Detail, ProposedTag, SectionCard, staticNotice } from '@/components/ilcp/ops/ops-shared'
import { RoleBadge, UserAvatar } from '@/components/ilcp/admin/admin-ui'
import { ActivityTable } from '@/components/ilcp/admin/admin-users'
import { activity, getUser } from '@/lib/admin-data'
import { sites } from '@/lib/global-data'
import { formatDate, formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'

const PREFS = [
  { id: 'approvals', label: 'Approvals and signature requests', email: true },
  { id: 'overdue', label: 'Overdue CAPA, deviations and pulls', email: true },
  { id: 'due', label: 'Upcoming due dates', email: false },
  { id: 'findings', label: 'Audit and data integrity findings', email: true },
  { id: 'training', label: 'Training reminders', email: false },
]

export function UserProfile() {
  const me = getUser('smiller')
  const [prefs, setPrefs] = useState<Record<string, boolean>>(() => Object.fromEntries(PREFS.map((p) => [p.id, p.email])))
  if (!me) return null
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'My profile' }]}
        eyebrow="Account"
        title="My profile"
        description="Your account details, site access, notification preferences and recent activity."
        actions={
          <Button variant="outline" onClick={() => toast.success(staticNotice('Profile change request submitted'))}>
            <Pencil data-icon="inline-start" />
            Request change
          </Button>
        }
      />
      <div className="flex flex-col gap-6">
        <DemoNotice>Demo identity. Profile details are managed by your administrator and cannot be edited here.</DemoNotice>
        <div className="grid gap-6 lg:grid-cols-3">
          <SectionCard title="Account" className="lg:col-span-2">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <UserAvatar name={me.name} size="lg" />
              <dl className="grid flex-1 gap-4 sm:grid-cols-2">
                <Detail label="Full name">{me.name}</Detail>
                <Detail label="User ID"><span className="font-mono">{me.id}</span></Detail>
                <Detail label="Email">{me.email}</Detail>
                <Detail label="Role"><RoleBadge role={me.role} /></Detail>
                <Detail label="Department">{me.department}</Detail>
                <Detail label="Primary site">{me.site}</Detail>
                <Detail label="Member since">{formatDate(me.createdAt)}</Detail>
                <Detail label="Last login">{me.lastLogin ? formatDateTime(me.lastLogin) : '—'}</Detail>
              </dl>
            </div>
          </SectionCard>
          <SectionCard title={<span className="flex items-center gap-2">Security <ProposedTag /></span>}>
            <dl className="grid gap-4">
              <Detail label="Multi-factor authentication"><StatusBadge tone="success">Enrolled · authenticator app</StatusBadge></Detail>
              <Detail label="Password last changed">{formatDate('2026-08-14')}</Detail>
              <Detail label="Password expires">{formatDate('2026-11-12')}</Detail>
              <Detail label="E-signature meaning codes">Approved, Reviewed</Detail>
            </dl>
            <Button variant="outline" size="sm" onClick={() => toast.success(staticNotice('Password change link sent'))}>Change password</Button>
          </SectionCard>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <SectionCard title="Site access" description="Sites you can view or act on.">
            <ul className="flex flex-col divide-y">
              {sites.filter((s) => s.status === 'Active').map((s) => (
                <li key={s.code} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span className="flex flex-col">
                    <span className="font-medium">{s.name}</span>
                    <span className="text-xs text-muted-foreground">{s.code}</span>
                  </span>
                  <StatusBadge tone={s.name === me.site ? 'info' : 'neutral'}>{s.name === me.site ? 'Primary' : 'Read and review'}</StatusBadge>
                </li>
              ))}
            </ul>
          </SectionCard>
          <section id="notifications" className="scroll-mt-20">
            <SectionCard title="Notification preferences" description="Email delivery in addition to in-app notifications (illustrative).">
              <ul className="flex flex-col divide-y">
                {PREFS.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 py-2.5">
                    <Label htmlFor={`pref-${p.id}`} className="text-sm font-normal">{p.label}</Label>
                    <input id={`pref-${p.id}`} type="checkbox" role="switch" className="size-4 accent-primary" checked={prefs[p.id]} onChange={(e) => setPrefs((s) => ({ ...s, [p.id]: e.target.checked }))} />
                  </li>
                ))}
              </ul>
            </SectionCard>
          </section>
        </div>
        <SectionCard title="My recent activity" action={<Link href="/settings/audit-trail" className="text-sm text-primary hover:underline">Open audit trail</Link>}>
          <ActivityTable rows={activity.filter((a) => a.userId === me.id)} showUser={false} caption="My recent activity" />
        </SectionCard>
      </div>
    </>
  )
}

export function SiteSelector() {
  const [current, setCurrent] = useState('PUN1')
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Select site' }]}
        eyebrow="Workspace"
        title="Select site"
        description="Choose the site context for dashboards, registers and new records."
      />
      <div className="flex flex-col gap-6">
        <DemoNotice>Switching site is illustrative. Data shown across the prototype is not filtered by site.</DemoNotice>
        <ul className="grid gap-4 md:grid-cols-2" role="radiogroup" aria-label="Sites">
          {sites.map((s) => {
            const selected = current === s.code
            const disabled = s.status !== 'Active'
            return (
              <li key={s.code}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={disabled}
                  onClick={() => { setCurrent(s.code); toast.success(staticNotice(`Site context switched to ${s.name}`)) }}
                  className={cn('flex h-full w-full flex-col gap-4 rounded-xl border bg-card p-5 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring', selected ? 'border-primary ring-1 ring-primary' : 'hover:border-ring/50', disabled && 'cursor-not-allowed opacity-60')}
                >
                  <span className="flex items-start justify-between gap-3">
                    <span className="flex items-center gap-3">
                      <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary"><MapPin className="size-5" aria-hidden /></span>
                      <span className="flex flex-col">
                        <span className="font-semibold">{s.name}</span>
                        <span className="text-xs text-muted-foreground">{`${s.code} · ${s.country}`}</span>
                      </span>
                    </span>
                    {selected ? (
                      <span className="flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground"><Check className="size-3" aria-hidden />Current</span>
                    ) : disabled ? (
                      <StatusBadge tone="warning">Onboarding</StatusBadge>
                    ) : null}
                  </span>
                  <span className="text-sm text-muted-foreground">{s.type}</span>
                  <span className="grid grid-cols-3 gap-2 rounded-lg bg-muted/40 p-3 text-center">
                    <span className="flex flex-col"><span className="text-[11px] text-muted-foreground">Users</span><span className="font-semibold tabular-nums">{s.users}</span></span>
                    <span className="flex flex-col"><span className="text-[11px] text-muted-foreground">Open events</span><span className="font-semibold tabular-nums">{s.openEvents}</span></span>
                    <span className="flex flex-col"><span className="text-[11px] text-muted-foreground">Compliance</span><span className="font-semibold tabular-nums">{s.compliance ? `${s.compliance}%` : '—'}</span></span>
                  </span>
                  <span className="text-xs text-muted-foreground">{s.timezone}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </>
  )
}
