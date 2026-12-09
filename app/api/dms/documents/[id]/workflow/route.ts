import { NextResponse } from 'next/server'
import { handle } from '@/lib/dms/server'
import { workflowSchema } from '@/lib/dms/validation'

export const POST = handle<{ id: string }>(async ({ dms, principal, params, req }) => {
  const input = workflowSchema.parse(await req.json())
  const document =
    input.action === 'archive'
      ? await dms.archive(principal, params.id, input.comment)
      : input.action === 'restore'
        ? await dms.restore(principal, params.id)
        : await dms.transition(principal, params.id, input.action, input.comment)
  return NextResponse.json({ document })
})
