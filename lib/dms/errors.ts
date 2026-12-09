export type DmsErrorCode =
  | 'bad_request'
  | 'unauthenticated'
  | 'forbidden'
  | 'not_found'
  | 'conflict'
  | 'payload_too_large'
  | 'unsupported_media_type'
  | 'integrity_failure'
  | 'internal'

const STATUS: Record<DmsErrorCode, number> = {
  bad_request: 400,
  unauthenticated: 401,
  forbidden: 403,
  not_found: 404,
  conflict: 409,
  payload_too_large: 413,
  unsupported_media_type: 415,
  integrity_failure: 422,
  internal: 500,
}

export class DmsError extends Error {
  readonly status: number
  constructor(
    readonly code: DmsErrorCode,
    message: string,
    readonly details?: Record<string, unknown>,
  ) {
    super(message)
    this.name = 'DmsError'
    this.status = STATUS[code]
  }
}

export const badRequest = (message: string, details?: Record<string, unknown>) => new DmsError('bad_request', message, details)
export const forbidden = (message = 'You do not have permission to perform this action.') => new DmsError('forbidden', message)
export const notFound = (message = 'Not found.') => new DmsError('not_found', message)
export const conflict = (message: string) => new DmsError('conflict', message)
