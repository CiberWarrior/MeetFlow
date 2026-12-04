import type { Author } from '@/types/author'

/** Stored on abstracts.custom_data. Hidden from the public revision form. */
export const ADMIN_EDIT_CUSTOM_KEY = 'adminEdit'

const TITLE_MAX = 500
const CONTENT_MAX = 20000
const KEYWORDS_MAX = 1000
const AUTHOR_LIMIT = 30
const NAME_MAX = 200
const EMAIL_MAX = 320
const AFFILIATION_MAX = 300
const AFFILIATION_LIMIT = 8
const SHORT_MAX = 120

export interface AdminContentEdit {
  at: string
  userId: string
  email?: string
}

export interface AbstractAdminEditInput {
  title: unknown
  content: unknown
  keywords: unknown
  authors: unknown
}

export interface AbstractAdminEditResult {
  title: string
  custom_data: Record<string, unknown>
  authors: Author[]
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  return value as Record<string, unknown>
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

export function readAdminContentEdit(customData: unknown): AdminContentEdit | null {
  const record = asRecord(customData)
  const edit = asRecord(record?.[ADMIN_EDIT_CUSTOM_KEY])
  if (!edit) return null
  const at = text(edit.at)
  const userId = text(edit.userId)
  const email = text(edit.email)
  if (!at || !userId) return null
  return email ? { at, userId, email } : { at, userId }
}

/** Drop the admin stamp so an author resubmission is not labelled as an admin correction. */
export function withoutAdminEdit(
  customData: Record<string, unknown> | null | undefined
): Record<string, unknown> {
  if (!customData || !(ADMIN_EDIT_CUSTOM_KEY in customData)) return { ...(customData || {}) }
  const next = { ...customData }
  delete next[ADMIN_EDIT_CUSTOM_KEY]
  return next
}

function cleanAuthor(raw: Record<string, unknown>, order: number): Author | 'empty' | 'nameless' {
  const firstName = text(raw.firstName).slice(0, NAME_MAX)
  const lastName = text(raw.lastName).slice(0, NAME_MAX)
  const email = text(raw.email).slice(0, EMAIL_MAX)
  const country = text(raw.country).slice(0, SHORT_MAX)
  const city = text(raw.city).slice(0, SHORT_MAX)
  const orcid = text(raw.orcid).slice(0, SHORT_MAX)

  const affiliationSource = Array.isArray(raw.affiliations)
    ? raw.affiliations
    : raw.affiliation
      ? [raw.affiliation]
      : []
  const seen = new Set<string>()
  const affiliations: string[] = []
  for (const entry of affiliationSource) {
    const value = text(entry).slice(0, AFFILIATION_MAX)
    if (!value || seen.has(value)) continue
    seen.add(value)
    affiliations.push(value)
    if (affiliations.length >= AFFILIATION_LIMIT) break
  }

  if (!firstName && !lastName && !email && affiliations.length === 0) return 'empty'
  if (!firstName && !lastName) return 'nameless'

  const author: Author = {
    firstName,
    lastName,
    order,
    isCorresponding: raw.isCorresponding === true,
  }
  if (email) author.email = email
  if (affiliations.length > 0) author.affiliations = affiliations
  if (country) author.country = country
  if (city) author.city = city
  if (orcid) author.orcid = orcid
  if (asRecord(raw.customFields)) author.customFields = asRecord(raw.customFields) || undefined
  return author
}

/**
 * Build the abstract update an organizer saves from the admin drawer.
 * Other custom fields, including the submission method and uploaded file, stay as they are.
 */
export function buildAbstractAdminEdit(params: {
  existingCustomData: unknown
  input: AbstractAdminEditInput
  editorUserId: string
  editorEmail?: string | null
  editedAt: string
}): { ok: true; value: AbstractAdminEditResult } | { ok: false; error: string } {
  const title = text(params.input.title)
  if (!title) return { ok: false, error: 'Abstract title is required' }
  if (title.length > TITLE_MAX) {
    return { ok: false, error: `Abstract title is too long (maximum ${TITLE_MAX} characters)` }
  }

  const content = text(params.input.content)
  if (content.length > CONTENT_MAX) {
    return { ok: false, error: `Abstract text is too long (maximum ${CONTENT_MAX} characters)` }
  }

  const keywords = text(params.input.keywords)
  if (keywords.length > KEYWORDS_MAX) {
    return { ok: false, error: `Keywords are too long (maximum ${KEYWORDS_MAX} characters)` }
  }

  if (!Array.isArray(params.input.authors)) {
    return { ok: false, error: 'Authors must be a list' }
  }
  if (params.input.authors.length > AUTHOR_LIMIT) {
    return { ok: false, error: `A maximum of ${AUTHOR_LIMIT} authors is allowed` }
  }

  const authors: Author[] = []
  for (const raw of params.input.authors) {
    const row = asRecord(raw)
    if (!row) return { ok: false, error: 'Each author must be an object' }
    const cleaned = cleanAuthor(row, authors.length + 1)
    if (cleaned === 'empty') continue
    if (cleaned === 'nameless') {
      return { ok: false, error: 'Each author needs a first or last name' }
    }
    authors.push(cleaned)
  }

  const existing = asRecord(params.existingCustomData) || {}
  const custom_data: Record<string, unknown> = {
    ...withoutAdminEdit(existing),
    abstractTitle: title,
    [ADMIN_EDIT_CUSTOM_KEY]: {
      at: params.editedAt,
      userId: params.editorUserId,
      ...(text(params.editorEmail) ? { email: text(params.editorEmail) } : {}),
    },
  }
  if (content) custom_data.abstractContent = content
  else delete custom_data.abstractContent
  if (keywords) custom_data.abstractKeywords = keywords
  else delete custom_data.abstractKeywords

  return { ok: true, value: { title, custom_data, authors } }
}
