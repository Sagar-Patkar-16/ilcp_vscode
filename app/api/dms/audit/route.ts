import { NextResponse } from 'next/server'
import { z } from 'zod'
import { handle } from '@/lib/dms/server'
import { searchParamsObject } from '@/lib/dms/validation'

const schema = z.object({
  page: z.coerce.number().int().min(1).catch(1),
  pageSize: z.coerce.number().int().min(1).max(100).catch(25),
  documentId: z.string().trim().min(1).optional().catch(undefined),
})

export const GET = handle(async ({ dms, principal, req }) => {
  const { page, pageSize, documentId } = schema.parse(searchParamsObject(req.url))
  return NextResponse.json(await dms.globalAudit(principal, page, pageSize, documentId))
})
