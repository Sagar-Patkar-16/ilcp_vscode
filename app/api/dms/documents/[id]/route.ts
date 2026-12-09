import { NextResponse } from 'next/server'
import { handle } from '@/lib/dms/server'
import { metadataPatchSchema } from '@/lib/dms/validation'

type Params = { id: string }

export const GET = handle<Params>(async ({ dms, principal, params }) => NextResponse.json({ document: await dms.getDocument(principal, params.id) }))

export const PATCH = handle<Params>(async ({ dms, principal, params, req }) => {
  const patch = metadataPatchSchema.parse(await req.json())
  return NextResponse.json({ document: await dms.updateMetadata(principal, params.id, patch) })
})
