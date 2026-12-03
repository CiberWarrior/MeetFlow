'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import Footer from '@/components/Footer'
import '../home-typography.css'
import '../home-hero.css'
import {
  Users,
  FileText,
  BarChart3,
  Monitor,
  CheckCircle,
  ArrowRight,
} from 'lucide-react'

const ICON_TILE_BASE =
  'flex items-center justify-center bg-gradient-to-br from-sky-400 to-indigo-400 text-[#080d1c]'

const PRIMARY_BUTTON_CLASS =
  'inline-flex min-h-12 items-center gap-2 rounded-[10px] bg-indigo-700 px-6 font-semibold text-white transition-colors hover:bg-indigo-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-700'

function sectionKeys(
  t: (key: string) => string,
  base: string,
  sectionIds: string[]
): { title: string; description: string; features: string[] }[] {
  return sectionIds.map((sid) => ({
    title: t(`${base}.${sid}.title`),
    description: t(`${base}.${sid}.description`),
    features: [0, 1, 2, 3, 4, 5].map((i) => t(`${base}.${sid}.f${i}`)),
  }))
}

export default function FeaturesPage() {
  const t = useTranslations('featuresPage')
  const tFeatures = useTranslations('home.features')

  const features = [
    {
      id: 'smart-registration',
      title: tFeatures('smartRegistration'),
      subtitle: t('smartRegistration.subtitle'),
      description: t('smartRegistration.description'),
      icon: Users,
      sections: sectionKeys(t, 'smartRegistration', [
        'customForms',
        'ticketing',
        'payment',
        'invoice',
      ]),
    },
    {
      id: 'abstract-hub',
      title: tFeatures('abstractHub'),
      subtitle: t('abstractHub.subtitle'),
      description: t('abstractHub.description'),
      icon: FileText,
      sections: sectionKeys(t, 'abstractHub', [
        'submission',
        'review',
        'organization',
        'program',
      ]),
    },
    {
      id: 'organizer-dashboard',
      title: tFeatures('organizerDashboard'),
      subtitle: t('organizerDashboard.subtitle'),
      description: t('organizerDashboard.description'),
      icon: BarChart3,
      sections: sectionKeys(t, 'organizerDashboard', [
        'analytics',
        'registration',
        'paymentTracking',
        'communication',
      ]),
    },
    {
      id: 'conference-websites',
      title: tFeatures('conferenceWebsites'),
      subtitle: t('conferenceWebsites.subtitle'),
      description: t('conferenceWebsites.description'),
      icon: Monitor,
      sections: sectionKeys(t, 'conferenceWebsites', [
        'customDesign',
        'integrated',
        'contentMgmt',
        'performance',
      ]),
    },
  ]

  return (
    <main className="home-page min-h-screen overflow-x-hidden bg-white">
      {/* Hero Section */}
      <section
        aria-labelledby="features-hero-heading"
        className="relative overflow-hidden bg-[#080d1c] text-white"
      >
        <div
          aria-hidden="true"
          className="home-hero-glow absolute inset-0"
          style={{ background: 'radial-gradient(60% 90% at 78% 40%, rgba(99, 102, 241, 0.22), transparent 70%)' }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
          <div className="max-w-3xl">
            <h1
              id="features-hero-heading"
              className="home-hero-reveal text-balance text-[2.5rem] leading-[1.04] tracking-[-0.03em] sm:text-6xl lg:text-7xl"
            >
              <span className="block">{t('hero.title')}</span>
              <span className="block text-sky-300">{t('hero.subtitle')}</span>
            </h1>
            <p
              className="home-hero-reveal mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg"
              style={{ '--reveal-delay': '120ms' } as React.CSSProperties}
            >
              {t('hero.description')}
            </p>
            <ul
              className="home-hero-reveal mt-8 flex flex-wrap gap-3"
              style={{ '--reveal-delay': '240ms' } as React.CSSProperties}
            >
              {features.map(({ id, title, icon: Icon }) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-[10px] border border-white/15 bg-white/5 px-4 text-[15px] font-medium text-slate-100 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
                  >
                    <Icon className="h-4 w-4 text-sky-300" aria-hidden="true" />
                    {title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Features Sections */}
      {features.map((feature, index) => {
        const Icon = feature.icon
        return (
          <section
            key={feature.id}
            id={feature.id}
            aria-labelledby={`${feature.id}-heading`}
            className={`scroll-mt-20 py-14 md:py-20 ${index % 2 === 0 ? 'bg-white' : 'bg-slate-50'}`}
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              {/* Feature Header */}
              <div className="max-w-3xl">
                <span className={`${ICON_TILE_BASE} h-12 w-12 rounded-xl`}>
                  <Icon className="h-6 w-6" strokeWidth={2} aria-hidden="true" />
                </span>
                <h2
                  id={`${feature.id}-heading`}
                  className="mt-4 text-balance text-3xl tracking-tight text-slate-900 md:text-4xl"
                >
                  {feature.title}
                </h2>
                <p className="mt-3 text-lg font-medium text-slate-800">{feature.subtitle}</p>
                <p className="mt-2 text-base leading-relaxed text-slate-600 sm:text-lg">
                  {feature.description}
                </p>
              </div>

              {/* Feature Sections */}
              <div className="mt-10 md:mt-14">
                {feature.sections.map((section, sectionIndex) => (
                  <div
                    key={sectionIndex}
                    className="grid gap-5 border-t border-slate-300 py-8 md:grid-cols-2 md:gap-12 md:py-10"
                  >
                    <div>
                      <h3 className="text-2xl tracking-tight text-slate-900">{section.title}</h3>
                      <p className="mt-3 max-w-prose text-base leading-relaxed text-slate-600 sm:text-lg">
                        {section.description}
                      </p>
                    </div>
                    <ul className="space-y-3 md:pt-1">
                      {section.features.map((item, itemIndex) => (
                        <li key={itemIndex} className="flex items-start gap-3">
                          <CheckCircle
                            className="mt-0.5 h-5 w-5 flex-shrink-0 text-indigo-700"
                            aria-hidden="true"
                          />
                          <span className="text-slate-700">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {/* CTA Button for each feature */}
              <div className="mt-10 md:mt-14">
                <Link href="/#contact" className={PRIMARY_BUTTON_CLASS}>
                  {t('cta.welcome')}
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>
        )
      })}

      {/* CTA Section */}
      <section
        aria-labelledby="features-cta-heading"
        className="relative overflow-hidden bg-[#080d1c] py-14 text-white md:py-20"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{ background: 'radial-gradient(60% 120% at 85% 50%, rgba(99, 102, 241, 0.22), transparent 70%)' }}
        />
        <div className="relative mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div className="max-w-2xl">
            <h2
              id="features-cta-heading"
              className="text-balance text-3xl tracking-tight md:text-4xl"
            >
              {t('cta.readyTitle')}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-300 sm:text-lg">
              {t('cta.readyDesc')}
            </p>
          </div>
          <Link
            href="/#contact"
            className="inline-flex min-h-12 shrink-0 items-center gap-2 self-start rounded-[10px] bg-indigo-100 px-6 font-semibold text-indigo-950 transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white md:self-auto"
          >
            {t('cta.contactUs')}
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  )
}
