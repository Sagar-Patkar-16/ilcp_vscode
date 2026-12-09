import { NextResponse } from 'next/server'
import { handle } from '@/lib/dms/server'
import { linkSchema } from '@/lib/dms/validation'

export const POST = handle<{ id: string; versionId: string }>(async ({ dms, principal, params, req }) => {
  const { disposition } = linkSchema.parse(await req.json().catch(() => ({})))
  const { token, expiresInSeconds } = await dms.createDownloadLink(principal, params.id, params.versionId, disposition)
  return NextResponse.json({ url: `/api/dms/files/${token}`, expiresInSeconds })
})
