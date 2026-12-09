import { badRequest, DmsError } from './errors'

export const MAX_FILE_BYTES = 20 * 1024 * 1024

const TYPES: Record<string, { mime: string; magic?: number[] }> = {
  pdf: { mime: 'application/pdf', magic: [0x25, 0x50, 0x44, 0x46] },
  png: { mime: 'image/png', magic: [0x89, 0x50, 0x4e, 0x47] },
  jpg: { mime: 'image/jpeg', magic: [0xff, 0xd8, 0xff] },
  jpeg: { mime: 'image/jpeg', magic: [0xff, 0xd8, 0xff] },
  docx: { mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', magic: [0x50, 0x4b, 0x03, 0x04] },
  xlsx: { mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', magic: [0x50, 0x4b, 0x03, 0x04] },
  txt: { mime: 'text/plain' },
  md: { mime: 'text/markdown' },
  csv: { mime: 'text/csv' },
}

export const ACCEPTED_EXTENSIONS = Object.keys(TYPES).map((e) => `.${e}`)

export function sanitizeFileName(name: string) {
  const base = name.split(/[\\/]/).pop() ?? ''
  const cleaned = base.replace(/[^\w.\- ()]/g, '_').replace(/\s+/g, ' ').trim().slice(0, 120)
  return cleaned || 'file'
}

export const isTextMime = (mime: string) => mime.startsWith('text/')
export const isPreviewable = (mime: string) => mime === 'application/pdf' || mime.startsWith('image/') || isTextMime(mime)

/** Validates size, extension and content signature; the extension determines the stored MIME type. */
export function validateUpload(fileName: string, bytes: Uint8Array) {
  if (bytes.byteLength === 0) throw badRequest('The file is empty.')
  if (bytes.byteLength > MAX_FILE_BYTES) throw new DmsError('payload_too_large', `Files must be ${MAX_FILE_BYTES / 1024 / 1024} MB or smaller.`)
  const safeName = sanitizeFileName(fileName)
  const ext = safeName.includes('.') ? safeName.split('.').pop()!.toLowerCase() : ''
  const type = TYPES[ext]
  if (!type) throw new DmsError('unsupported_media_type', `Unsupported file type. Accepted: ${ACCEPTED_EXTENSIONS.join(', ')}.`)
  if (type.magic && !type.magic.every((b, i) => bytes[i] === b)) {
    throw new DmsError('unsupported_media_type', `The file content does not match the .${ext} format.`)
  }
  if (!type.magic && bytes.subarray(0, 4096).includes(0)) {
    throw new DmsError('unsupported_media_type', 'Text files must not contain binary content.')
  }
  return { fileName: safeName, mimeType: type.mime }
}
