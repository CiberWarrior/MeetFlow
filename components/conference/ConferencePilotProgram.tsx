'use client'

import { useRef, useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'

export interface PilotSession {
  id: string
  title: string
  description?: string | null
  track?: string | null
  room?: string | null
  starts_at?: string | null
  ends_at?: string | null
  items?: Array<{ id: string; title?: string | null; speaker_name?: string | null }>
}

function searchKey(text: string) {
  return text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/đ/g, 'd')
}

export default function ConferencePilotProgram({
  sessions, timezone,
}: { sessions: PilotSession[]; timezone: string }) {
  const t = useTranslations('conferencePilot')
  const locale = useLocale()
  const [query, setQuery] = useState('')
  const [track, setTrack] = useState('')
  const [active, setActive] = useState<PilotSession | null>(null)
  const dialog = useRef<HTMLDialogElement | null>(null)
  const trigger = useRef<HTMLButtonElement | null>(null)
  let timeZone = timezone
  try {
    new Intl.DateTimeFormat(locale, { timeZone })
  } catch {
    timeZone = 'Europe/Zagreb'
  }
  const time = new Intl.DateTimeFormat(locale, { timeStyle: 'short', timeZone })
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone })
  const dayKey = new Intl.DateTimeFormat('en-CA', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  })
  const tracks = Array.from(new Set(sessions.flatMap(({ track: value }) => value ? [value] : [])))
  const rooms = Array.from(new Set(sessions.flatMap(({ room }) => room ? [room] : [])))
  const terms = searchKey(query).trim().split(/\s+/).filter(Boolean)
  const visible = sessions.filter((session) => {
    const text = searchKey([
      session.title, session.description, session.room, session.track,
      ...(session.items ?? []).flatMap(({ title, speaker_name }) => [title, speaker_name]),
    ].filter(Boolean).join(' '))
    return (!track || track === session.track) && terms.every((term) => text.includes(term))
  })

  const scheduled = sessions.flatMap((session) => {
    if (!session.starts_at || !session.room) return []
    const start = new Date(session.starts_at)
    const end = session.ends_at ? new Date(session.ends_at).getTime() : NaN
    return Number.isNaN(start.getTime()) ? [] : [{ ...session, start, end }]
  }).sort((first, second) => first.start.getTime() - second.start.getTime())

  const days = new Map<string, typeof scheduled>()
  for (const session of scheduled) {
    const key = dayKey.format(session.start)
    const day = days.get(key)
    if (day) day.push(session)
    else days.set(key, [session])
  }

  function formatTime(value?: string | null) {
    if (!value) return ''
    const instant = new Date(value)
    return Number.isNaN(instant.getTime()) ? '' : time.format(instant)
  }

  function showDetails(session: PilotSession, button: HTMLButtonElement) {
    trigger.current = button
    setActive(session)
  }

  function bindDialog(element: HTMLDialogElement | null) {
    dialog.current = element
    if (element && !element.open) element.showModal()
  }

  return (
    <section aria-labelledby="pilot-program-title" className="space-y-4">
      <h3 id="pilot-program-title" className="text-2xl font-bold">{t('program')}</h3>
      <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
        <label className="space-y-1 text-sm font-semibold">
          <span>{t('search')}</span>
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)}
            placeholder={t('searchHint')} className="block min-h-11 w-full rounded-lg border border-gray-400 bg-white p-2 font-normal" />
        </label>
        {tracks.length > 0 && (
          <label className="space-y-1 text-sm font-semibold">
            <span>{t('track')}</span>
            <select value={track} onChange={(event) => setTrack(event.target.value)}
              className="block min-h-11 w-full rounded-lg border border-gray-400 bg-white p-2 font-normal">
              <option value="">{t('allTracks')}</option>
              {tracks.map((option) => <option key={option}>{option}</option>)}
            </select>
          </label>
        )}
      </div>
      <p role="status" className="text-sm text-gray-600">
        {t('resultCount', { shown: visible.length, total: sessions.length })}
      </p>
      {visible.length === 0 ? <p>{t('noResults')}</p> : (
        <ul className="divide-y divide-gray-200 rounded-xl border bg-white">
          {visible.map((session) => (
            <li key={session.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <h4 className="font-semibold">{session.title}</h4>
                <p className="text-sm text-gray-600">
                  {[formatTime(session.starts_at), session.room, session.track].filter(Boolean).join(' · ')}
                </p>
              </div>
              <button type="button" className="min-h-10 rounded-lg border border-gray-400 px-3 text-sm font-semibold hover:bg-slate-100"
                aria-label={t('sessionDetails', { title: session.title })}
                onClick={(event) => showDetails(session, event.currentTarget)}>
                {t('details')}
              </button>
            </li>
          ))}
        </ul>
      )}
      {active && (
        <dialog ref={bindDialog} aria-labelledby="pilot-session-title"
          className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-xl p-6 text-gray-900 backdrop:bg-black/55"
          onClose={() => {
            setActive(null)
            trigger.current?.focus()
          }}>
          <h4 id="pilot-session-title" className="text-xl font-bold">{active.title}</h4>
          <p className="mt-2 text-sm text-gray-600">
            {[[formatTime(active.starts_at), formatTime(active.ends_at)].filter(Boolean).join(' – '), active.room, active.track]
              .filter(Boolean).join(' · ')}
          </p>
          {active.description && <p className="mt-3 whitespace-pre-line">{active.description}</p>}
          {!!active.items?.length && (
            <ul className="mt-4 list-disc space-y-2 pl-5">
              {active.items.map((item) => (
                <li key={item.id}>{[item.title, item.speaker_name].filter(Boolean).join(' · ')}</li>
              ))}
            </ul>
          )}
          <button type="button" className="mt-5 min-h-11 rounded-lg bg-slate-900 px-4 font-semibold text-white"
            onClick={() => dialog.current?.close()}>{t('close')}</button>
        </dialog>
      )}
      {days.size > 0 && (
        <div className="space-y-3 pt-3">
          <h4 className="text-lg font-bold">{t('roomsSchedule')}</h4>
          <p className="text-sm text-gray-600 sm:hidden">{t('scrollRooms')}</p>
          {[...days].map(([key, day]) => {
            const times = [...new Set(day.map((session) => session.start.getTime()))]
            const dayRooms = rooms.filter((room) => day.some((session) => session.room === room))
            return (
              <div key={key} role="region" tabIndex={0} aria-label={date.format(day[0].start)}
                className="overflow-x-auto rounded-xl border bg-white">
                <table className="w-full border-collapse text-left text-sm">
                  <caption className="p-3 text-left font-semibold">{date.format(day[0].start)}</caption>
                  <thead className="bg-slate-100">
                    <tr>
                      <th scope="col" className="p-3">{t('time')}</th>
                      {dayRooms.map((room) => <th scope="col" key={room} className="min-w-[9rem] p-3">{room}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {times.map((start) => (
                      <tr key={start} className="border-t">
                        <th scope="row" className="p-3 align-top tabular-nums">{time.format(start)}</th>
                        {dayRooms.map((room) => (
                          <td key={room} className="border-l p-3 align-top">
                            {day.filter((session) => session.room === room && (session.start.getTime() === start ||
                              (session.start.getTime() < start && start < session.end))).map((session) => (
                              <div key={session.id} className="mb-1 rounded-md bg-slate-100 p-2 last:mb-0">
                                {session.title}
                                {formatTime(session.ends_at) && (
                                  <span className="block text-xs text-gray-600">
                                    {formatTime(session.starts_at)} – {formatTime(session.ends_at)}
                                  </span>
                                )}
                              </div>
                            ))}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
