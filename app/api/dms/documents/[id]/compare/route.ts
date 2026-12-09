import { NextResponse } from 'next/server'
import { handle } from '@/lib/dms/server'
import { compareSchema, searchParamsObject } from '@/lib/dms/validation'

export const GET = handle<{ id: string }>(async ({ dms, principal, params, req }) => {
  const { a, b } = compareSchema.parse(searchParamsObject(req.url))
  return NextResponse.json(await dms.compareVersions(principal, params.id, a, b))
})
