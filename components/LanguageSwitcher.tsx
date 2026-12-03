'use client'

import { useRouter } from 'next/navigation'
import { useLocale } from 'next-intl'
import type { Locale } from '@/i18n/request'

const LOCALE_COOKIE = 'NEXT_LOCALE'
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365 // 1 year

function setLocaleCookie(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax`
}

type LanguageSwitcherProps = {
  tone?: 'light' | 'dark'
}

export default function LanguageSwitcher({ tone = 'light' }: LanguageSwitcherProps) {
  const router = useRouter()
  const locale = useLocale() as Locale
  const isDark = tone === 'dark'

  const handleSwitch = (newLocale: Locale) => {
    if (newLocale === locale) return
    setLocaleCookie(newLocale)
    router.refresh()
  }

  const buttonClass = (active: boolean) => {
    if (isDark) {
      return `min-h-11 min-w-11 rounded-md px-2.5 py-1 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-300 ${
        active ? 'bg-indigo-100 text-indigo-950' : 'text-slate-300 hover:text-white'
      }`
    }
    return `rounded-md px-2.5 py-1 text-sm font-medium transition-colors ${
      active
        ? 'bg-white text-blue-600 shadow-sm [.dark-sidebar_&]:bg-gray-700 [.dark-sidebar_&]:text-yellow-400'
        : 'text-gray-600 hover:text-gray-900 [.dark-sidebar_&]:text-gray-300 [.dark-sidebar_&]:hover:text-white'
    }`
  }

  return (
    <div
      className={
        isDark
          ? 'flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 p-0.5'
          : 'flex items-center gap-1 rounded-lg border border-gray-200 bg-gray-50/80 p-0.5 [.dark-sidebar_&]:border-gray-600 [.dark-sidebar_&]:bg-gray-800/80'
      }
    >
      <button
        type="button"
        onClick={() => handleSwitch('en')}
        className={buttonClass(locale === 'en')}
        aria-label="English"
        aria-pressed={locale === 'en'}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => handleSwitch('hr')}
        className={buttonClass(locale === 'hr')}
        aria-label="Hrvatski"
        aria-pressed={locale === 'hr'}
      >
        HR
      </button>
    </div>
  )
}
