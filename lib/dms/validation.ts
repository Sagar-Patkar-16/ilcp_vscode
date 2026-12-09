import { z } from 'zod'
import { DMS_ACTIONS, DOC_TYPES, SCOPE_TYPES } from './types'

const text = (label: string, max: number) => z.string({ error: `${label} is required.` }).trim().min(1, `${label} is required.`).max(max, `${label} must be ${max} characters or fewer.`)

const tags = z
  .union([z.array(z.string()), z.string()])
  .transform((v) => (Array.isArray(v) ? v : v.split(',')))
  .pipe(z.array(z.string().trim().max(40, 'Tags must be 40 characters or fewer.')).max(20, 'Use 20 tags or fewer.'))

export const createDocumentSchema = z.object({
  title: text('Title', 200),
  type: z.enum(DOC_TYPES, { error: 'Choose a document type.' }),
  description: z.string().trim().max(2000).default(''),
  folderId: text('Folder', 80),
  tags: tags.default([]),
  changeSummary: z.string().trim().max(500).default('Initial version'),
})

export const metadataPatchSchema = z
  .object({
    title: text('Title', 200).optional(),
    description: z.string().trim().max(2000).optional(),
    tags: tags.optional(),
    folderId: text('Folder', 80).optional(),
  })
  .strict()

export const uploadVersionSchema = z.object({ changeSummary: text('Change summary', 500) })

export const workflowSchema = z.discriminatedUnion('action', [
  z.object({ action: z.enum(['submit', 'withdraw', 'approve', 'reject', 'publish']), comment: z.string().trim().max(1000).default('') }),
  z.object({ action: z.literal('archive'), comment: text('Archive reason', 1000) }),
  z.object({ action: z.literal('restore'), comment: z.string().optional() }),
])

export const copySchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('issue'), recipient: text('Recipient', 120), location: text('Location', 120) }),
  z.object({ action: z.literal('recall'), copyId: text('Copy', 80), reason: text('Recall reason', 500) }),
])

export const linkSchema = z.object({ disposition: z.enum(['inline', 'attachment']).default('attachment') })

export const compareSchema = z.object({ a: text('Version A', 80), b: text('Version B', 80) })

export const folderSchema = z.object({
  name: text('Folder name', 80),
  parentId: z.string().trim().min(1).nullable().default(null),
  site: z.string().trim().max(80).optional(),
  department: z.string().trim().max(80).optional(),
  requiresApproval: z.boolean().default(true),
  reviewDays: z.coerce.number().int().min(1, 'Review period must be at least 1 day.').max(90, 'Review period must be 90 days or fewer.').default(7),
})

export const scopeSchema = z.object({ scopeType: z.enum(SCOPE_TYPES), scopeId: text('Scope', 160) })

export const grantSchema = scopeSchema.extend({
  subjectType: z.enum(['role', 'user']),
  subject: text('Subject', 80),
  actions: z.array(z.enum(DMS_ACTIONS)).min(1, 'Choose at least one permission.'),
})

const optionalString = z.string().trim().min(1).optional().catch(undefined)

export const listQuerySchema = z.object({
  q: z.string().trim().max(200).optional(),
  folderId: optionalString,
  type: z.enum(DOC_TYPES).optional().catch(undefined),
  status: z.enum(['Draft', 'In review', 'Effective', 'Archived']).optional().catch(undefined),
  tag: optionalString,
  site: optionalString,
  department: optionalString,
  includeArchived: z.enum(['true', 'false']).optional().transform((v) => v === 'true'),
  sort: z.enum(['updated', 'id', 'title', 'reviewDue']).optional().catch(undefined),
  page: z.coerce.number().int().min(1).optional().catch(undefined),
  pageSize: z.coerce.number().int().min(1).max(100).optional().catch(undefined),
})

export function searchParamsObject(url: string) {
  return Object.fromEntries(new URL(url).searchParams.entries())
}
