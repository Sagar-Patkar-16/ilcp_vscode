import { NextResponse } from 'next/server'
import { handle, readUpload } from '@/lib/dms/server'
import { createDocumentSchema, listQuerySchema, searchParamsObject } from '@/lib/dms/validation'

export const GET = handle(async ({ dms, principal, req }) => {
  const query = listQuerySchema.parse(searchParamsObject(req.url))
  return NextResponse.json(await dms.listDocuments(principal, query))
})

export const POST = handle(async ({ dms, principal, req }) => {
  const form = await req.formData()
  const input = createDocumentSchema.parse({
    title: form.get('title') ?? undefined,
    type: form.get('type') ?? undefined,
    description: form.get('description') ?? undefined,
    folderId: form.get('folderId') ?? undefined,
    tags: form.get('tags') ?? undefined,
    changeSummary: form.get('changeSummary') || undefined,
  })
  const document = await dms.createDocument(principal, input, await readUpload(form))
  return NextResponse.json({ document }, { status: 201 })
})
