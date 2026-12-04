'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'

const LINK_CLASS =
  'inline-flex min-h-11 items-center rounded-sm text-slate-300 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300'

export default function Footer() {
  const t = useTranslations('footer')

  return (
    <footer className="border-t border-white/10 bg-[#080d1c] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4 md:gap-8">
          <div className="md:col-span-2">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center rounded-sm text-2xl font-bold tracking-tight text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-300"
            >
              <span className="text-sky-300">Meet</span>Flow
            </Link>
            <p className="mt-4 max-w-md text-slate-400">{t('description')}</p>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-white">
              {t('quickLinks')}
            </h3>
            <ul>
              <li>
                <Link href="/" className={LINK_CLASS}>
                  {t('home')}
                </Link>
              </li>
              <li>
                <a href="#contact" className={LINK_CLASS}>
                  {t('contactUs')}
                </a>
              </li>
              <li>
                <Link href="/admin" className={LINK_CLASS}>
                  {t('adminDashboard')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-white">
              {t('contact')}
            </h3>
            <ul className="text-sm">
              <li>
                <a href="mailto:screatives.info@gmail.com" className={`${LINK_CLASS} gap-2 break-all`}>
                  <svg
                    className="h-4 w-4 shrink-0 text-sky-300"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                  screatives.info@gmail.com
                </a>
              </li>
              <li className="flex min-h-11 items-center gap-2 text-slate-400">
                <svg
                  className="h-4 w-4 shrink-0 text-sky-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>
                {t('availableUponRequest')}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-center text-sm text-slate-400 md:mt-12">
          <p>
            &copy; {new Date().getFullYear()} MeetFlow. {t('copyright')}
          </p>
          <p className="mt-1">
            <Link href="/privacy" className={LINK_CLASS}>
              {t('privacy')}
            </Link>
          </p>
        </div>
      </div>
    </footer>
  )
}
