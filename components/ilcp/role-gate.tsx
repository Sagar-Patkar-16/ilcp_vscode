'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import { Eye, ShieldOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { accessFor, isWriteRoute } from '@/lib/roles'
import { useRole } from './role-store'

/** Blocks modules a role cannot see, and create/edit routes for read-only roles. */
export function AccessGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const { role } = useRole()
  const access = accessFor(role, pathname)
  const blocked = access === 'none' || (access === 'read' && isWriteRoute(pathname))
  if (!blocked) return children

  return (
    <Card className="mx-auto mt-10 max-w-lg">
      <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
        <span className="grid size-11 place-items-center rounded-full bg-muted text-muted-foreground">
          <ShieldOff className="size-5" aria-hidden />
        </span>
        <h1 className="text-lg font-semibold text-primary">{access === 'none' ? 'Module not available for this role' : 'Read-only access'}</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {access === 'none'
            ? `The ${role} role does not include this module in the simulated permission configuration.`
            : `The ${role} role can view these records but cannot create or edit them.`}{' '}
          Switch role from the top bar to continue. Permissions are simulated for prototype testing.
        </p>
        <Button render={<Link href="/" />} nativeButton={false} variant="outline" size="sm">
          Go to my workspace
        </Button>
      </CardContent>
    </Card>
  )
}

/** Hides page-level create, edit and workflow actions when the active role has read access only. */
export function GatedActions({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const { role } = useRole()
  if (accessFor(role, pathname) === 'write') return <div className="flex shrink-0 flex-wrap items-center gap-2">{children}</div>
  return (
    <p className="inline-flex shrink-0 items-center gap-1.5 rounded-md border bg-muted/60 px-2.5 py-1.5 text-xs text-muted-foreground">
      <Eye className="size-3.5" aria-hidden />
      Read only for {role} · actions hidden
    </p>
  )
}

export function RoleOnly({ when, children, fallback = null }: { when: (role: ReturnType<typeof useRole>['role']) => boolean; children: ReactNode; fallback?: ReactNode }) {
  const { role } = useRole()
  return when(role) ? children : fallback
}
