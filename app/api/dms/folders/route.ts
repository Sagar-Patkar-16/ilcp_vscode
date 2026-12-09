import { NextResponse } from 'next/server'
import { handle } from '@/lib/dms/server'
import { folderSchema } from '@/lib/dms/validation'

export const GET = handle(async ({ dms, principal }) => NextResponse.json({ folders: await dms.listFolders(principal) }))

export const POST = handle(async ({ dms, principal, req }) => {
  const input = folderSchema.parse(await req.json())
  return NextResponse.json({ folder: await dms.createFolder(principal, input) }, { status: 201 })
})
