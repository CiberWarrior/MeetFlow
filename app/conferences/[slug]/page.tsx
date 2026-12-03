'use client'

import { Suspense, useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import {
  Calendar,
  MapPin,
  Users,
  Upload,
  ArrowRight,
  Clock,
  CheckCircle,
  Building2,
} from 'lucide-react'
import ConferencePilot from '@/components/conference/ConferencePilot'
import type { Conference } from '@/types/conference'

export default function ConferencePage() {
  const t = useTranslations('conferencePage')
  const params = useParams()
  const slug = params?.slug as string
  const [conference, setConference] = useState<Conference | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!slug) return

    const loadConference = async () => {
      try {
        setLoading(true)
        // Add cache busting with timestamp to ensure fresh data
        const timestamp = new Date().getTime()
        const response = await fetch(`/api/conferences/${slug}?t=${timestamp}`, {
          cache: 'no-store',
          headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0',
          },
        })
        const data = await response.json()

        if (!response.ok) {
          setError(data.error || t('conferenceNotFound'))
          return
        }

        setConference(data.conference)
      } catch (err) {
        setError(t('loadFailed'))
        console.error('Error loading conference:', err)
      } finally {
        setLoading(false)
      }
    }

    loadConference()
  }, [slug, t])

  if (loading) {
    return (
      <main className="min-h-screen bg-white">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">{t('loadingConference')}</p>
          </div>
        </div>
      </main>
    )
  }

  if (error || !conference) {
    return (
      <main className="min-h-screen bg-white">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <Building2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {t('conferenceNotFound')}
            </h1>
            <p className="text-gray-600 mb-6">{error || t('conferenceNotFoundDesc')}</p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold"
            >
              <ArrowRight className="w-4 h-4 rotate-180" />
              {t('backToHome')}
            </Link>
          </div>
        </div>
      </main>
    )
  }

  const settings = conference.settings || {}
  const pricing = conference.pricing || {}
  const registrationEnabled = settings.registration_enabled !== false
  const abstractSubmissionEnabled =
    settings.abstract_submission_enabled !== false

  return (
    <>
      {/* Hero Section - Compact with text left, logo right */}
      <section className="relative py-8 md:py-12 bg-gradient-to-br from-red-800 via-red-900 to-red-950 text-white overflow-hidden">
        {/* Geometric pattern background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 opacity-10">
            <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>
          </div>
          
          {/* Gradient orbs */}
          <div className="absolute top-1/4 left-[5%] w-64 h-64 bg-red-500/10 rounded-full filter blur-3xl"></div>
          <div className="absolute bottom-1/4 right-[5%] w-80 h-80 bg-red-600/10 rounded-full filter blur-3xl"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full z-10">
          <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-center">
            {/* Left side - Text content */}
            <div className="text-left">
              {/* Main Title */}
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black mb-4 leading-tight text-white">
                {conference.name}
              </h1>

              {/* Description */}
              {conference.description && (
                <p className="text-lg md:text-xl mb-6 text-red-100 leading-relaxed">
                  {conference.description}
                </p>
              )}

              {/* Conference Details - Horizontal layout */}
              <div className="flex flex-wrap gap-4">
                {conference.start_date && (
                  <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20">
                    <Calendar className="w-5 h-5 text-white" />
                    <div>
                      <div className="text-xs text-red-200/80 font-semibold uppercase tracking-wide">Start Date</div>
                      <div className="font-bold text-white text-sm">
                        {new Date(conference.start_date).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {conference.location && (
                  <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20">
                    <MapPin className="w-5 h-5 text-white" />
                    <div>
                      <div className="text-xs text-red-200/80 font-semibold uppercase tracking-wide">Location</div>
                      <div className="font-bold text-white text-sm">
                        {conference.location}
                      </div>
                    </div>
                  </div>
                )}

                {conference.venue && (
                  <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20">
                    <Building2 className="w-5 h-5 text-white" />
                    <div>
                      <div className="text-xs text-red-200/80 font-semibold uppercase tracking-wide">Venue</div>
                      <div className="font-bold text-white text-sm">
                        {conference.venue}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right side - Logo box */}
            {conference.logo_url && (
              <div className="flex justify-center md:justify-end">
                <div className="p-10 md:p-12 rounded-3xl bg-white shadow-2xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={conference.logo_url}
                    alt={conference.name}
                    className="max-h-64 md:max-h-80 mx-auto"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <Suspense fallback={null}>
        <ConferencePilot conference={conference} />
      </Suspense>

      {/* Registration and Abstract Forms - Modern Cards */}
      {(registrationEnabled || abstractSubmissionEnabled) && (
        <section className="relative py-24 bg-gradient-to-b from-white via-gray-50/50 to-white overflow-hidden">
          {/* Background decoration */}
          <div className="absolute inset-0">
            <div className="absolute top-0 left-0 w-96 h-96 bg-blue-500/5 rounded-full filter blur-3xl"></div>
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-500/5 rounded-full filter blur-3xl"></div>
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Section Header */}
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-gray-900 mb-4">
                {t('welcome')}
              </h2>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                {t('welcomeSubtitle')}
              </p>
            </div>

            {/* Action Cards Grid */}
            <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto mb-16">
              {/* Registration Card */}
              {registrationEnabled && (
                <Link
                  href={`/conferences/${slug}/register`}
                  className="group relative bg-white rounded-3xl p-8 md:p-10 border-2 border-gray-100 shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden"
                >
                  {/* Hover gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-50/0 via-blue-50/0 to-transparent group-hover:from-blue-50/50 group-hover:via-blue-50/30 transition-all duration-500"></div>
                  
                  <div className="relative z-10">
                    {/* Icon */}
                    <div className="mb-6">
                      <div 
                        className="w-20 h-20 rounded-3xl flex items-center justify-center mb-6 shadow-xl group-hover:scale-110 group-hover:rotate-3 transition-all duration-300"
                        style={
                          conference.primary_color
                            ? {
                                background: `linear-gradient(135deg, ${conference.primary_color} 0%, ${conference.primary_color}DD 100%)`,
                              }
                            : {
                                background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
                              }
                        }
                      >
                        <Users className="w-10 h-10 text-white" />
                      </div>
                      <h3 className="text-3xl font-black text-gray-900 mb-3">
                        {t('registrationFormTitle')}
                      </h3>
                      <p className="text-gray-600 leading-relaxed mb-6 text-base">
                        {t('registrationFormDesc')}
                      </p>
                    </div>

                    {/* Benefits */}
                    <div className="space-y-3 mb-8">
                      <div className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                        <span className="text-sm font-semibold text-gray-800">
                          {t('securePayment')}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0" />
                        <span className="text-sm font-semibold text-gray-800">
                          {t('instantConfirmation')}
                        </span>
                      </div>
                      {pricing.early_bird && (
                        <div className="flex items-center gap-3">
                          <CheckCircle className="w-5 h-5 text-purple-600 flex-shrink-0" />
                          <span className="text-sm font-semibold text-gray-800">
                            {t('earlyBirdAvailable')}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* CTA Button */}
                    <div className="flex items-center gap-2 text-blue-600 group-hover:text-blue-700 font-semibold">
                      <span>{t('startRegistration')}</span>
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              )}

              {/* Abstract Submission Card */}
              {abstractSubmissionEnabled && (
                <Link
                  href={`/conferences/${slug}/submit-abstract`}
                  className="group relative bg-white rounded-3xl p-8 md:p-10 border-2 border-gray-100 shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden"
                >
                  {/* Hover gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-50/0 via-purple-50/0 to-transparent group-hover:from-purple-50/50 group-hover:via-purple-50/30 transition-all duration-500"></div>
                  
                  <div className="relative z-10">
                    {/* Icon */}
                    <div className="mb-6">
                      <div 
                        className="w-20 h-20 rounded-3xl flex items-center justify-center mb-6 shadow-xl group-hover:scale-110 group-hover:rotate-3 transition-all duration-300"
                        style={
                          conference.primary_color
                            ? {
                                background: `linear-gradient(135deg, ${conference.primary_color} 0%, ${conference.primary_color}DD 100%)`,
                              }
                            : {
                                background: 'linear-gradient(135deg, #9333EA 0%, #7C3AED 100%)',
                              }
                        }
                      >
                        <Upload className="w-10 h-10 text-white" />
                      </div>
                      <h3 className="text-3xl font-black text-gray-900 mb-3">
                        {t('abstractSubmissionTitle')}
                      </h3>
                      <p className="text-gray-600 leading-relaxed mb-6 text-base">
                        {t('abstractSubmissionDesc')}
                      </p>
                    </div>

                    {/* Benefits */}
                    <div className="space-y-3 mb-8">
                      <div className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-purple-600 flex-shrink-0" />
                        <span className="text-sm font-semibold text-gray-800">
                          {t('wordFormat')}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                        <span className="text-sm font-semibold text-gray-800">
                          {t('quickUpload')}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-violet-600 flex-shrink-0" />
                        <span className="text-sm font-semibold text-gray-800">
                          {t('instantSubmissionConfirmation')}
                        </span>
                      </div>
                    </div>

                    {/* CTA Button */}
                    <div className="flex items-center gap-2 text-purple-600 group-hover:text-purple-700 font-semibold">
                      <span>{t('submitAbstract')}</span>
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              )}

            </div>

            {/* Divider with elegant styling */}
            {((registrationEnabled || abstractSubmissionEnabled) && (conference.start_date || pricing.early_bird?.deadline || pricing.regular)) && (
              <div className="my-16">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gradient-to-r from-transparent via-gray-300 to-transparent"></div>
                  </div>
                  <div className="relative flex justify-center">
                    <span className="bg-gradient-to-br from-gray-50 to-white px-6 py-2 text-gray-500 text-sm font-semibold tracking-wide uppercase">
                      {t('additionalInformation')}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Important Dates and Registration Fee Section - Premium Design */}
            {(conference.start_date || pricing.early_bird?.deadline || pricing.regular) && (
              <div className="grid md:grid-cols-2 gap-8">
                  {/* Important Dates Card - Enhanced */}
                  {(conference.start_date || pricing.early_bird?.deadline) && (
                    <div className="group relative bg-white rounded-3xl p-8 md:p-10 border border-gray-200 shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden">
                      {/* Subtle gradient overlay on hover */}
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/0 via-blue-50/0 to-purple-50/0 group-hover:from-blue-50/50 group-hover:via-blue-50/30 group-hover:to-purple-50/50 transition-all duration-500"></div>
                      
                      <div className="relative z-10">
                        {/* Header with icon */}
                        <div className="flex items-center gap-4 mb-8 pb-6 border-b border-gray-100">
                          <div className="relative">
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600 flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                              <Clock className="w-7 h-7 text-white" />
                            </div>
                            <div className="absolute -top-1 -right-1 w-4 h-4 bg-blue-400 rounded-full border-2 border-white animate-pulse"></div>
                          </div>
                          <div>
                            <h3 className="text-2xl font-black text-gray-900 tracking-tight">
                              {t('importantDates')}
                            </h3>
                            <p className="text-sm text-gray-500 mt-0.5">{t('keyDeadlines')}</p>
                          </div>
                        </div>

                        {/* Dates list with enhanced styling */}
                        <ul className="space-y-5">
                          {pricing.early_bird?.deadline && (
                            <li className="group/item relative">
                              <div className="flex items-start gap-4 p-4 rounded-xl bg-gradient-to-r from-green-50 to-emerald-50 border border-green-100 hover:border-green-200 hover:shadow-md transition-all duration-200">
                                <div className="relative flex-shrink-0">
                                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-md group-hover/item:scale-110 group-hover/item:rotate-6 transition-all duration-300">
                                    <Users className="w-6 h-6 text-white" />
                                  </div>
                                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white"></div>
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-1.5">
                                    <span className="text-xs font-bold text-green-700 uppercase tracking-wide">{t('earlyRegistration')}</span>
                                    <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-semibold rounded-full">{t('limitedTime')}</span>
                                  </div>
                                  <div className="text-lg font-bold text-gray-900">
                                    {new Date(
                                      pricing.early_bird.deadline
                                    ).toLocaleDateString('en-US', {
                                      year: 'numeric',
                                      month: 'long',
                                      day: 'numeric',
                                    })}
                                  </div>
                                  <div className="text-xs text-gray-500 mt-1">
                                    {t('saveEarlyBird')}
                                  </div>
                                </div>
                              </div>
                            </li>
                          )}
                          {conference.start_date && (
                            <li className="group/item relative">
                              <div className="flex items-start gap-4 p-4 rounded-xl bg-gradient-to-r from-purple-50 to-violet-50 border border-purple-100 hover:border-purple-200 hover:shadow-md transition-all duration-200">
                                <div className="relative flex-shrink-0">
                                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center shadow-md group-hover/item:scale-110 group-hover/item:rotate-6 transition-all duration-300">
                                    <Calendar className="w-6 h-6 text-white" />
                                  </div>
                                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-purple-400 rounded-full border-2 border-white"></div>
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-1.5">
                                    <span className="text-xs font-bold text-purple-700 uppercase tracking-wide">{t('conferenceDates')}</span>
                                  </div>
                                  <div className="text-lg font-bold text-gray-900">
                                    {new Date(
                                      conference.start_date
                                    ).toLocaleDateString('en-US', {
                                      year: 'numeric',
                                      month: 'long',
                                      day: 'numeric',
                                    })}
                                    {conference.end_date &&
                                      ` - ${new Date(
                                        conference.end_date
                                      ).toLocaleDateString('en-US', {
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric',
                                      })}`}
                                  </div>
                                  <div className="text-xs text-gray-500 mt-1">
                                    {t('markYourCalendar')}
                                  </div>
                                </div>
                              </div>
                            </li>
                          )}
                        </ul>
                      </div>
                    </div>
                  )}

                {/* Additional Information Card - Placeholder for future content */}
                <div className="group relative bg-white rounded-3xl p-8 md:p-10 border border-gray-200 shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden">
                  {/* Subtle gradient overlay on hover */}
                  <div className="absolute inset-0 bg-gradient-to-br from-orange-50/0 via-orange-50/0 to-amber-50/0 group-hover:from-orange-50/50 group-hover:via-orange-50/30 group-hover:to-amber-50/50 transition-all duration-500"></div>
                  
                  <div className="relative z-10">
                    {/* Header with icon */}
                    <div className="flex items-center gap-4 mb-8 pb-6 border-b border-gray-100">
                      <div className="relative">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-500 via-orange-600 to-amber-600 flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                          <Building2 className="w-7 h-7 text-white" />
                        </div>
                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-orange-400 rounded-full border-2 border-white animate-pulse"></div>
                      </div>
                      <div>
                        <h3 className="text-2xl font-black text-gray-900 tracking-tight">
                          {t('additionalInformation')}
                        </h3>
                        <p className="text-sm text-gray-500 mt-0.5">{t('moreDetailsSoon')}</p>
                      </div>
                    </div>

                    {/* Placeholder content */}
                    <div className="space-y-4">
                      <div className="p-6 rounded-xl bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-100">
                        <p className="text-sm text-gray-600 text-center italic">
                          {t('contentPlaceholder')}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

    </>
  )
}

