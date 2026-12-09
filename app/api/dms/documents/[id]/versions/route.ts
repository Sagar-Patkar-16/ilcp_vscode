import { NextResponse } from 'next/server'
import { handle, readUpload } from '@/lib/dms/server'
import { uploadVersionSchema } from '@/lib/dms/validation'

export const POST = handle<{ id: string }>(async ({ dms, principal, params, req }) => {
  const form = await req.formData()
  const { changeSummary } = uploadVersionSchema.parse({ changeSummary: form.get('changeSummary') ?? undefined })
  const document = await dms.uploadVersion(principal, params.id, await readUpload(form), changeSummary)
  return NextResponse.json({ document }, { status: 201 })
})
