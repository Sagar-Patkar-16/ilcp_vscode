import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

export const DOWNLOAD_TTL_SECONDS = 300

export interface DownloadClaims {
  documentId: string
  versionId: string
  principalId: string
  disposition: 'inline' | 'attachment'
  exp: number
}

export class DownloadTokenSigner {
  private readonly secret: Buffer

  constructor(secret?: string) {
    this.secret = secret ? Buffer.from(secret) : randomBytes(32)
  }

  sign(claims: Omit<DownloadClaims, 'exp'>, now = Date.now(), ttlSeconds = DOWNLOAD_TTL_SECONDS) {
    const payload = Buffer.from(JSON.stringify({ ...claims, exp: Math.floor(now / 1000) + ttlSeconds })).toString('base64url')
    return `${payload}.${this.mac(payload)}`
  }

  verify(token: string, now = Date.now()): DownloadClaims | null {
    const [payload, mac] = token.split('.')
    if (!payload || !mac) return null
    const expected = Buffer.from(this.mac(payload))
    const given = Buffer.from(mac)
    if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null
    try {
      const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as DownloadClaims
      if (typeof claims.exp !== 'number' || claims.exp * 1000 < now) return null
      return claims
    } catch {
      return null
    }
  }

  private mac(payload: string) {
    return createHmac('sha256', this.secret).update(payload).digest('base64url')
  }
}
