import {
  conferenceTiming,
  groupConferencesForSwitcher,
  nextAdminConferenceHref,
  type SwitcherConference,
} from '@/lib/conference-switcher'

const today = '2026-12-04'

function event(partial: Partial<SwitcherConference> & { id: string; name: string }): SwitcherConference {
  return partial
}

describe('conferenceTiming', () => {
  it('reads the end date first, then the start date', () => {
    expect(conferenceTiming(event({ id: '1', name: 'A', end_date: '2026-12-03' }), today)).toBe(
      'finished'
    )
    expect(conferenceTiming(event({ id: '1', name: 'A', start_date: '2026-12-01' }), today)).toBe(
      'inProgress'
    )
    expect(conferenceTiming(event({ id: '1', name: 'A', start_date: '2026-12-10' }), today)).toBe(
      'upcoming'
    )
    expect(conferenceTiming(event({ id: '1', name: 'A' }), today)).toBe('undated')
    expect(
      conferenceTiming(
        event({ id: '1', name: 'A', start_date: '2026-12-04', end_date: '2026-12-04' }),
        today
      )
    ).toBe('inProgress')
  })
})

describe('groupConferencesForSwitcher', () => {
  const conferences = [
    event({ id: 'old', name: 'Old', end_date: '2024-01-02', location: 'Zagreb' }),
    event({ id: 'older', name: 'Older', end_date: '2020-06-01' }),
    event({ id: 'soon', name: 'Soon', start_date: '2027-03-01', location: 'Split' }),
    event({ id: 'later', name: 'Later', start_date: '2028-01-01' }),
    event({ id: 'open', name: 'Open', start_date: '2026-11-01' }),
    event({ id: 'blank', name: 'Blank' }),
  ]

  it('orders upcoming by the nearest start and finished by the latest end', () => {
    const groups = groupConferencesForSwitcher(conferences, '', today)
    expect(groups.upcoming.map((item) => item.id)).toEqual(['open', 'soon', 'later', 'blank'])
    expect(groups.finished.map((item) => item.id)).toEqual(['old', 'older'])
  })

  it('searches name, place, and year without mixing the groups', () => {
    expect(groupConferencesForSwitcher(conferences, 'split', today).upcoming.map((item) => item.id)).toEqual([
      'soon',
    ])
    expect(groupConferencesForSwitcher(conferences, '2020', today).finished.map((item) => item.id)).toEqual([
      'older',
    ])
    const withKind = [
      event({ id: 'talk', name: 'Methods', event_type: 'workshop', start_date: '2027-05-01' }),
      event({ id: 'meet', name: 'Methods meeting', event_type: 'conference', start_date: '2027-06-01' }),
    ]
    expect(groupConferencesForSwitcher(withKind, 'radionica', today).upcoming.map((item) => item.id)).toEqual([
      'talk',
    ])
  })
})

describe('nextAdminConferenceHref', () => {
  it('keeps a context page and follows an id in the address', () => {
    expect(nextAdminConferenceHref('/admin/abstracts', '', 'next')).toBeNull()
    expect(nextAdminConferenceHref('/admin/conferences/new', '', 'next')).toBeNull()
    expect(nextAdminConferenceHref('/admin/conferences/old/settings', '', 'next')).toBe(
      '/admin/conferences/next/settings'
    )
    expect(nextAdminConferenceHref('/admin/conferences/old/pages/page-1', '', 'next')).toBe(
      '/admin/conferences/next/pages'
    )
    expect(nextAdminConferenceHref('/admin/abstracts', '?conference=old', 'next')).toBe(
      '/admin/abstracts?conference=next'
    )
  })
})
