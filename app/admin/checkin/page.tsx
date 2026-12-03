'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Html5Qrcode } from 'html5-qrcode'
import { useConference } from '@/contexts/ConferenceContext'
import Link from 'next/link'
import { AlertCircle } from 'lucide-react'

interface CheckInResult {
  success: boolean
  message: string
  registration?: {
    id: string
    name: string
    email: string
    checkedIn: boolean
    checkedInAt?: string
  }
}

export default function CheckInPage() {
  const t = useTranslations('admin.checkin')
  const c = useTranslations('admin.common')
  const tDashboard = useTranslations('admin.dashboard')
  const tConferences = useTranslations('admin.conferences')
  const { currentConference, loading: conferenceLoading } = useConference()
  const [scanning, setScanning] = useState(false)
  const [result, setResult] = useState<CheckInResult | null>(null)
  const [manualId, setManualId] = useState('')
  const [processing, setProcessing] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const router = useRouter()

  useEffect(() => {
    return () => {
      // Cleanup scanner on unmount
      if (scannerRef.current) {
        scannerRef.current
          .stop()
          .then(() => {
            scannerRef.current?.clear()
          })
          .catch(() => {})
      }
    }
  }, [])

  const startScanning = async () => {
    try {
      const scanner = new Html5Qrcode('qr-reader')
      scannerRef.current = scanner

      await scanner.start(
        { facingMode: 'environment' }, // Use back camera on mobile
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText) => {
          // QR code detected
          handleQRCodeScan(decodedText)
        },
        (errorMessage) => {
          // Ignore scan errors (they happen frequently while scanning)
        }
      )

      setScanning(true)
      setResult(null)
    } catch (error) {
      alert(t('cameraError'))
      console.error('Camera error:', error)
    }
  }

  const stopScanning = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop()
        scannerRef.current.clear()
        scannerRef.current = null
      } catch (error) {
        console.error('Error stopping scanner:', error)
      }
    }
    setScanning(false)
  }

  const handleQRCodeScan = async (registrationId: string) => {
    if (processing || !currentConference) return

    try {
      setProcessing(true)
      const response = await fetch('/api/admin/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          registrationId,
          conferenceId: currentConference.id,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setResult({
          success: true,
          message: data.message,
          registration: data.registration,
        })
        stopScanning()
        // Clear result after 3 seconds
        setTimeout(() => {
          setResult(null)
          if (!scanning) startScanning()
        }, 3000)
      } else {
        setResult({
          success: false,
          message: data.error || t('failedToCheckIn'),
        })
      }
    } catch (error) {
      setResult({
        success: false,
        message: t('networkError'),
      })
    } finally {
      setProcessing(false)
    }
  }

  const handleManualCheckIn = async () => {
    if (!manualId.trim()) {
      alert(t('enterRegistrationId'))
      return
    }

    await handleQRCodeScan(manualId.trim())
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
    <div className="min-h-screen bg-slate-50 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => router.back()}
            className="mb-4 text-indigo-700 hover:text-indigo-700 flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            {c('back')}
          </button>
          <h1 className="text-3xl font-bold text-slate-900">{t('title')}</h1>
          <p className="mt-2 text-slate-600">{t('subtitle')}</p>
        </div>

        {/* Success/Error Message */}
        {result && (
          <div
            className={`mb-6 p-4 rounded-lg ${
              result.success
                ? 'bg-green-50 border border-green-200 text-green-800'
                : 'bg-red-50 border border-red-200 text-red-800'
            }`}
          >
            <div className="flex items-start">
              {result.success ? (
                <svg className="w-6 h-6 mr-3 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ) : (
                <svg className="w-6 h-6 mr-3 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              )}
              <div className="flex-1">
                <p className="font-semibold">{result.message}</p>
                {result.registration && (
                  <div className="mt-2 text-sm space-y-2">
                    <p>
                      <strong>{t('nameLabel')}</strong> {result.registration.name}
                    </p>
                    <p>
                      <strong>{t('emailLabel')}</strong> {result.registration.email}
                    </p>
                    {result.registration.checkedInAt && (
                      <p>
                        <strong>{t('checkedInAtLabel')}</strong>{' '}
                        {new Date(result.registration.checkedInAt).toLocaleString()}
                      </p>
                    )}
                    {currentConference && (
                      <button
                        type="button"
                        className="mt-2 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-800 text-white"
                        onClick={async () => {
                          try {
                            const res = await fetch('/api/admin/badges/generate', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({
                                registrationId: result.registration!.id,
                                conferenceId: currentConference.id,
                              }),
                            })
                            if (!res.ok) throw new Error('Badge failed')
                            const blob = await res.blob()
                            const url = URL.createObjectURL(blob)
                            const a = document.createElement('a')
                            a.href = url
                            a.download = `badge-${result.registration!.id.slice(0, 8)}.pdf`
                            a.click()
                            URL.revokeObjectURL(url)
                          } catch {
                            alert(t('badgeFailed'))
                          }
                        }}
                      >
                        {t('downloadBadge')}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Camera View */}
        {scanning ? (
          <div className="bg-white rounded-lg shadow-none border border-slate-200 p-4 mb-6">
            <div id="qr-reader" className="mb-4"></div>
            <div className="flex gap-3">
              <button
                onClick={stopScanning}
                className="flex-1 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                {t('stopScanning')}
              </button>
            </div>
            <p className="text-center text-sm text-slate-500 mt-4">
              {t('pointCameraHint')}
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-none border border-slate-200 p-6 mb-6">
            <button
              onClick={startScanning}
              className="w-full px-6 py-4 bg-indigo-700 text-white rounded-lg hover:bg-indigo-800 transition-colors flex items-center justify-center gap-3 text-lg"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
              </svg>
              {t('startScanning')}
            </button>
          </div>
        )}

        {/* Manual Entry */}
        <div className="bg-white rounded-lg shadow-none border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">{t('manualCheckIn')}</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                {t('registrationId')}
              </label>
              <input
                type="text"
                value={manualId}
                onChange={(e) => setManualId(e.target.value)}
                placeholder={t('placeholderManualId')}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleManualCheckIn()
                  }
                }}
              />
            </div>
            <button
              onClick={handleManualCheckIn}
              disabled={processing || !manualId.trim()}
              className="w-full px-6 py-3 bg-indigo-700 text-white rounded-lg hover:bg-indigo-800 transition-colors disabled:bg-slate-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {processing ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  {t('processing')}
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {t('checkIn')}
                </>
              )}
            </button>
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-6 bg-indigo-50 border border-indigo-200 rounded-lg p-4">
          <h3 className="font-semibold text-indigo-900 mb-2">{t('howToUse')}</h3>
          <ol className="list-decimal list-inside text-sm text-indigo-800 space-y-1">
            <li>{t('howToUse1')}</li>
            <li>{t('howToUse2')}</li>
            <li>{t('howToUse3')}</li>
            <li>{t('howToUse4')}</li>
          </ol>
        </div>
      </div>
    </div>
  )
}
