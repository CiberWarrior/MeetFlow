'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import Footer from '@/components/Footer'
import { showSuccess, showError } from '@/utils/toast'
import { getMobilePhoneIssue, normalizeMobilePhone } from '@/lib/mobile-phone'
import './home-typography.css'
import './home-hero.css'
import './quote-form.css'
import {
  ArrowRight,
  ChevronDown,
  Upload,
  Users,
  FileText,
  BarChart3,
  CheckCircle,
  Info,
  Clock,
  Globe,
  GitMerge,
  MapPin,
  Mail,
  Phone,
  Send,
  Monitor,
  Code,
} from 'lucide-react'

function ContactForm() {
  const t = useTranslations('home.contact')
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    organization: '',
    phone: '',
    conferenceType: '',
    expectedAttendees: '',
    serviceType: '',
    message: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [phoneError, setPhoneError] = useState<string | null>(null)

  const phoneMessage = (value: string) => {
    const issue = getMobilePhoneIssue(value)
    if (issue === 'missing_country') return t('phoneMissingCountry')
    if (issue) return t('phoneInvalid')
    return null
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
    if (e.target.name === 'phone') setPhoneError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setSubmitStatus('idle')

    const mobileError = phoneMessage(formData.phone)
    if (mobileError) {
      setPhoneError(mobileError)
      setIsSubmitting(false)
      return
    }

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          phone: normalizeMobilePhone(formData.phone),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        if (data.code === 'missing_country' || data.code === 'invalid_mobile') {
          throw new Error(data.code)
        }
        if (data.code === 'rate_limited') {
          throw new Error(t('rateLimited'))
        }
        throw new Error(data.error || t('error'))
      }

      setSubmitStatus('success')
      showSuccess(t('success'))
      setFormData({ 
        name: '', 
        email: '', 
        organization: '', 
        phone: '',
        conferenceType: '',
        expectedAttendees: '',
        serviceType: '',
        message: '' 
      })
    } catch (error) {
      console.error('Contact form error:', error)
      const phoneErrorText =
        error instanceof Error && error.message === 'missing_country'
          ? t('phoneMissingCountry')
          : error instanceof Error && error.message === 'invalid_mobile'
            ? t('phoneInvalid')
            : null
      const errorMessage = phoneErrorText ?? (error instanceof Error ? error.message : t('errorOccurred'))
      if (phoneErrorText) setPhoneError(phoneErrorText)
      setSubmitStatus('error')
      showError(errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  const fieldClassName =
    'quote-field w-full px-4 py-3 border border-slate-300 rounded-lg bg-white transition-colors'

  return (
    <div className="rounded-xl bg-white p-6 text-slate-900 sm:p-8">
      <div className="mb-6">
        <h3 className="mb-2 text-2xl text-slate-900">{t('requestQuote')}</h3>
        <p className="text-slate-600">{t('fillForm')}</p>
      </div>
      <form onSubmit={handleSubmit} className="quote-form space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              {t('fullName')}
            </label>
            <input
              type="text"
              id="name"
              name="name"
              required
              value={formData.name}
              onChange={handleChange}
              className={fieldClassName}
              placeholder={t('placeholderName')}
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              {t('email')}
            </label>
            <input
              type="email"
              id="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              className={fieldClassName}
              placeholder={t('placeholderEmail')}
            />
          </div>
        </div>

        <div>
            <label
              htmlFor="organization"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              {t('organization')}
            </label>
            <input
              type="text"
              id="organization"
              name="organization"
              required
              value={formData.organization}
              onChange={handleChange}
              className={fieldClassName}
              placeholder={t('placeholderOrg')}
            />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label
              htmlFor="phone"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              {t('phone')}
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              inputMode="tel"
              autoComplete="tel"
              value={formData.phone}
              onChange={handleChange}
              onBlur={() => setPhoneError(phoneMessage(formData.phone))}
              aria-invalid={phoneError ? true : undefined}
              aria-describedby={phoneError ? 'phone-error' : 'phone-hint'}
              className={fieldClassName}
              placeholder={t('placeholderPhone')}
            />
            {phoneError ? (
              <p id="phone-error" className="mt-2 text-sm text-red-700">
                {phoneError}
              </p>
            ) : (
              <p id="phone-hint" className="mt-2 text-sm text-gray-500">
                {t('phoneHint')}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="conferenceType"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              {t('conferenceType')}
            </label>
            <select
              id="conferenceType"
              name="conferenceType"
              value={formData.conferenceType}
              onChange={handleChange}
              className={fieldClassName}
            >
              <option value="">{t('selectType')}</option>
              <option value="virtual">{t('typeVirtual')}</option>
              <option value="hybrid">{t('typeHybrid')}</option>
              <option value="onsite">{t('typeOnsite')}</option>
            </select>
          </div>
        </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
            <label
              htmlFor="expectedAttendees"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              {t('expectedAttendees')}
            </label>
            <select
              id="expectedAttendees"
              name="expectedAttendees"
              value={formData.expectedAttendees}
              onChange={handleChange}
              className={fieldClassName}
            >
              <option value="">{t('selectRange')}</option>
                <option value="1-50">1-50</option>
                <option value="51-100">51-100</option>
                <option value="101-250">101-250</option>
                <option value="251-500">251-500</option>
                <option value="501-1000">501-1,000</option>
                <option value="1000+">1,000+</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="serviceType"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                {t('serviceNeeded')}
              </label>
              <select
                id="serviceType"
                name="serviceType"
                value={formData.serviceType}
                onChange={handleChange}
                className={fieldClassName}
              >
                <option value="">{t('selectService')}</option>
                <option value="platform">{t('serviceOptionPlatform')}</option>
                <option value="website">{t('serviceOptionWebsite')}</option>
                <option value="both">{t('serviceOptionBoth')}</option>
                <option value="other">{t('serviceOptionOther')}</option>
              </select>
            </div>
          </div>

        <div>
          <label
            htmlFor="message"
            className="block text-sm font-semibold text-gray-700 mb-2"
          >
            {t('message')}
          </label>
          <textarea
            id="message"
            name="message"
            required
            rows={6}
            value={formData.message}
            onChange={handleChange}
            className={`${fieldClassName} resize-none`}
            placeholder={t('placeholderMessage')}
          />
        </div>

        {submitStatus === 'success' && (
          <div className="p-4 bg-green-50 border-2 border-green-200 rounded-lg flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-green-800 font-medium">
                {t('successTitle')}
              </p>
              <p className="text-sm text-green-700 mt-1">
                {t('successSub')}
              </p>
            </div>
          </div>
        )}

        {submitStatus === 'error' && (
          <div className="p-4 bg-red-50 border-2 border-red-200 rounded-lg flex items-center gap-3">
            <Info className="w-5 h-5 text-red-600 flex-shrink-0" />
            <p className="text-red-800 font-medium">
              {t('errorOccurred')}
            </p>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex min-h-12 w-full items-center justify-center gap-3 rounded-lg bg-indigo-700 px-6 py-3 text-lg font-semibold text-white hover:bg-indigo-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              <span>{t('sending')}</span>
            </>
          ) : (
            <>
              <Send className="w-5 h-5" />
              <span>{t('send')}</span>
            </>
          )}
        </button>
      </form>
    </div>
  )
}

interface PublicPlan {
  id: string
  name: string
  slug: string
  description: string | null
  price_monthly: number
  price_yearly: number
  currency: string
  max_conferences: number
  max_registrations_per_conference: number | null
  max_storage_gb: number | null
  features: string[]
}

function PricingSection() {
  const t = useTranslations('home.pricing')
  const [plans, setPlans] = useState<PublicPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [cycle, setCycle] = useState<'monthly' | 'yearly'>('monthly')

  useEffect(() => {
    let cancelled = false
    fetch('/api/plans')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data && Array.isArray(data.plans)) {
          setPlans(data.plans)
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const formatPrice = (amount: number, currency: string) =>
    new Intl.NumberFormat('hr-HR', {
      style: 'currency',
      currency: currency || 'EUR',
      maximumFractionDigits: 0,
    }).format(amount)

  return (
    <section id="pricing" aria-labelledby="home-pricing-heading" className="scroll-mt-16 bg-white py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 id="home-pricing-heading" className="max-w-2xl text-balance text-3xl tracking-tight text-slate-900 md:text-4xl">
          {t('title')}
        </h2>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">{t('subtitle')}</p>

        <div role="group" aria-label={`${t('monthly')} / ${t('yearly')}`} className="mt-6 inline-flex rounded-lg bg-slate-100 p-1">
          {(['monthly', 'yearly'] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={cycle === option}
              onClick={() => setCycle(option)}
              className={`min-h-11 rounded-md px-5 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 ${
                cycle === option
                  ? 'bg-white text-slate-900 ring-1 ring-slate-300'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              {t(option)}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="mt-10 text-slate-600">{t('loading')}</p>
        ) : plans.length === 0 ? (
          <p className="mt-10 text-slate-600">{t('noPlans')}</p>
        ) : (
          <div className="mt-10 grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
            {plans.map((plan, index) => {
              const highlighted = index === 1
              const price =
                cycle === 'monthly' ? plan.price_monthly : plan.price_yearly
              const unlimitedConf = plan.max_conferences >= 999
              const unlimitedReg =
                plan.max_registrations_per_conference == null ||
                plan.max_registrations_per_conference >= 999999
              return (
                <div
                  key={plan.id}
                  className={`relative flex flex-col rounded-xl border bg-white p-6 sm:p-8 ${
                    highlighted ? 'border-indigo-700 ring-1 ring-indigo-700' : 'border-slate-200'
                  }`}
                >
                  {highlighted && (
                    <span className="absolute -top-3 left-6 rounded-full bg-indigo-700 px-3 py-1 text-xs font-semibold text-white">
                      {t('mostPopular')}
                    </span>
                  )}
                  <h3 className="text-xl text-slate-900">{plan.name}</h3>
                  {plan.description && (
                    <p className="mt-2 text-sm text-slate-600">{plan.description}</p>
                  )}
                  <div className="mt-6">
                    <span className="text-4xl font-bold tabular-nums tracking-tight text-slate-900">
                      {formatPrice(price, plan.currency)}
                    </span>
                    <span className="text-sm text-slate-600">
                      {cycle === 'monthly' ? t('perMonth') : t('perYear')}
                    </span>
                  </div>
                  {cycle === 'yearly' && (
                    <p className="mt-1 text-xs text-slate-600">{t('billedYearly')}</p>
                  )}

                  <ul className="mt-6 flex-1 space-y-3">
                    <li className="flex items-start gap-2 text-sm text-slate-700">
                      <CheckCircle className="h-5 w-5 flex-shrink-0 text-indigo-700" aria-hidden="true" />
                      <span>
                        {unlimitedConf
                          ? t('conferencesUnlimited')
                          : `${plan.max_conferences} ${t('conferences')}`}
                      </span>
                    </li>
                    <li className="flex items-start gap-2 text-sm text-slate-700">
                      <CheckCircle className="h-5 w-5 flex-shrink-0 text-indigo-700" aria-hidden="true" />
                      <span>
                        {unlimitedReg
                          ? t('registrationsUnlimited')
                          : `${plan.max_registrations_per_conference} ${t('registrationsPerConference')}`}
                      </span>
                    </li>
                    {plan.max_storage_gb != null && (
                      <li className="flex items-start gap-2 text-sm text-slate-700">
                        <CheckCircle className="h-5 w-5 flex-shrink-0 text-indigo-700" aria-hidden="true" />
                        <span>{t('storage', { gb: plan.max_storage_gb })}</span>
                      </li>
                    )}
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                        <CheckCircle className="h-5 w-5 flex-shrink-0 text-indigo-700" aria-hidden="true" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    href={`/subscribe?plan=${plan.slug}&cycle=${cycle}`}
                    className={`mt-8 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-6 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 ${
                      highlighted
                        ? 'bg-indigo-700 text-white hover:bg-indigo-800'
                        : 'bg-slate-900 text-white hover:bg-slate-800'
                    }`}
                  >
                    {t('choosePlan')}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

const ICON_TILE_CLASS =
  'flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-indigo-400 text-[#080d1c] motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-110'

const HERO_WAVE_LINE_COUNT = 46
const HERO_WAVE_POINT_COUNT = 61

function getHeroWavePoints(lineIndex: number, phase: number) {
  const s = lineIndex / (HERO_WAVE_LINE_COUNT - 1)
  const spread = 2.8 + 0.4 * Math.sin(phase * 0.45)
  let points = ''
  for (let j = 0; j < HERO_WAVE_POINT_COUNT; j++) {
    const x = 20 + j * 9
    const y =
      215 +
      95 * Math.sin(x * 0.0165 + s * spread + phase) +
      (s - 0.5) * 170 * Math.cos(x * 0.0085 + 0.6 + phase * 0.6)
    points += `${j ? ' ' : ''}${x.toFixed(1)},${y.toFixed(1)}`
  }
  return points
}

const HERO_WAVE_LINES = Array.from({ length: HERO_WAVE_LINE_COUNT }, (_, i) => ({
  points: getHeroWavePoints(i, 0),
  opacity: Number((0.22 + 0.5 * Math.sin((i / (HERO_WAVE_LINE_COUNT - 1)) * Math.PI)).toFixed(2)),
}))

function HeroWave() {
  const svgRef = useRef<SVGSVGElement>(null)
  const lineRefs = useRef<(SVGPolylineElement | null)[]>([])
  const gradientRef = useRef<SVGLinearGradientElement>(null)

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let inView = true
    let phase = 0
    let lastTick = 0
    let elapsed = 0

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw)
      const dt = Math.min(now - lastTick, 64)
      lastTick = now
      elapsed += dt
      const ramp = Math.min(elapsed / 2500, 1)
      phase += dt * 0.00026 * ramp * ramp * (3 - 2 * ramp)
      lineRefs.current.forEach((line, i) => line?.setAttribute('points', getHeroWavePoints(i, phase)))
      gradientRef.current?.setAttribute('gradientTransform', `translate(${(0.14 * Math.sin(phase * 0.7)).toFixed(4)} 0)`)
    }

    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
    }

    const sync = () => {
      if (reducedMotion.matches || !inView || document.hidden) {
        stop()
        return
      }
      if (!frame) {
        lastTick = performance.now()
        frame = requestAnimationFrame(draw)
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      sync()
    })
    observer.observe(svg)
    reducedMotion.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    sync()

    return () => {
      stop()
      observer.disconnect()
      reducedMotion.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 580 430"
      aria-hidden="true"
      focusable="false"
      className="home-hero-wave order-2 h-auto max-h-60 w-full overflow-visible md:max-h-[440px]"
    >
      <defs>
        <linearGradient id="hero-wave-edge-fade" gradientUnits="userSpaceOnUse" x1="20" x2="560" y1="0" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.07" stopColor="#fff" stopOpacity="0.14" />
          <stop offset="0.16" stopColor="#fff" stopOpacity="0.5" />
          <stop offset="0.27" stopColor="#fff" stopOpacity="0.92" />
          <stop offset="0.34" stopColor="#fff" stopOpacity="1" />
          <stop offset="0.66" stopColor="#fff" stopOpacity="1" />
          <stop offset="0.73" stopColor="#fff" stopOpacity="0.92" />
          <stop offset="0.84" stopColor="#fff" stopOpacity="0.5" />
          <stop offset="0.93" stopColor="#fff" stopOpacity="0.14" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id="hero-wave-edge-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="580" height="430">
          <rect x="0" y="0" width="580" height="430" fill="url(#hero-wave-edge-fade)" />
        </mask>
        <linearGradient ref={gradientRef} id="hero-wave-flow" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#38bdf8" />
          <stop offset="0.55" stopColor="#818cf8" />
          <stop offset="1" stopColor="#c084fc" />
        </linearGradient>
      </defs>
      <g
        mask="url(#hero-wave-edge-mask)"
        fill="none"
        stroke="url(#hero-wave-flow)"
        strokeWidth="1.1"
        strokeLinejoin="round"
      >
        {HERO_WAVE_LINES.map((line, i) => (
          <polyline
            key={i}
            ref={(el) => {
              lineRefs.current[i] = el
            }}
            points={line.points}
            opacity={line.opacity}
          />
        ))}
      </g>
    </svg>
  )
}

export default function Home() {
  const tHero = useTranslations('home.hero')
  const tFeatures = useTranslations('home.features')
  const tFormats = useTranslations('home.formats')
  const tContact = useTranslations('home.contact')
  const tFaq = useTranslations('home.faq')
  const tCta = useTranslations('home.cta')
  const features = [
    { title: tFeatures('smartRegistration'), description: tFeatures('smartRegistrationDesc'), href: '/features#smart-registration', icon: Users },
    { title: tFeatures('abstractHub'), description: tFeatures('abstractHubDesc'), href: '/features#abstract-hub', icon: FileText },
    { title: tFeatures('organizerDashboard'), description: tFeatures('organizerDashboardDesc'), href: '/features#organizer-dashboard', icon: BarChart3 },
    { title: tFeatures('conferenceWebsites'), description: tFeatures('conferenceWebsitesDesc'), href: '/features#conference-websites', icon: Monitor },
  ]

  return (
    <main className="home-page min-h-screen bg-white overflow-x-hidden">
      {/* Hero Section */}
      <section aria-labelledby="home-hero-heading" className="relative flex min-h-[min(640px,100svh)] items-center overflow-hidden bg-[#080d1c] text-white">
        <div aria-hidden="true" className="home-hero-glow absolute inset-0" style={{ background: 'radial-gradient(60% 80% at 78% 50%, rgba(99, 102, 241, 0.22), transparent 70%)' }} />
        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-10 md:py-14 lg:px-8">
          <div>
            <h1 id="home-hero-heading" className="home-hero-reveal text-balance text-[2.5rem] leading-[1.04] tracking-[-0.03em] sm:text-6xl lg:text-7xl">
              {tHero('titleLine1')} {tHero('titleLine2')}
            </h1>
            <p
              className="home-hero-reveal mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg"
              style={{ '--reveal-delay': '120ms' } as React.CSSProperties}
            >
              {tHero('subtitle')}
            </p>
            <a
              href="#contact"
              style={{ '--reveal-delay': '240ms' } as React.CSSProperties}
              className="home-hero-reveal mt-7 inline-flex min-h-12 items-center rounded-[10px] bg-indigo-100 px-6 font-semibold text-indigo-950 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              {tHero('cta')}
            </a>
            <ul
              className="home-hero-reveal mt-10 flex flex-wrap gap-x-7 gap-y-2.5 text-[15px] text-slate-200"
              style={{ '--reveal-delay': '360ms' } as React.CSSProperties}
            >
              {[
                tHero('easyRegistration'),
                tHero('securePayments'),
                tHero('abstractHub'),
                tHero('realTimeAnalytics'),
                tHero('customWebsites'),
              ].map((label) => (
                <li key={label} className="flex items-center gap-2.5">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                  {label}
                </li>
              ))}
            </ul>
          </div>
          <HeroWave />
        </div>
      </section>

      {/* Features Section */}
      <section aria-labelledby="home-features-heading" className="bg-slate-50 py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 id="home-features-heading" className="max-w-2xl text-balance text-3xl tracking-tight text-slate-900 md:text-4xl">
            {tFeatures('everythingYouNeed')} {tFeatures('allInOnePlace')}
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            {tFeatures('streamlineDesc')}
          </p>
          <ul className="mt-8 grid gap-x-8 gap-y-7 sm:grid-cols-2 xl:grid-cols-4">
            {features.map(({ title, description, href, icon: Icon }) => (
              <li key={href} className="group flex flex-col items-start border-t border-slate-300 pt-5">
                <span className={ICON_TILE_CLASS}>
                  <Icon className="h-6 w-6" strokeWidth={2} aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-xl text-slate-900">{title}</h3>
                <p className="mb-3 mt-2 max-w-prose text-base leading-relaxed text-slate-600">{description}</p>
                <Link href={href} aria-label={`${tFeatures('learnMore')}: ${title}`} className="mt-auto inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-blue-800 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800">
                  {tFeatures('learnMore')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Pricing Section */}
      <PricingSection />

      {/* Contact Us Section */}
      <section id="contact" aria-labelledby="home-contact-heading" className="relative scroll-mt-16 overflow-hidden bg-[#080d1c] py-14 text-white md:py-20">
        <div aria-hidden="true" className="absolute inset-0" style={{ background: 'radial-gradient(50% 70% at 12% 20%, rgba(99, 102, 241, 0.2), transparent 70%)' }} />
        <div className="relative mx-auto grid max-w-7xl items-start gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16 lg:px-8">
          <div>
            <h2 id="home-contact-heading" className="text-balance text-3xl tracking-tight md:text-4xl">
              {tContact('contactUs')}
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-slate-300 sm:text-lg">
              {tContact('contactIntro')}
            </p>
            <div className="mt-8 max-w-md border-t border-slate-700 pt-6">
              <h3 className="text-xl">{tContact('talkAboutProject')}</h3>
              <p className="mt-2 text-base leading-relaxed text-slate-300">
                {tContact('talkAboutProjectIntro')}
              </p>
            </div>
          </div>

          <ContactForm />
        </div>
      </section>

      {/* Conference Types Section */}
      <section aria-labelledby="home-formats-heading" className="bg-white py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 id="home-formats-heading" className="max-w-2xl text-balance text-3xl tracking-tight text-slate-900 md:text-4xl">
            {tFormats('supportAnyPrefix')} {tFormats('supportAnyFormat')}
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            {tFormats('fromVirtualToInPerson')}
          </p>

          <ul className="mt-8 grid gap-x-8 gap-y-7 md:grid-cols-3">
            {[
              { title: tFormats('virtualConference'), description: tFormats('virtualDesc'), icon: Globe },
              { title: tFormats('hybridConference'), description: tFormats('hybridDesc'), icon: GitMerge },
              { title: tFormats('onsiteConference'), description: tFormats('onsiteDesc'), icon: MapPin },
            ].map(({ title, description, icon: Icon }) => (
              <li key={title} className="group border-t border-slate-300 pt-5">
                <span className={ICON_TILE_CLASS}>
                  <Icon className="h-6 w-6" strokeWidth={2} aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-xl text-slate-900">{title}</h3>
                <p className="mt-2 max-w-prose text-base leading-relaxed text-slate-600">{description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ Section */}
      <section aria-labelledby="home-faq-heading" className="bg-slate-50 py-14 md:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 id="home-faq-heading" className="text-balance text-3xl tracking-tight text-slate-900 md:text-4xl">
            {tFaq('gotQuestions')} {tFaq('weGotAnswers')}
          </h2>

          <div className="mt-8 border-t border-slate-300">
            {[
              { q: 'q1', a: 'a1' },
              { q: 'q2', a: 'a2' },
              { q: 'q3', a: 'a3' },
              { q: 'q4', a: 'a4' },
              { q: 'q5', a: 'a5' },
              { q: 'q6', a: 'a6' },
            ].map((faq) => (
              <details key={faq.q} className="group border-b border-slate-300">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-semibold text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 [&::-webkit-details-marker]:hidden">
                  <span>{tFaq(faq.q)}</span>
                  <ChevronDown className="h-5 w-5 flex-shrink-0 text-slate-600 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <p className="max-w-prose pb-5 text-base leading-relaxed text-slate-600">{tFaq(faq.a)}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section aria-labelledby="home-cta-heading" className="relative overflow-hidden bg-[#080d1c] py-14 text-white md:py-20">
        <div aria-hidden="true" className="absolute inset-0" style={{ background: 'radial-gradient(50% 90% at 85% 50%, rgba(99, 102, 241, 0.2), transparent 70%)' }} />
        <div className="relative mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div className="max-w-2xl">
            <h2 id="home-cta-heading" className="text-balance text-3xl tracking-tight md:text-5xl">
              {tCta('startManaging')} {tCta('conferenceToday')}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              {tCta('joinOrganizers')}
            </p>
          </div>
          <a
            href="#contact"
            className="inline-flex min-h-12 flex-shrink-0 items-center gap-2 self-start rounded-[10px] bg-indigo-100 px-6 font-semibold text-indigo-950 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white md:self-auto"
          >
            {tCta('welcome')}
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </a>
        </div>
      </section>

      <Footer />
    </main>
  )
}
