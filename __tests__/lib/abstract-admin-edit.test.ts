import {
  ADMIN_EDIT_CUSTOM_KEY,
  buildAbstractAdminEdit,
  readAdminContentEdit,
  withoutAdminEdit,
} from '@/lib/abstract-admin-edit'

const editedAt = '2026-12-04T20:00:00.000Z'

function edit(input: {
  title?: unknown
  content?: unknown
  keywords?: unknown
  authors?: unknown
  existing?: Record<string, unknown>
}) {
  return buildAbstractAdminEdit({
    existingCustomData: input.existing || { submissionMethod: 'online_form', topic: 'Ecology' },
    input: {
      title: input.title ?? 'River habitats',
      content: input.content ?? 'Corrected abstract text.',
      keywords: input.keywords ?? 'river, habitat',
      authors: input.authors ?? [
        {
          firstName: 'Ana',
          lastName: 'Horvat',
          email: 'ana@example.com',
          affiliations: ['PMF'],
          isCorresponding: true,
        },
      ],
    },
    editorUserId: 'user-1',
    editorEmail: 'editor@example.com',
    editedAt,
  })
}

describe('buildAbstractAdminEdit', () => {
  it('stores the corrected text and keeps unrelated custom fields', () => {
    const result = edit({})
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.value.title).toBe('River habitats')
    expect(result.value.custom_data.abstractTitle).toBe('River habitats')
    expect(result.value.custom_data.abstractContent).toBe('Corrected abstract text.')
    expect(result.value.custom_data.abstractKeywords).toBe('river, habitat')
    expect(result.value.custom_data.submissionMethod).toBe('online_form')
    expect(result.value.custom_data.topic).toBe('Ecology')
    expect(result.value.custom_data[ADMIN_EDIT_CUSTOM_KEY]).toEqual({
      at: editedAt,
      userId: 'user-1',
      email: 'editor@example.com',
    })
    expect(result.value.authors[0]).toMatchObject({
      firstName: 'Ana',
      lastName: 'Horvat',
      isCorresponding: true,
      order: 1,
      affiliations: ['PMF'],
    })
  })

  it('clears text and keywords when the organizer leaves them empty', () => {
    const result = edit({
      content: '   ',
      keywords: '',
      existing: {
        abstractContent: 'Old text',
        abstractKeywords: 'old',
        submissionMethod: 'document_upload',
      },
    })
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.value.custom_data.abstractContent).toBeUndefined()
    expect(result.value.custom_data.abstractKeywords).toBeUndefined()
    expect(result.value.custom_data.submissionMethod).toBe('document_upload')
  })

  it('rejects a missing title, an oversized text, and an author without a name', () => {
    expect(edit({ title: '  ' }).ok).toBe(false)
    expect(edit({ content: 'a'.repeat(20001) }).ok).toBe(false)
    const nameless = edit({
      authors: [{ email: 'ana@example.com' }],
    })
    expect(nameless.ok).toBe(false)
  })

  it('drops a blank author row and renumbers the rest', () => {
    const result = edit({
      authors: [
        { firstName: '', lastName: '' },
        { firstName: 'Ivan', lastName: 'Ivić', affiliation: 'FER' },
      ],
    })
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.value.authors).toHaveLength(1)
    expect(result.value.authors[0].order).toBe(1)
    expect(result.value.authors[0].affiliations).toEqual(['FER'])
  })
})

describe('admin edit stamp', () => {
  it('reads a complete stamp and removes it for an author resubmission', () => {
    const custom = {
      abstractTitle: 'River habitats',
      [ADMIN_EDIT_CUSTOM_KEY]: { at: editedAt, userId: 'user-1' },
    }
    expect(readAdminContentEdit(custom)).toEqual({ at: editedAt, userId: 'user-1' })
    expect(withoutAdminEdit(custom)).toEqual({ abstractTitle: 'River habitats' })
    expect(readAdminContentEdit({ adminEdit: { at: editedAt } })).toBeNull()
  })
})
