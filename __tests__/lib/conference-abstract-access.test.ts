import { resolveConferenceAbstractGrants } from '@/lib/conference-abstract-access'

describe('resolveConferenceAbstractGrants', () => {
  it('keeps a different abstract choice for each conference', () => {
    expect(
      resolveConferenceAbstractGrants(
        ['ist', 'other'],
        [
          { conference_id: 'ist', can_manage_abstracts: false },
          { conference_id: 'other', can_manage_abstracts: true },
        ],
        true
      )
    ).toEqual([
      { conferenceId: 'ist', canManageAbstracts: false },
      { conferenceId: 'other', canManageAbstracts: true },
    ])
  })

  it('uses the shared flag when a conference has no explicit choice', () => {
    expect(resolveConferenceAbstractGrants(['ist'], undefined, false)).toEqual([
      { conferenceId: 'ist', canManageAbstracts: false },
    ])
  })

  it('ignores a conference that was not selected', () => {
    expect(
      resolveConferenceAbstractGrants(
        ['ist'],
        [{ conference_id: 'other', can_manage_abstracts: true }],
        false
      )
    ).toEqual([{ conferenceId: 'ist', canManageAbstracts: false }])
  })
})
