'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { LogOut, ExternalLink, ChevronDown, CheckCircle, Shield, Users, X } from 'lucide-react'
import { useConference } from '@/contexts/ConferenceContext'
import { useAuth } from '@/contexts/AuthContext'

export default function Header({ onMenuClick }: { onMenuClick?: () => void }) {
  const router = useRouter()
  const t = useTranslations('admin.header')
  const tSidebar = useTranslations('admin.sidebar')
  const [loggingOut, setLoggingOut] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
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
                className="flex items-center gap-2 rounded-[10px] border border-slate-200 bg-slate-50 px-4 py-2 transition-colors hover:bg-slate-100"
              >
                <span className="text-sm font-semibold text-slate-800">
                  {currentConference ? currentConference.name : t('selectConference')}
                </span>
                <ChevronDown className="h-4 w-4 text-slate-500" />
              </button>

              {dropdownOpen && (
                <div className="absolute left-0 top-full z-50 mt-2 w-80 rounded-xl border border-slate-200 bg-white py-2">
                  <div className="border-b border-slate-200 px-3 py-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      {t('yourConferences', { count: conferences.length })}
                    </p>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {conferences.map((conference) => (
                      <button
                        key={conference.id}
                        onClick={() => {
                          setCurrentConference(conference)
                          setDropdownOpen(false)
                          router.push('/admin/dashboard')
                        }}
                        className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-slate-50"
                      >
                        <div className="flex-1">
                          <p className="font-semibold text-slate-900">{conference.name}</p>
                          {conference.location && (
                            <p className="mt-1 text-xs text-slate-500">{conference.location}</p>
                          )}
                        </div>
                        {currentConference?.id === conference.id && (
                          <CheckCircle className="ml-2 h-5 w-5 flex-shrink-0 text-indigo-700" />
                        )}
                      </button>
                    ))}
                  </div>
                  <div className="mt-2 border-t border-slate-200 px-3 py-2">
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
