import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase-admin'
import { requireActiveAuth, requireConferencePermission } from '@/lib/api-auth'
import { handleApiError, ApiError } from '@/lib/api-error'
import { resolveConferenceBankDetails } from '@/lib/conference-bank-details'
import { buildProformaPdfForRegistration } from '@/lib/registration-proforma-data'

export const dynamic = 'force-dynamic'

/**
 * GET /api/admin/registrations/[id]/proforma
 * Download the same proforma invoice PDF a participant receives, for a
 * bank-transfer registration. Requires access to the registration's conference.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireActiveAuth()

    const supabase = createAdminClient()
    const { data: registration } = await supabase
      .from('registrations')
      .select('*')
      .eq('id', params.id)
      .maybeSingle()

    if (!registration) {
      throw ApiError.notFound('Registration')
    }

    await requireConferencePermission(registration.conference_id, 'can_view_registrations')

    const { data: conference } = await supabase
      .from('conferences')
      .select('id, name, slug, settings, pricing, owner_id, conference_code, start_date')
      .eq('id', registration.conference_id)
      .single()

    if (!conference) {
      throw ApiError.notFound('Conference')
    }

    const conferenceForPdf = conference as Record<string, unknown>
    if (typeof conferenceForPdf.settings === 'string') {
      try {
        conferenceForPdf.settings = JSON.parse(conferenceForPdf.settings)
      } catch {
        // keep original; resolveConferenceBankDetails falls back to the owner profile
      }
    }

    const locale = request.nextUrl.searchParams.get('locale') === 'hr' ? 'hr' : 'en'

    const bank = await resolveConferenceBankDetails(supabase, conferenceForPdf)
    if (!bank) {
      throw ApiError.notFound('Proforma invoice is not available for this registration')
    }

    const pdf = await buildProformaPdfForRegistration(supabase, registration, conferenceForPdf, {
      locale,
      bank,
    })

    if (!pdf) {
      throw ApiError.notFound('Proforma invoice is not available for this registration')
    }

    const ref = registration.registration_number || String(registration.id).substring(0, 8).toUpperCase()

    return new NextResponse(new Uint8Array(pdf), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="proforma-${ref}.pdf"`,
        'Cache-Control': 'no-store',
      },
    })
  } catch (error) {
    return handleApiError(error, { action: 'admin_registration_proforma', registrationId: params.id })
  }
}
