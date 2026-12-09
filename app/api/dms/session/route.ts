import { NextResponse } from 'next/server'
import { z } from 'zod'
import { findPrincipal, PRINCIPAL_COOKIE, PRINCIPALS } from '@/lib/dms/principals'
import { handle } from '@/lib/dms/server'
import { DmsError } from '@/lib/dms/errors'

export const GET = handle(async ({ principal }) => NextResponse.json({ principal, principals: PRINCIPALS, simulated: true }))

export const POST = handle(async ({ req }) => {
  const { principalId } = z.object({ principalId: z.string() }).parse(await req.json())
  const principal = findPrincipal(principalId)
  if (!principal) throw new DmsError('bad_request', 'Unknown user.')
  const res = NextResponse.json({ principal })
  res.cookies.set(PRINCIPAL_COOKIE, principal.id, { httpOnly: true, sameSite: 'none', secure: true, path: '/', maxAge: 60 * 60 * 8 })
  return res
})
