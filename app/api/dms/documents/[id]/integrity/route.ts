import { NextResponse } from 'next/server'
import { handle } from '@/lib/dms/server'

export const POST = handle<{ id: string }>(async ({ dms, principal, params }) => NextResponse.json({ results: await dms.verifyIntegrity(principal, params.id) }))
