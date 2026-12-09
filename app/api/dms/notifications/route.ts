import { NextResponse } from 'next/server'
import { handle } from '@/lib/dms/server'

export const GET = handle(async ({ dms, principal }) => NextResponse.json(await dms.notifications(principal)))
