import { NextRequest, NextResponse } from 'next/server'
import { requireConferencePermission } from '@/lib/api-auth'
import { handleApiError, ApiError } from '@/lib/api-error'
import { buildAbstractAdminEdit } from '@/lib/abstract-admin-edit'
import { log } from '@/lib/logger'

export const dynamic = 'force-dynamic'

/**
 * PATCH /api/admin/abstracts/[id]
 * Organizer correction of title, text, keywords, and authors.
 * The uploaded file and submission method are left unchanged.
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const conferenceId = body?.conferenceId as string | undefined
    if (!conferenceId) throw ApiError.validationError('conferenceId is required')

    const { user, supabase } = await requireConferencePermission(
      conferenceId,
      'can_manage_abstracts'
    )

    const { data: abstract, error: fetchError } = await supabase
      .from('abstracts')
      .select('id, custom_data')
      .eq('id', params.id)
      .eq('conference_id', conferenceId)
      .single()

    if (fetchError || !abstract) throw ApiError.notFound('Abstract not found')

    const built = buildAbstractAdminEdit({
      existingCustomData: abstract.custom_data,
      input: {
        title: body?.title,
        content: body?.content,
        keywords: body?.keywords,
        authors: body?.authors,
      },
      editorUserId: user.id,
      editorEmail: user.email,
      editedAt: new Date().toISOString(),
    })
    if (!built.ok) throw ApiError.validationError(built.error)

    const { data: updated, error: updateError } = await supabase
      .from('abstracts')
      .update({
        title: built.value.title,
        custom_data: built.value.custom_data,
        authors: built.value.authors,
      })
      .eq('id', params.id)
      .eq('conference_id', conferenceId)
      .select('id, title, custom_data, authors')
      .single()

    if (updateError || !updated) {
      throw ApiError.internal('Failed to save abstract')
    }

    log.info('Abstract content corrected by organizer', {
      abstractId: params.id,
      conferenceId,
      action: 'admin_edit_abstract',
    })

    return NextResponse.json({ success: true, abstract: updated })
  } catch (error) {
    return handleApiError(error)
  }
}
