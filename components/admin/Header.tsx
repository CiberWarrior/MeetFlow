'use client'

import { useState, useRef, useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { LogOut, ExternalLink, ChevronDown, Shield, Users, X, Search } from 'lucide-react'
import { useConference } from '@/contexts/ConferenceContext'
import { useAuth } from '@/contexts/AuthContext'
import {
  calendarDay,
  conferenceTiming,
  groupConferencesForSwitcher,
  nextAdminConferenceHref,
  todayInZagreb,
  type ConferenceTiming,
} from '@/lib/conference-switcher'

export default function Header({ onMenuClick }: { onMenuClick?: () => void }) {
  const router = useRouter()
  const pathname = usePathname()
  const locale = useLocale()
  const t = useTranslations('admin.header')
  const tSidebar = useTranslations('admin.sidebar')
  const [loggingOut, setLoggingOut] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [conferenceQuery, setConferenceQuery] = useState('')
  const [finishedOpen, setFinishedOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const { currentConference, conferences, setCurrentConference } = useConference()
  const { isSuperAdmin, role, isImpersonating, impersonatedProfile, originalProfile, stopImpersonation } = useAuth()

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const today = todayInZagreb()
  const showConferenceSearch = conferences.length > 6
  const { upcoming, finished } = groupConferencesForSwitcher(conferences, conferenceQuery, today)
  const finishedVisible = finishedOpen || conferenceQuery.trim().length > 0
  const currentTiming = currentConference ? conferenceTiming(currentConference, today) : null

  useEffect(() => {
    if (!dropdownOpen) {
      setConferenceQuery('')
      return
    }
    setFinishedOpen(
      currentConference ? conferenceTiming(currentConference, todayInZagreb()) === 'finished' : false
    )
  }, [dropdownOpen, currentConference])

  const selectConference = (conferenceId: string) => {
    const conference = conferences.find((item) => item.id === conferenceId)
    if (!conference) return
    setCurrentConference(conference)
    setDropdownOpen(false)
    const href = nextAdminConferenceHref(pathname, window.location.search, conference.id)
    if (href) router.replace(href)
  }

  const handleLogout = async () => {
    setLoggingOut(true)

    try {
      const response = await fetch('/api/admin/logout', {
        method: 'POST',
      })

      if (response.ok) {
        router.push('/auth/admin-login')
        router.refresh()
      }
    } catch (error) {
      // Logout error - silently fail
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <>
      {/* Impersonation Banner */}
      {isImpersonating && impersonatedProfile && originalProfile && (
        <div className="flex items-center justify-between bg-amber-500 px-6 py-3 text-white">
          <div className="flex items-center gap-3">
            <Shield className="h-5 w-5" />
            <span className="font-semibold">
              {t('viewingAs')} <span className="font-bold">{impersonatedProfile.full_name || impersonatedProfile.email}</span>
              {' '}({impersonatedProfile.email})
            </span>
            <span className="text-sm text-amber-100">
              • {t('original')} {originalProfile.full_name || originalProfile.email}
            </span>
          </div>
          <button
            onClick={stopImpersonation}
            className="flex items-center gap-2 rounded-[10px] bg-amber-600 px-4 py-1.5 text-sm font-medium transition-colors hover:bg-amber-700"
          >
            <X className="h-4 w-4" />
            {t('exitImpersonation')}
          </button>
        </div>
      )}
      <header className="border-b border-slate-200 bg-white">
        <div className="flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
        <div className="flex min-w-0 items-center gap-3 sm:gap-6">
          {onMenuClick && (
            <button
              type="button"
              onClick={onMenuClick}
              className="-ml-1 rounded-[10px] p-2 text-slate-700 hover:bg-slate-100 md:hidden"
              aria-label={tSidebar('openMenu')}
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          )}
          {role && (
            <div className="hidden items-center gap-2 rounded-[10px] border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-900 sm:flex">
              {isSuperAdmin ? (
                <>
                  <Shield className="h-4 w-4 text-amber-600" />
                  <span>{tSidebar('superAdmin')}</span>
                </>
              ) : (
                <>
                  <Users className="h-4 w-4 text-indigo-700" />
                  <span>{tSidebar('conferenceAdmin')}</span>
                </>
              )}
            </div>
          )}

          {/* Conference Switcher */}
          {conferences.length > 0 && (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex max-w-[11rem] items-center gap-2 rounded-[10px] border border-slate-200 bg-slate-50 px-3 py-2 transition-colors hover:bg-slate-100 sm:max-w-xs sm:px-4"
                aria-expanded={dropdownOpen}
                aria-haspopup="listbox"
              >
                <span className="min-w-0 truncate text-sm font-semibold text-slate-800">
                  {currentConference ? currentConference.name : t('selectConference')}
                </span>
                {currentTiming && currentTiming !== 'undated' && (
                  <span className="hidden shrink-0 rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-800 sm:inline">
                    {t(STATUS_KEY[currentTiming])}
                  </span>
                )}
                <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
              </button>

              {dropdownOpen && (
                <div className="absolute left-0 top-full z-50 mt-2 w-[22rem] max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white py-2 shadow-lg">
                  <div className="border-b border-slate-200 px-3 py-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      {t('yourConferences', { count: conferences.length })}
                    </p>
                    {showConferenceSearch && (
                      <div className="relative mt-2">
                        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                        <input
                          value={conferenceQuery}
                          onChange={(event) => setConferenceQuery(event.target.value)}
                          placeholder={t('searchConferences')}
                          className="w-full rounded-lg border border-slate-200 py-1.5 pl-8 pr-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    )}
                  </div>
                  <div className="max-h-96 overflow-y-auto py-1" role="listbox">
                    {upcoming.length === 0 && finished.length === 0 ? (
                      <p className="px-4 py-6 text-sm text-slate-500">{t('noConferenceMatches')}</p>
                    ) : (
                      <>
                        {upcoming.length > 0 && (
                          <ConferenceGroup
                            label={t('groupUpcoming')}
                            conferences={upcoming}
                            currentId={currentConference?.id}
                            locale={locale}
                            today={today}
                            statusLabel={(timing) => t(STATUS_KEY[timing])}
                            kindLabel={(eventType) => t(EVENT_KIND_KEY[eventKind(eventType)])}
                            onSelect={selectConference}
                          />
                        )}
                        {finished.length > 0 && (
                          <div>
                            <button
                              type="button"
                              onClick={() => setFinishedOpen((open) => !open)}
                              className="flex w-full items-center justify-between px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 hover:bg-slate-50"
                            >
                              {t('groupFinished')}
                              <ChevronDown
                                className={`h-3.5 w-3.5 transition-transform ${finishedVisible ? 'rotate-180' : ''}`}
                              />
                            </button>
                            {finishedVisible && (
                              <ConferenceGroup
                                conferences={finished}
                                currentId={currentConference?.id}
                                locale={locale}
                                today={today}
                                statusLabel={(timing) => t(STATUS_KEY[timing])}
                                kindLabel={(eventType) => t(EVENT_KIND_KEY[eventKind(eventType)])}
                                onSelect={selectConference}
                              />
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                  <div className="mt-1 border-t border-slate-200 px-3 py-2">
                    <Link
                      href="/admin/conferences"
                      onClick={() => setDropdownOpen(false)}
                      className="block text-sm font-semibold text-indigo-700 transition-colors hover:text-indigo-800"
                    >
                      {t('manageConferences')}
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          {currentConference?.published && (
            <Link
              href={`/conferences/${currentConference.slug}`}
              target="_blank"
              className="flex items-center gap-2 rounded-[10px] border border-indigo-200 px-4 py-2 text-sm font-medium text-indigo-700 transition-colors hover:bg-indigo-50"
            >
              <ExternalLink className="h-4 w-4" />
              {t('viewConferenceSite')}
            </Link>
          )}
          <Link
            href="/admin/account"
            className="flex items-center gap-2 rounded-[10px] bg-indigo-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-800"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            {t('account')}
          </Link>
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex items-center gap-2 rounded-[10px] bg-slate-800 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <LogOut className="h-4 w-4" />
            {loggingOut ? t('loggingOut') : t('logout')}
          </button>
        </div>
      </div>
    </header>
    </>
  )
}

const STATUS_KEY = {
  upcoming: 'statusUpcoming',
  inProgress: 'statusInProgress',
  finished: 'statusFinished',
} as const

const EVENT_KIND_KEY = {
  conference: 'eventKindConference',
  workshop: 'eventKindWorkshop',
  seminar: 'eventKindSeminar',
  webinar: 'eventKindWebinar',
  training: 'eventKindTraining',
  other: 'eventKindOther',
} as const

function eventKind(value?: string | null): keyof typeof EVENT_KIND_KEY {
  if (value && value in EVENT_KIND_KEY) return value as keyof typeof EVENT_KIND_KEY
  return 'conference'
}

function formatWhen(
  conference: { start_date?: string | null; end_date?: string | null },
  locale: string
): string {
  const start = calendarDay(conference.start_date)
  const end = calendarDay(conference.end_date)
  const fmt = (day: string) => {
    const [year, month, date] = day.split('-').map(Number)
    return new Date(Date.UTC(year, month - 1, date)).toLocaleDateString(
      locale === 'hr' ? 'hr-HR' : 'en-GB',
      { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }
    )
  }
  if (start && end && start !== end) return `${fmt(start)} – ${fmt(end)}`
  if (start || end) return fmt((start || end) as string)
  return ''
}

function ConferenceGroup({
  label,
  conferences,
  currentId,
  locale,
  today,
  statusLabel,
  kindLabel,
  onSelect,
}: {
  label?: string
  conferences: Array<{
    id: string
    name: string
    location?: string | null
    start_date?: string | null
    end_date?: string | null
    event_type?: string | null
  }>
  currentId?: string
  locale: string
  today: string
  statusLabel: (timing: Exclude<ConferenceTiming, 'undated'>) => string
  kindLabel: (eventType?: string | null) => string
  onSelect: (id: string) => void
}) {
  return (
    <div>
      {label && (
        <p className="px-4 pb-1 pt-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
          {label}
        </p>
      )}
      {conferences.map((conference) => {
        const timing = conferenceTiming(conference, today)
        const when = formatWhen(conference, locale)
        const meta = [kindLabel(conference.event_type), when, conference.location]
          .filter(Boolean)
          .join(' · ')
        const active = conference.id === currentId
        return (
          <button
            key={conference.id}
            type="button"
            role="option"
            aria-selected={active}
            onClick={() => onSelect(conference.id)}
            className={`flex w-full border-l-2 px-4 py-2.5 text-left transition-colors ${
              active
                ? 'border-indigo-700 bg-indigo-50'
                : 'border-transparent hover:bg-slate-50'
            }`}
          >
            <span className="min-w-0">
              <span className="block truncate font-semibold text-slate-900">{conference.name}</span>
              {meta && <span className="mt-0.5 block truncate text-xs text-slate-500">{meta}</span>}
              {timing !== 'undated' && (
                <span className="mt-1 inline-block text-[11px] font-medium text-indigo-800">
                  {statusLabel(timing)}
                </span>
              )}
            </span>
          </button>
        )
      })}
    </div>
  )
}
