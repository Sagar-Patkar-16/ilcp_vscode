import 'server-only'
import path from 'node:path'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { ZodError } from 'zod'
import { FileMetadataRepository, LocalObjectStorage } from './adapters'
import { DmsError } from './errors'
import { DEFAULT_PRINCIPAL_ID, findPrincipal, PRINCIPAL_COOKIE } from './principals'
import { buildSeedState } from './seed'
import { DmsService } from './service'
import { DownloadTokenSigner } from './tokens'
import type { Principal } from './types'

const globalForDms = globalThis as unknown as { __dms?: DmsService }

export function getDms() {
  if (!globalForDms.__dms) {
    const root = process.env.DMS_DATA_DIR ?? path.join(process.cwd(), '.data', 'dms')
    const storage = new LocalObjectStorage(path.join(root, 'objects'))
    const repo = new FileMetadataRepository(path.join(root, 'metadata.json'), () => buildSeedState(storage))
    globalForDms.__dms = new DmsService(repo, storage, new DownloadTokenSigner(process.env.DMS_LINK_SECRET))
  }
  return globalForDms.__dms
}

export async function currentPrincipal(): Promise<Principal> {
  const id = (await cookies()).get(PRINCIPAL_COOKIE)?.value ?? DEFAULT_PRINCIPAL_ID
  const principal = findPrincipal(id)
  if (!principal) throw new DmsError('unauthenticated', 'Unknown user session. Choose a user again.')
  return principal
}

export function errorResponse(error: unknown) {
  if (error instanceof ZodError) {
    return NextResponse.json(
      { error: { code: 'bad_request', message: error.issues[0]?.message ?? 'Invalid request.', issues: error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })) } },
      { status: 400 },
    )
  }
  if (error instanceof DmsError) {
    return NextResponse.json({ error: { code: error.code, message: error.message } }, { status: error.status })
  }
  console.error('[dms] unhandled error', error)
  return NextResponse.json({ error: { code: 'internal', message: 'Something went wrong. Try again.' } }, { status: 500 })
}

/** Wraps a route handler with principal resolution and uniform error responses. */
export function handle<C>(fn: (ctx: { principal: Principal; dms: DmsService; req: Request; params: C }) => Promise<Response>) {
  return async (req: Request, context: { params: Promise<C> }) => {
    try {
      return await fn({ principal: await currentPrincipal(), dms: getDms(), req, params: await context.params })
    } catch (error) {
      return errorResponse(error)
    }
  }
}

export async function readUpload(form: FormData, field = 'file') {
  const file = form.get(field)
  if (!(file instanceof File)) throw new DmsError('bad_request', 'Attach a file to upload.')
  return { fileName: file.name, bytes: new Uint8Array(await file.arrayBuffer()) }
}
