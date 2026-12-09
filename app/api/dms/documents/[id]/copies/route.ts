import { NextResponse } from 'next/server'
import { handle } from '@/lib/dms/server'
import { copySchema } from '@/lib/dms/validation'

export const POST = handle<{ id: string }>(async ({ dms, principal, params, req }) => {
  const input = copySchema.parse(await req.json())
  const document =
    input.action === 'issue'
      ? await dms.issueCopy(principal, params.id, { recipient: input.recipient, location: input.location })
      : await dms.recallCopy(principal, params.id, input.copyId, input.reason)
  return NextResponse.json({ document })
})
