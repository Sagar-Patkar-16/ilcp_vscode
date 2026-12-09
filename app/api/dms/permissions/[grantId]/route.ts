import { NextResponse } from 'next/server'
import { handle } from '@/lib/dms/server'

export const DELETE = handle<{ grantId: string }>(async ({ dms, principal, params }) => NextResponse.json(await dms.revokeGrant(principal, params.grantId)))
