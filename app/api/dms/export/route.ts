import { handle } from '@/lib/dms/server'
import { listQuerySchema, searchParamsObject } from '@/lib/dms/validation'

export const GET = handle(async ({ dms, principal, req }) => {
  const { page: _page, pageSize: _size, ...query } = listQuerySchema.parse(searchParamsObject(req.url))
  const { csv } = await dms.exportCsv(principal, query)
  const stamp = new Date().toISOString().slice(0, 10)
  return new Response(`\uFEFF${csv}`, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="document-register-${stamp}.csv"`,
      'Cache-Control': 'private, no-store',
    },
  })
})
