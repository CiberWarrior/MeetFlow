export type ConferenceTiming = 'upcoming' | 'inProgress' | 'finished' | 'undated'

export interface SwitcherConference {
  id: string
  name: string
  location?: string | null
  start_date?: string | null
  end_date?: string | null
  event_type?: string | null
}

/** Words a person might type when searching for an event kind. */
const EVENT_TYPE_SEARCH: Record<string, string> = {
  conference: 'conference konferencija',
  workshop: 'workshop radionica',
  seminar: 'seminar',
  webinar: 'webinar',
  training: 'training tečaj tecaj',
  other: 'other ostalo',
}

const ZAGREB = 'Europe/Zagreb'

/** Calendar day as YYYY-MM-DD. Date-only values stay as written. */
export function calendarDay(value: string | null | undefined, timeZone = ZAGREB): string | null {
  if (!value) return null
  const trimmed = value.trim()
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed
  const parsed = new Date(trimmed)
  if (Number.isNaN(parsed.getTime())) return null
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(parsed)
}

export function todayInZagreb(now = new Date()): string {
  return calendarDay(now.toISOString(), ZAGREB) as string
}

export function conferenceTiming(
  conference: SwitcherConference,
  today = todayInZagreb()
): ConferenceTiming {
  const end = calendarDay(conference.end_date)
  const start = calendarDay(conference.start_date)
  if (end && end < today) return 'finished'
  if (start && start > today) return 'upcoming'
  if (!start && !end) return 'undated'
  return 'inProgress'
}

export function conferenceYears(conference: SwitcherConference): string[] {
  return [conference.start_date, conference.end_date]
    .map((value) => calendarDay(value)?.slice(0, 4))
    .filter((year): year is string => Boolean(year))
}

function sortKey(conference: SwitcherConference): string {
  return calendarDay(conference.start_date) || calendarDay(conference.end_date) || '9999-99-99'
}

export function groupConferencesForSwitcher<T extends SwitcherConference>(
  conferences: T[],
  query: string,
  today = todayInZagreb()
): { upcoming: T[]; finished: T[] } {
  const needle = query.trim().toLowerCase()
  const matching = conferences.filter((conference) => {
    if (!needle) return true
    const haystack = [
      conference.name,
      conference.location || '',
      EVENT_TYPE_SEARCH[conference.event_type || ''] || conference.event_type || '',
      ...conferenceYears(conference),
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(needle)
  })

  const upcoming = matching
    .filter((conference) => conferenceTiming(conference, today) !== 'finished')
    .sort((a, b) => sortKey(a).localeCompare(sortKey(b)) || a.name.localeCompare(b.name))

  const finished = matching
    .filter((conference) => conferenceTiming(conference, today) === 'finished')
    .sort((a, b) => {
      const endA = calendarDay(a.end_date) || ''
      const endB = calendarDay(b.end_date) || ''
      return endB.localeCompare(endA) || a.name.localeCompare(b.name)
    })

  return { upcoming, finished }
}

/**
 * Where to go after picking another conference.
 * Context pages stay put. A conference id in the address follows the new conference.
 * Returns null when the current address can stay unchanged.
 */
export function nextAdminConferenceHref(
  pathname: string,
  search: string,
  nextId: string
): string | null {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
  let path = pathname
  let changed = false

  const conferencePath = pathname.match(/^\/admin\/conferences\/([^/]+)(\/.*)?$/)
  if (conferencePath && conferencePath[1] !== 'new' && conferencePath[1] !== nextId) {
    const rest = conferencePath[2] || ''
    if (rest === '/pages' || rest.startsWith('/pages/')) {
      path = `/admin/conferences/${nextId}/pages`
    } else if (rest === '/settings' || rest.startsWith('/settings/')) {
      path = `/admin/conferences/${nextId}${rest}`
    } else {
      path = `/admin/conferences/${nextId}/settings`
    }
    changed = true
  }

  if (params.get('conference') && params.get('conference') !== nextId) {
    params.set('conference', nextId)
    changed = true
  }

  if (!changed) return null
  const qs = params.toString()
  return qs ? `${path}?${qs}` : path
}
