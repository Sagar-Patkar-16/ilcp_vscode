import { NextResponse } from 'next/server'
import { handle } from '@/lib/dms/server'
import { grantSchema, scopeSchema, searchParamsObject } from '@/lib/dms/validation'

export const GET = handle(async ({ dms, principal, req }) => {
  const { scopeType, scopeId } = scopeSchema.parse(searchParamsObject(req.url))
  return NextResponse.json(await dms.getPermissions(principal, scopeType, scopeId))
})

export const POST = handle(async ({ dms, principal, req }) => {
  const { scopeType, scopeId, ...grant } = grantSchema.parse(await req.json())
  return NextResponse.json({ grant: await dms.addGrant(principal, scopeType, scopeId, grant) }, { status: 201 })
})
