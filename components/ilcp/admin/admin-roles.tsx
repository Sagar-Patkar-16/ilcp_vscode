'use client'

import { useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { Check, Minus, Plus, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { ProposedTag, SectionCard, staticNotice } from '@/components/ilcp/ops/ops-shared'
import { RoleBadge, SettingsSubnav } from '@/components/ilcp/admin/admin-ui'
import { MATRIX_MODULES, PROPOSED_PERMS, ROLE_NAMES, SOURCE_PERMS, permissionsFor, roles, users, type RoleName } from '@/lib/admin-data'
import { cn } from '@/lib/utils'

const ALL_PERMS = [...SOURCE_PERMS, ...PROPOSED_PERMS]
const isProposed = (p: string) => (PROPOSED_PERMS as readonly string[]).includes(p)

function Cell({ granted, proposed, label }: { granted: boolean; proposed: boolean; label: string }) {
  return (
    <td className={cn('px-2 py-2 text-center', proposed && 'bg-muted/40')}>
      <span
        className={cn(
          'mx-auto flex size-6 items-center justify-center rounded-md',
          granted ? (proposed ? 'border border-dashed border-primary bg-primary/10 text-primary' : 'bg-primary text-primary-foreground') : 'text-muted-foreground/50',
        )}
      >
        {granted ? <Check className="size-3.5" aria-hidden /> : <Minus className="size-3.5" aria-hidden />}
      </span>
      <span className="sr-only">{`${label}: ${granted ? 'granted' : 'not granted'}`}</span>
    </td>
  )
}

export function PermissionGrid({ role }: { role: RoleName }) {
  const rows = permissionsFor(role)
  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full min-w-[46rem] text-sm">
        <caption className="sr-only">{`Module permissions for ${role}`}</caption>
        <thead className="bg-muted/50 text-xs">
          <tr>
            <th scope="col" className="px-3 py-2 text-left font-medium">Module</th>
            {ALL_PERMS.map((p) => (
              <th key={p} scope="col" className={cn('px-2 py-2 text-center font-medium', isProposed(p) && 'bg-muted/70')}>
                <span className="flex flex-col items-center gap-1">
                  {p}
                  {isProposed(p) && <ProposedTag />}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((r) => (
            <tr key={r.module}>
              <th scope="row" className="px-3 py-2 text-left font-normal">{r.module}</th>
              {ALL_PERMS.map((p) => (
                <Cell key={p} granted={r.perms.includes(p)} proposed={isProposed(p)} label={`${r.module} ${p}`} />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Legend() {
  return (
    <ul className="flex flex-wrap gap-4 text-xs text-muted-foreground">
      <li className="flex items-center gap-1.5"><span className="flex size-4 items-center justify-center rounded bg-primary text-primary-foreground"><Check className="size-3" aria-hidden /></span>Granted (source permission)</li>
      <li className="flex items-center gap-1.5"><span className="flex size-4 items-center justify-center rounded border border-dashed border-primary bg-primary/10 text-primary"><Check className="size-3" aria-hidden /></span>Granted (proposed extended permission)</li>
      <li className="flex items-center gap-1.5"><Minus className="size-4" aria-hidden />Not granted</li>
    </ul>
  )
}

export function RoleRegister() {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Administration', href: '/settings' }, { label: 'Roles' }]}
        eyebrow="Administration"
        title="Role register"
        description="Source roles defined in the reference and the access each one grants."
        actions={
          <Button onClick={() => toast.success(staticNotice('Custom role draft created'))}>
            <Plus data-icon="inline-start" />
            Add role
          </Button>
        }
      />
      <SettingsSubnav />
      <div className="flex flex-col gap-6">
        <DemoNotice>Roles and permissions are illustrative. Changing them here does not affect access anywhere in the prototype.</DemoNotice>
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {roles.map((r) => {
            const members = users.filter((u) => u.role === r.name)
            const perms = permissionsFor(r.name)
            const modules = perms.filter((p) => p.perms.length).length
            const approve = perms.filter((p) => p.perms.includes('Approve')).length
            return (
              <li key={r.name} className="flex flex-col gap-4 rounded-xl border bg-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <RoleBadge role={r.name} />
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Users className="size-3.5" aria-hidden />
                    {`${members.length} users`}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <h2 className="font-semibold">{r.name}</h2>
                  <p className="text-sm text-muted-foreground">{r.description}</p>
                </div>
                <dl className="grid grid-cols-3 gap-2 rounded-lg bg-muted/40 p-3 text-center">
                  <div><dt className="text-[11px] text-muted-foreground">Modules</dt><dd className="font-semibold tabular-nums">{modules}</dd></div>
                  <div><dt className="text-[11px] text-muted-foreground">Can approve</dt><dd className="font-semibold tabular-nums">{approve}</dd></div>
                  <div><dt className="text-[11px] text-muted-foreground">Scope</dt><dd className="truncate text-xs font-medium" title={r.scope}>{r.scope.split(' · ')[0]}</dd></div>
                </dl>
                <div className="mt-auto flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" render={<Link href={`/settings/roles/permissions?role=${encodeURIComponent(r.name)}`} />} nativeButton={false}>View permissions</Button>
                  <Button variant="ghost" size="sm" render={<Link href="/settings/users" />} nativeButton={false}>View users</Button>
                </div>
              </li>
            )
          })}
        </ul>

        <SectionCard title="Role comparison" description="Highest permission each role holds per module.">
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full min-w-[40rem] text-sm">
              <caption className="sr-only">Role comparison by module</caption>
              <thead className="bg-muted/50 text-xs">
                <tr>
                  <th scope="col" className="px-3 py-2 text-left font-medium">Module</th>
                  {ROLE_NAMES.map((r) => <th key={r} scope="col" className="px-3 py-2 text-left font-medium">{r}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y">
                {MATRIX_MODULES.map((m, i) => (
                  <tr key={m.name}>
                    <th scope="row" className="px-3 py-2 text-left font-normal">{m.name}</th>
                    {ROLE_NAMES.map((r) => {
                      const perms = permissionsFor(r)[i].perms.filter((p) => !isProposed(p))
                      const top = perms[perms.length - 1]
                      return (
                        <td key={r} className="px-3 py-2">
                          <span className={cn('text-xs', !top && 'text-muted-foreground')}>{top ?? 'No access'}</span>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    </>
  )
}

export function PermissionMatrix({ initialRole }: { initialRole?: string }) {
  const [role, setRole] = useState<RoleName>((ROLE_NAMES as readonly string[]).includes(initialRole ?? '') ? (initialRole as RoleName) : 'QA Manager')
  const def = roles.find((r) => r.name === role)
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Administration', href: '/settings' }, { label: 'Roles', href: '/settings/roles' }, { label: 'Permission matrix' }]}
        eyebrow="Administration"
        title="Role-permission matrix"
        description="Module access with read, create, edit, review and approve permissions per role."
        actions={<Button onClick={() => toast.success(staticNotice(`${role} permissions saved`))}>Save changes</Button>}
      />
      <SettingsSubnav />
      <div className="flex flex-col gap-6">
        <DemoNotice>Permission behaviour is illustrative only. Export, Delete and Configure are proposed extended permissions not defined in the reference.</DemoNotice>
        <div role="group" aria-label="Select role" className="flex flex-wrap gap-2">
          {ROLE_NAMES.map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={role === r}
              onClick={() => setRole(r)}
              className={cn('rounded-lg border px-3 py-1.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring', role === r ? 'border-primary bg-primary text-primary-foreground' : 'bg-card hover:bg-muted')}
            >
              {r}
            </button>
          ))}
        </div>
        <SectionCard title={role} description={def ? `${def.description} · ${def.scope}` : undefined} action={<Legend />}>
          <PermissionGrid role={role} />
        </SectionCard>
      </div>
    </>
  )
}
