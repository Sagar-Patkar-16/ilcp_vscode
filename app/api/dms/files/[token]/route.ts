import { handle } from '@/lib/dms/server'

export const GET = handle<{ token: string }>(async ({ dms, principal, params }) => {
  const file = await dms.resolveDownload(principal, params.token)
  const contentType = file.mimeType.startsWith('text/') ? 'text/plain; charset=utf-8' : file.mimeType
  const asciiName = file.fileName.replace(/[^\x20-\x7e]/g, '_').replace(/"/g, '')
  return new Response(Buffer.from(file.bytes), {
    headers: {
      'Content-Type': contentType,
      'Content-Length': String(file.bytes.byteLength),
      'Content-Disposition': `${file.disposition}; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(file.fileName)}`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "sandbox; default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'",
      'X-Content-SHA256': file.sha256,
    },
  })
})
