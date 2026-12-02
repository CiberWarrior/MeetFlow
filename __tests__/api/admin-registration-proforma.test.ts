/**
 * @jest-environment node
 */
import { NextRequest } from 'next/server'
import { GET } from '@/app/api/admin/registrations/[id]/proforma/route'
import { requireActiveAuth, requireConferencePermission } from '@/lib/api-auth'
import { createAdminClient } from '@/lib/supabase-admin'
import { resolveConferenceBankDetails } from '@/lib/conference-bank-details'
import { buildProformaPdfForRegistration } from '@/lib/registration-proforma-data'
import { ApiError } from '@/lib/api-error'

jest.mock('server-only', () => ({}))
jest.mock('@/lib/logger', () => ({
  log: { debug: jest.fn(), info: jest.fn(), warn: jest.fn(), error: jest.fn() },
}))
jest.mock('@/lib/api-auth', () => ({
  requireActiveAuth: jest.fn(),
  requireConferencePermission: jest.fn(),
}))
jest.mock('@/lib/supabase-admin', () => ({
  createAdminClient: jest.fn(),
}))
jest.mock('@/lib/conference-bank-details', () => ({
  resolveConferenceBankDetails: jest.fn(),
}))
jest.mock('@/lib/registration-proforma-data', () => ({
  buildProformaPdfForRegistration: jest.fn(),
}))

const requireActiveAuthMock = requireActiveAuth as jest.Mock
const requirePermissionMock = requireConferencePermission as jest.Mock
const createAdminClientMock = createAdminClient as jest.Mock
const bankMock = resolveConferenceBankDetails as jest.Mock
const buildPdfMock = buildProformaPdfForRegistration as jest.Mock

const registration = {
  id: 'reg-12345678',
  conference_id: 'conf-1',
  registration_number: 'IST2027-001',
  payment_method: 'bank_transfer',
}
const conference = { id: 'conf-1', slug: 'ist-2027', settings: {} }

function client(data: { registration: unknown; conference: unknown }) {
  return {
    from(table: string) {
      const row = table === 'registrations' ? data.registration : data.conference
      const api = {
        select: () => api,
        eq: () => api,
        maybeSingle: async () => ({ data: row, error: null }),
        single: async () => ({ data: row, error: null }),
      }
      return api
    },
  }
}

function request() {
  return new NextRequest('http://localhost:3000/api/admin/registrations/reg-12345678/proforma')
}

describe('GET /api/admin/registrations/[id]/proforma', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    requireActiveAuthMock.mockResolvedValue({ user: { id: 'u1' }, profile: { role: 'conference_admin' } })
    requirePermissionMock.mockResolvedValue({})
    bankMock.mockResolvedValue({ iban: 'HR0000000000000000000' })
    buildPdfMock.mockResolvedValue(Buffer.from('%PDF-test'))
  })

  it('returns the proforma PDF as a download for a permitted admin', async () => {
    createAdminClientMock.mockReturnValue(client({ registration, conference }))

    const response = await GET(request(), { params: { id: 'reg-12345678' } })

    expect(response.status).toBe(200)
    expect(response.headers.get('Content-Type')).toBe('application/pdf')
    expect(response.headers.get('Content-Disposition')).toContain('proforma-IST2027-001.pdf')
    expect(requirePermissionMock).toHaveBeenCalledWith('conf-1', 'can_view_registrations')
  })

  it('does not build a PDF when the admin has no access to the conference', async () => {
    createAdminClientMock.mockReturnValue(client({ registration, conference }))
    requirePermissionMock.mockRejectedValue(ApiError.forbidden('You do not have access to this conference'))

    const response = await GET(request(), { params: { id: 'reg-12345678' } })

    expect(response.status).toBe(403)
    expect(buildPdfMock).not.toHaveBeenCalled()
  })

  it('returns 404 for an unknown registration', async () => {
    createAdminClientMock.mockReturnValue(client({ registration: null, conference }))

    const response = await GET(request(), { params: { id: 'missing' } })

    expect(response.status).toBe(404)
    expect(requirePermissionMock).not.toHaveBeenCalled()
  })

  it('returns 404 when no proforma exists for the registration', async () => {
    createAdminClientMock.mockReturnValue(client({ registration, conference }))
    buildPdfMock.mockResolvedValue(null)

    const response = await GET(request(), { params: { id: 'reg-12345678' } })

    expect(response.status).toBe(404)
  })
})
