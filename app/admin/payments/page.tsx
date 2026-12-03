'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { supabase } from '@/lib/supabase'
import { useConference } from '@/contexts/ConferenceContext'
import Link from 'next/link'
import { AlertCircle } from 'lucide-react'
import { showSuccess, showError } from '@/utils/toast'
import PaymentMethodBadge from '@/components/admin/PaymentMethodBadge'

// Force dynamic rendering for this page (uses searchParams)
export const dynamic = 'force-dynamic'

interface Refund {
  id: string
  first_name: string
  last_name: string
  email: string
  currency: string
  payment_status: string
  refund_requested: boolean
  refund_amount: number | null
  refund_reason: string | null
  refund_status: string
  refund_requested_at: string | null
  refund_processed_at: string | null
}

function formatMoney(amount: number, currency?: string | null): string {
  return new Intl.NumberFormat('hr-HR', {
    style: 'currency',
    currency: currency || 'EUR',
    maximumFractionDigits: 2,
  }).format(amount)
}

interface PaymentHistory {
  id: string
  registration_id: string
  transaction_type: string
  amount: number
  currency: string
  status: string
  payment_method: string | null
  description: string | null
  created_at: string
}

function PaymentsPageContent() {
  const t = useTranslations('admin.payments')
  const tDashboard = useTranslations('admin.dashboard')
  const tConferences = useTranslations('admin.conferences')
  const searchParams = useSearchParams()
  const { currentConference, conferences, setCurrentConference, loading: conferenceLoading } = useConference()
  const [activeTab, setActiveTab] = useState<'reminders' | 'refunds' | 'history'>('reminders')
  const [loading, setLoading] = useState(false)
  const [refunds, setRefunds] = useState<Refund[]>([])
  const [paymentHistory, setPaymentHistory] = useState<PaymentHistory[]>([])
  const [reminderStats, setReminderStats] = useState({
    totalPending: 0,
    withReminders: 0,
    averageReminders: 0,
  })
  const [selectedRefund, setSelectedRefund] = useState<Refund | null>(null)
  const [refundModalOpen, setRefundModalOpen] = useState(false)
  const [refundAmount, setRefundAmount] = useState('')
  const [refundReason, setRefundReason] = useState('')
  const [processing, setProcessing] = useState(false)

  // Handle conference query parameter - set conference from URL if provided
  useEffect(() => {
    const conferenceId = searchParams?.get('conference')
    if (conferenceId && conferences.length > 0) {
      const conference = conferences.find((c) => c.id === conferenceId)
      if (conference && conference.id !== currentConference?.id) {
        setCurrentConference(conference)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, conferences])

  useEffect(() => {
    if (currentConference) {
      loadReminderStats()
      if (activeTab === 'refunds') {
        loadRefunds()
      } else if (activeTab === 'history') {
        loadPaymentHistory()
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, currentConference])

  const loadReminderStats = async () => {
    if (!currentConference) return
    try {
      const response = await fetch(
        `/api/admin/payment-reminders?conference_id=${currentConference.id}`
      )
      const data = await response.json()
      if (response.ok) {
        setReminderStats(data)
      }
    } catch (error) {
      console.error('Failed to load reminder stats:', error)
    }
  }

  const loadRefunds = async () => {
    if (!currentConference) return

    try {
      setLoading(true)
      const response = await fetch(`/api/admin/refunds?conference_id=${currentConference.id}`)
      const data = await response.json()
      if (response.ok) {
        setRefunds(data.refunds || [])
      }
    } catch (error) {
      console.error('Failed to load refunds:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadPaymentHistory = async () => {
    if (!currentConference) return

    try {
      setLoading(true)
      const response = await fetch(`/api/admin/payment-history?conference_id=${currentConference.id}`)
      const data = await response.json()
      if (response.ok) {
        setPaymentHistory(data.history || [])
      }
    } catch (error) {
      console.error('Failed to load payment history:', error)
    } finally {
      setLoading(false)
    }
  }

  const sendReminders = async (dryRun = false) => {
    if (!currentConference) return
    try {
      setProcessing(true)
      const response = await fetch(
        `/api/admin/payment-reminders?conference_id=${currentConference.id}&daysSinceRegistration=3&maxReminders=3&dryRun=${dryRun}`,
        { method: 'POST' }
      )
      const data = await response.json()
      if (response.ok) {
        showSuccess(data.message)
        loadReminderStats()
      } else {
        showError(t('errorPrefix') + data.error)
      }
    } catch (error) {
      showError(t('errorSendingReminders'))
    } finally {
      setProcessing(false)
    }
  }

  const handleRefundRequest = (refund: Refund) => {
    setSelectedRefund(refund)
    setRefundAmount(refund.refund_amount?.toString() || '')
    setRefundReason(refund.refund_reason || '')
    setRefundModalOpen(true)
  }

  const processRefund = async (processNow = false) => {
    if (!selectedRefund) return

    try {
      setProcessing(true)
      const response = await fetch('/api/admin/refunds', {
        method: processNow ? 'POST' : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          registrationId: selectedRefund.id,
          amount: parseFloat(refundAmount) || undefined,
          reason: refundReason,
          processRefund: processNow,
          status: processNow ? undefined : 'approved',
        }),
      })

      const data = await response.json()
      if (response.ok) {
        showSuccess(data.message)
        setRefundModalOpen(false)
        setSelectedRefund(null)
        loadRefunds()
      } else {
        showError(t('errorPrefix') + data.error)
      }
    } catch (error) {
      showError(t('errorProcessingRefund'))
    } finally {
      setProcessing(false)
    }
  }

  const updateRefundStatus = async (registrationId: string, status: 'approved' | 'rejected', reason?: string) => {
    try {
      setProcessing(true)
      const response = await fetch('/api/admin/refunds', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          registrationId,
          status,
          reason,
        }),
      })

      const data = await response.json()
      if (response.ok) {
        showSuccess(data.message)
        loadRefunds()
      } else {
        showError(t('errorPrefix') + data.error)
      }
    } catch (error) {
      showError(t('errorUpdatingRefundStatus'))
    } finally {
      setProcessing(false)
    }
  }

  if (!currentConference && !conferenceLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-10 h-10 text-indigo-700" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-3">{tDashboard('noConferenceSelected')}</h2>
          <p className="text-slate-600 mb-6">
            {t('noConference')}
          </p>
          <Link
            href="/admin/conferences"
            className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-700 text-white rounded-lg font-semibold hover:bg-indigo-800 transition-all shadow-none"
          >
            {tConferences('title')}
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-900">{t('title')}</h1>
        <p className="mt-2 text-slate-600">{t('subtitle')}</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {(['reminders', 'refunds', 'history'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab
                  ? 'border-indigo-500 text-indigo-700'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
              }`}
            >
              {tab === 'reminders' && t('reminders')}
              {tab === 'refunds' && t('refunds')}
              {tab === 'history' && t('history')}
            </button>
          ))}
        </nav>
      </div>

      {/* Payment Reminders Tab */}
      {activeTab === 'reminders' && (
        <div className="bg-white rounded-lg shadow-none border border-slate-200 p-6">
          <h2 className="text-xl font-semibold text-slate-900 mb-4">{t('paymentReminders')}</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
              <p className="text-sm text-indigo-700 font-medium">{t('pendingPayments')}</p>
              <p className="text-2xl font-bold text-indigo-900">{reminderStats.totalPending}</p>
            </div>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-600 font-medium">{t('withRemindersSent')}</p>
              <p className="text-2xl font-bold text-yellow-900">{reminderStats.withReminders}</p>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-sm text-green-600 font-medium">{t('avgReminders')}</p>
              <p className="text-2xl font-bold text-green-900">
                {reminderStats.averageReminders.toFixed(1)}
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => sendReminders(true)}
              disabled={processing}
              className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors disabled:opacity-50"
            >
              {processing ? t('testing') : t('testRemindersDryRun')}
            </button>
            <button
              onClick={() => sendReminders(false)}
              disabled={processing}
              className="px-4 py-2 bg-indigo-700 text-white rounded-lg hover:bg-indigo-800 transition-colors disabled:opacity-50"
            >
              {processing ? t('sending') : t('sendReminders')}
            </button>
          </div>

          <div className="mt-6 bg-slate-50 border border-slate-200 rounded-lg p-4">
            <h3 className="font-semibold text-slate-900 mb-2">{t('howItWorks')}</h3>
            <ul className="text-sm text-slate-600 space-y-1 list-disc list-inside">
              <li>{t('howItWorksBullet1')}</li>
              <li>{t('howItWorksBullet2')}</li>
              <li>{t('howItWorksBullet3')}</li>
            </ul>
          </div>
        </div>
      )}

      {/* Refunds Tab */}
      {activeTab === 'refunds' && (
        <div className="bg-white rounded-lg shadow-none border border-slate-200">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="text-xl font-semibold text-slate-900">{t('refundRequests')}</h2>
          </div>
          {loading ? (
            <div className="p-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-700 mx-auto"></div>
            </div>
          ) : refunds.length === 0 ? (
            <div className="p-12 text-center text-slate-500">{t('noRefundRequestsFound')}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">{t('name')}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">{t('email')}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">{t('amount')}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">{t('status')}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">{t('requested')}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">{t('actions')}</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {refunds.map((refund) => (
                    <tr key={refund.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {refund.first_name} {refund.last_name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">{refund.email}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {formatMoney(refund.refund_amount || 0, refund.currency)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            refund.refund_status === 'processed'
                              ? 'bg-green-100 text-green-800'
                              : refund.refund_status === 'approved'
                                ? 'bg-indigo-100 text-indigo-800'
                                : refund.refund_status === 'rejected'
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {refund.refund_status === 'requested'
                            ? t('statusRequested')
                            : refund.refund_status === 'approved'
                              ? t('statusApproved')
                              : refund.refund_status === 'rejected'
                                ? t('statusRejected')
                                : refund.refund_status === 'processed'
                                  ? t('statusProcessed')
                                  : refund.refund_status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                        {refund.refund_requested_at
                          ? new Date(refund.refund_requested_at).toLocaleDateString()
                          : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <a
                          href={`/api/admin/invoice-pdf?registrationId=${refund.id}`}
                          target="_blank"
                          className="text-indigo-700 hover:text-indigo-900 mr-3"
                        >
                          {t('invoicePdf')}
                        </a>
                        {refund.refund_status === 'requested' && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => updateRefundStatus(refund.id, 'approved')}
                              className="text-indigo-700 hover:text-indigo-900"
                            >
                              {t('approve')}
                            </button>
                            <button
                              onClick={() => updateRefundStatus(refund.id, 'rejected')}
                              className="text-red-600 hover:text-red-900"
                            >
                              {t('reject')}
                            </button>
                            <button
                              onClick={() => handleRefundRequest(refund)}
                              className="text-green-600 hover:text-green-900"
                            >
                              {t('process')}
                            </button>
                          </div>
                        )}
                        {refund.refund_status === 'approved' && (
                          <button
                            onClick={() => handleRefundRequest(refund)}
                            className="text-green-600 hover:text-green-900"
                          >
                            {t('processRefund')}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Payment History Tab */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-lg shadow-none border border-slate-200">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="text-xl font-semibold text-slate-900">{t('paymentHistory')}</h2>
          </div>
          {loading ? (
            <div className="p-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-700 mx-auto"></div>
            </div>
          ) : paymentHistory.length === 0 ? (
            <div className="p-12 text-center text-slate-500">{t('noPaymentHistoryFound')}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">{t('date')}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">{t('type')}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">{t('amount')}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">{t('paymentMethod')}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">{t('status')}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">{t('description')}</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {paymentHistory.map((entry) => (
                    <tr key={entry.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                        {new Date(entry.created_at).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            entry.transaction_type === 'payment'
                              ? 'bg-green-100 text-green-800'
                              : entry.transaction_type === 'refund'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-slate-100 text-slate-800'
                          }`}
                        >
                          {entry.transaction_type}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={entry.amount < 0 ? 'text-red-600' : 'text-green-600'}
                        >
                          {entry.amount < 0 ? '-' : '+'}
                          {formatMoney(Math.abs(entry.amount), entry.currency)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <PaymentMethodBadge
                          method={entry.payment_method}
                          labels={{
                            card: t('methodCard'),
                            bankTransfer: t('methodBankTransfer'),
                            cash: t('methodCash'),
                            other: t('methodOther'),
                            unknown: t('methodUnknown'),
                          }}
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            entry.status === 'completed'
                              ? 'bg-green-100 text-green-800'
                              : entry.status === 'failed'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {entry.status === 'completed'
                            ? t('statusCompleted')
                            : entry.status === 'failed'
                              ? t('statusFailed')
                              : entry.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500">
                        {entry.description || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Refund Modal */}
      {refundModalOpen && selectedRefund && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-none max-w-md w-full mx-4">
            <div className="px-6 py-4 border-b border-slate-200">
              <h3 className="text-lg font-semibold text-slate-900">{t('processRefund')}</h3>
            </div>
            <div className="px-6 py-4 space-y-4">
              <div>
                <p className="text-sm text-slate-600">
                  <strong>{t('name')}:</strong> {selectedRefund.first_name} {selectedRefund.last_name}
                </p>
                <p className="text-sm text-slate-600">
                  <strong>{t('email')}:</strong> {selectedRefund.email}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  {t('refundAmount')}
                </label>
                <input
                  type="number"
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(e.target.value)}
                  placeholder={t('refundAmountPlaceholder')}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  {t('reason')}
                </label>
                <textarea
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  placeholder={t('reasonPlaceholder')}
                  rows={3}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
            <div className="px-6 py-4 border-t border-slate-200 flex justify-end gap-3">
              <button
                onClick={() => {
                  setRefundModalOpen(false)
                  setSelectedRefund(null)
                }}
                className="px-4 py-2 text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
                disabled={processing}
              >
                {t('cancel')}
              </button>
              <button
                onClick={() => processRefund(true)}
                className="px-4 py-2 bg-indigo-700 text-white rounded-lg hover:bg-indigo-800 transition-colors disabled:opacity-50"
                disabled={processing}
              >
                {processing ? t('processing') : t('processRefund')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// Wrapper with Suspense boundary
export default function PaymentsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-700"></div>
        </div>
      }
    >
      <PaymentsPageContent />
    </Suspense>
  )
}