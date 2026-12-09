'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowUpRight } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { relatedFor } from '@/lib/related-records'
import { canView } from '@/lib/roles'
import { StatusBadge } from './status-badge'
import { useRole } from './role-store'

export function RelatedRecords() {
  const pathname = usePathname()
  const { role } = useRole()
  const recordId = decodeURIComponent(pathname.split('/').filter(Boolean).pop() ?? '')
  const all = recordId ? relatedFor(recordId) : []
  if (all.length === 0 || !canView(role, pathname)) return null
  const visible = all.filter((r) => canView(role, r.href))
  const hidden = all.length - visible.length

  return (
    <Card className="mt-8">
      <CardHeader>
        <CardTitle>Related records</CardTitle>
        <CardDescription>
          {'Cross-module links for '}
          <span className="font-mono">{recordId}</span>
          {'. "Recorded" links exist in the module data; "Illustrative" links show the intended connection.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {visible.length > 0 && (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((r) => (
              <li key={r.id}>
                <Link href={r.href} className="flex h-full flex-col gap-1.5 rounded-lg border p-3 outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring">
                  <span className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                    {r.type}
                    <ArrowUpRight className="size-3.5" aria-hidden />
                  </span>
                  <span className="font-mono text-sm font-medium">{r.id}</span>
                  <span className="text-xs">{r.relation}</span>
                  <StatusBadge tone={r.basis === 'Recorded' ? 'success' : 'warning'} className="w-fit">
                    {r.basis}
                  </StatusBadge>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {hidden > 0 && (
          <p className="mt-3 text-xs text-muted-foreground">
            {`${hidden} related record${hidden === 1 ? '' : 's'} hidden — outside the ${role} role's module access.`}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
