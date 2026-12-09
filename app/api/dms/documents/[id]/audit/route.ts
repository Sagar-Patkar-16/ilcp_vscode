import { NextResponse } from 'next/server'
import { handle } from '@/lib/dms/server'

export const GET = handle<{ id: string }>(async ({ dms, principal, params }) => NextResponse.json({ events: await dms.documentAudit(principal, params.id) }))
