/**
 * @jest-environment node
 */
import { NextRequest } from 'next/server'
import { GET } from '@/app/api/admin/invoice-pdf/route'
import { requireConferencePermission } from '@/lib/api-auth'

const drawn: string[] = []

jest.mock('jspdf', () => ({
  __esModule: true,
  default: jest.fn().mockImplementation(() => ({
    internal: { pageSize: { getWidth: () => 210, getHeight: () => 297 } },
    setFontSize: jest.fn(),
    setFont: jest.fn(),
    setDrawColor: jest.fn(),
    setTextColor: jest.fn(),
    line: jest.fn(),
    text: (value: string) => {
      drawn.push(value)
    },
    output: () => new ArrayBuffer(8),
  })),
}))
jest.mock('server-only', () => ({}))
jest.mock('@/lib/logger', () => ({
  log: { debug: jest.fn(), info: jest.fn(), warn: jest.fn(), error: jest.fn() },
}))
jest.mock('@/lib/api-auth', () => ({
  requireConferencePermission: jest.fn(),
}))
jest.mock('@/lib/supabase', () => ({
  createServerClient: jest.fn(async () => ({
    from: () => ({
      select: () => ({
        eq: () => ({
          single: async () => ({ data: { conference_id: 'conf-1' }, error: null }),
        }),
      }),
    }),
  })),
}))

const requirePermissionMock = requireConferencePermission as jest.Mock

function permittedClient(registration: Record<string, unknown>, payments: unknown[]) {
  return {
    from(table: string) {
      const rows = table === 'registrations' ? registration : payments
      const api: Record<string, unknown> = {
        select: () => api,
        eq: () => api,
        order: () => Promise.resolve({ data: rows, error: null }),
        single: async () => ({ data: rows, error: null }),
      }
      return api
    },
  }
}

function request() {
  return new NextRequest('http://localhost:3000/api/admin/invoice-pdf?registrationId=reg-12345678')
}

describe('GET /api/admin/invoice-pdf', () => {
  beforeEach(() => {
    drawn.length = 0
  })

  it('labels the document as a payment confirmation in euros, not an invoice in dollars', async () => {
    const registration = {
      id: 'reg-12345678',
      registration_number: 'IST2027-001',
      first_name: 'Ana',
      last_name: 'Test',
      email: 'ana@example.com',
      payment_status: 'paid',
      payment_currency: 'EUR',
      created_at: '2027-01-01T00:00:00Z',
    }
    requirePermissionMock.mockResolvedValue({
      supabase: permittedClient(registration, [
        { amount: 500, created_at: '2027-01-02T00:00:00Z' },
      ]),
    })

    const response = await GET(request())
    const text = drawn.join(' | ')

    expect(response.status).toBe(200)
    expect(response.headers.get('Content-Disposition')).toContain('payment-confirmation-')
    expect(text).toContain('PAYMENT CONFIRMATION')
    expect(text).toContain('500.00 EUR')
    expect(text).toContain('not a tax invoice')
    expect(text).not.toContain('INVOICE')
    expect(text).not.toContain('$')
  })

  it('shows a payment summary with the registered amount while payment is pending', async () => {
    const registration = {
      id: 'reg-12345678',
      first_name: 'Ana',
      last_name: 'Test',
      email: 'ana@example.com',
      payment_status: 'pending',
      payment_amount: 400,
      payment_currency: 'EUR',
      created_at: '2027-01-01T00:00:00Z',
    }
    requirePermissionMock.mockResolvedValue({
      supabase: permittedClient(registration, []),
    })

    await GET(request())
    const text = drawn.join(' | ')

    expect(text).toContain('PAYMENT SUMMARY')
    expect(text).toContain('400.00 EUR')
  })
})
