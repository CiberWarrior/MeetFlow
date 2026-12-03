'use client'

import Link from 'next/link'
import { LogIn } from 'lucide-react'
import { useTranslations } from 'next-intl'
import LanguageSwitcher from './LanguageSwitcher'

export default function Navigation() {
  const t = useTranslations('nav')

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#080d1c]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between md:h-20">
          {/* Logo - Left */}
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-sm text-2xl font-bold tracking-tight text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-300"
          >
            <span className="text-sky-300">Meet</span>Flow
          </Link>

          {/* Navigation Links - Right */}
          <div className="flex items-center gap-3 sm:gap-4">
            <LanguageSwitcher tone="dark" />

            {/* Admin Login (super admin + conference admins; participants do not login – they receive data by email) */}
            <Link
              href="/auth/admin-login"
              className="inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-indigo-100 px-4 font-semibold text-indigo-950 transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:px-5"
            >
              <LogIn className="h-5 w-5" aria-hidden="true" />
              <span>{t('login')}</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  )
}
