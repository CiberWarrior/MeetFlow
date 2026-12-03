'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useLocale, useTranslations } from 'next-intl'
import type { Conference } from '@/types/conference'
import type { RegistrationFeeOption } from '@/types/custom-registration-fee'
import FAQAccordion from './FAQAccordion'
import ConferencePilotProgram, { type PilotSession } from './ConferencePilotProgram'

async function loadJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal, cache: 'no-store' })
  if (!response.ok) throw new Error(String(response.status))
  return response.json()
}

export default function ConferencePilot({ conference }: { conference: Conference }) {
  const params = useSearchParams()
  if (params?.get('ui-pilot') !== '1') return null
  return <PilotContent key={conference.slug} conference={conference} />
}

function PilotContent({ conference }: { conference: Conference }) {
  const t = useTranslations('conferencePilot')
  const locale = useLocale()
  const [sessions, setSessions] = useState<PilotSession[] | null>()
  const [fees, setFees] = useState<RegistrationFeeOption[] | null>()
  const [feeId, setFeeId] = useState('')
  const [room, setRoom] = useState('')
  const registrationEnabled = conference.settings?.registration_enabled !== false
  const slug = encodeURIComponent(conference.slug)
  const registerUrl = `/conferences/${slug}/register`

  useEffect(() => {
    const controller = new AbortController()
    const root = `/api/conferences/${slug}`
    loadJson<{ sessions: PilotSession[] }>(`${root}/program`, controller.signal)
      .then((data) => setSessions(data.sessions))
      .catch(() => { if (!controller.signal.aborted) setSessions(null) })
    if (registrationEnabled) {
      loadJson<{ fees: RegistrationFeeOption[] }>(`${root}/registration-fees`, controller.signal)
        .then((data) => setFees(data.fees))
        .catch(() => { if (!controller.signal.aborted) setFees(null) })
    }
    return () => controller.abort()
  }, [slug, registrationEnabled])

  const venue = [conference.venue, conference.location].filter(Boolean).join(' · ')
  const rooms = [...new Set((sessions ?? []).flatMap((session) => session.room ? [session.room] : []))]
  const currentRoom = rooms.includes(room) ? room : rooms[0]
  const selectedFee = fees?.find((fee) => fee.id === feeId && fee.is_available)
  const faq = [
    ...(venue ? [{ question: t('venueQuestion'), answer: venue }] : []),
    { question: t('programQuestion'), answer: t('programAnswer') },
    ...(registrationEnabled ? [{ question: t('registrationQuestion'), answer: t('registrationAnswer') }] : []),
  ]

  function formatFee(fee: RegistrationFeeOption) {
    return new Intl.NumberFormat(locale, { style: 'currency', currency: fee.currency }).format(fee.price_gross)
  }

  return (
    <section className="border-y bg-slate-50 px-4 py-10 text-gray-900 sm:px-6" aria-labelledby="conference-pilot-title">
      <div className="mx-auto max-w-5xl space-y-9">
        <div>
          <p className="mb-1 font-semibold text-slate-600">{t('preview')}</p>
          <h2 id="conference-pilot-title" className="text-3xl font-bold tracking-tight">{t('visit')}</h2>
        </div>
        {sessions === undefined && <p role="status">{t('loadingProgram')}</p>}
        {sessions === null && <p>{t('unavailableProgram')}</p>}
        {sessions && (sessions.length > 0
          ? <ConferencePilotProgram sessions={sessions} timezone={conference.settings?.timezone || 'Europe/Zagreb'} />
          : <p>{t('emptyProgram')}</p>)}

        <section aria-labelledby="pilot-faq-title" className="space-y-3">
          <h3 id="pilot-faq-title" className="text-xl font-bold">{t('faq')}</h3>
          <FAQAccordion items={faq} />
        </section>

        {(venue || rooms.length > 0) && (
          <section className="space-y-4 rounded-xl border bg-white p-4 sm:p-5" aria-labelledby="pilot-location-title">
            <h3 id="pilot-location-title" className="text-xl font-bold">{t('location')}</h3>
            {venue && (
              <div className="space-y-2">
                <p>{venue}</p>
                <a href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(venue)}`}
                  className="inline-flex min-h-10 items-center rounded-lg border border-gray-400 px-3 font-semibold hover:bg-slate-100">
                  {t('map')}
                </a>
              </div>
            )}
            {rooms.length > 0 && (
              <>
                <label className="block max-w-xs space-y-1 text-sm font-semibold">
                  <span>{t('room')}</span>
                  <select value={currentRoom} onChange={(event) => setRoom(event.target.value)}
                    className="block min-h-11 w-full rounded-lg border border-gray-400 bg-white p-2">
                    {rooms.map((name) => <option key={name}>{name}</option>)}
                  </select>
                </label>
                <ul aria-label={t('inRoom', { room: currentRoom })} className="list-disc space-y-1 pl-5 text-sm">
                  {sessions?.filter((session) => session.room === currentRoom).map((session) => (
                    <li key={session.id}>{session.title}</li>
                  ))}
                </ul>
              </>
            )}
          </section>
        )}

        {registrationEnabled && (
          <section className="space-y-3" aria-labelledby="pilot-fees-title">
            <h3 id="pilot-fees-title" className="text-xl font-bold">{t('fees')}</h3>
            {fees === undefined && <p role="status">{t('loadingFees')}</p>}
            {fees === null && <p>{t('unavailableFees')}</p>}
            {fees?.length === 0 && <p>{t('emptyFees')}</p>}
            {!!fees?.length && (
              <fieldset className="space-y-2">
                <legend className="font-medium">{t('compareFees')}</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {fees.map((fee) => (
                    <label key={fee.id} className="flex items-start gap-3 rounded-xl border border-gray-300 bg-white p-4 has-[:checked]:border-slate-800 has-[:checked]:ring-1 has-[:checked]:ring-slate-800">
                      <input type="radio" name="pilot-fee" value={fee.id} checked={fee.id === feeId}
                        disabled={!fee.is_available} onChange={() => setFeeId(fee.id)} className="mt-1.5" />
                      <span>
                        <span className="block font-semibold">{fee.name}</span>
                        <span className="block text-lg font-semibold">{formatFee(fee)}</span>
                        {!fee.is_available && <span className="text-sm text-gray-600">{t('notAvailable')}</span>}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
            <p role="status" className="text-sm text-gray-700">
              {selectedFee && t('selectedFee', { name: selectedFee.name, price: formatFee(selectedFee) })}
            </p>
            <Link href={registerUrl} className="inline-flex min-h-11 items-center rounded-lg bg-slate-900 px-4 font-semibold text-white hover:bg-slate-700">
              {t('openRegistration')}
            </Link>
          </section>
        )}
      </div>
    </section>
  )
}
