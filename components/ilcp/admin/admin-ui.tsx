'use client'

import { ModuleSubnav, ToneBadge, type StatusTone } from '@/components/ilcp/ops/ops-shared'
import { roles, type RoleName, type UserStatus } from '@/lib/admin-data'

export function SettingsSubnav() {
  return (
    <ModuleSubnav
      label="Administration sections"
      items={[
        { href: '/settings', label: 'System settings' },
        { href: '/settings/users', label: 'Users' },
        { href: '/settings/roles', label: 'Roles' },
        { href: '/settings/roles/permissions', label: 'Permission matrix' },
        { href: '/settings/audit-trail', label: 'Audit trail' },
      ]}
    />
  )
}

const userStatusTones: Record<UserStatus, StatusTone> = { Active: 'success', Inactive: 'neutral', Locked: 'danger', 'Pending activation': 'warning' }
export const UserStatusBadge = ({ status }: { status: UserStatus }) => <ToneBadge value={status} tones={userStatusTones} />

const roleTones = Object.fromEntries(roles.map((r) => [r.name, r.tone])) as Record<RoleName, StatusTone>
export const RoleBadge = ({ role }: { role: RoleName }) => <ToneBadge value={role} tones={roleTones} />

export function initials(name: string) {
  return name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export function UserAvatar({ name, size = 'sm' }: { name: string; size?: 'sm' | 'lg' }) {
  return (
    <span aria-hidden className={size === 'lg' ? 'flex size-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg font-semibold text-primary' : 'flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary'}>
      {initials(name)}
    </span>
  )
}
