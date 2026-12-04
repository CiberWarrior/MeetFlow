import { isPublishedHotel } from '@/lib/hotel-options'
import { registrationGuideSteps } from '@/lib/registration-guide'

describe('published hotels', () => {
  it('counts a named room with a nightly price as published', () => {
    expect(isPublishedHotel({ name: 'Westin double', pricePerNight: 180 })).toBe(true)
  })

  it('ignores an empty hotel row', () => {
    expect(isPublishedHotel({ name: '', pricePerNight: 0 })).toBe(false)
    expect(isPublishedHotel({ name: 'Hotel #1', pricePerNight: 0 })).toBe(false)
  })
})

describe('registration guide steps', () => {
  it('stays hidden until the conference turns it on', () => {
    expect(
      registrationGuideSteps({
        enabled: false,
        hasFees: true,
        paymentEnabled: true,
        hasPublishedHotels: true,
      })
    ).toEqual([])
  })

  it('keeps fees, payment and accommodation only when that conference has them', () => {
    expect(
      registrationGuideSteps({
        enabled: true,
        hasFees: true,
        paymentEnabled: true,
        hasPublishedHotels: false,
      })
    ).toEqual(['welcome', 'fees', 'participants', 'payer', 'payment'])

    expect(
      registrationGuideSteps({
        enabled: true,
        hasFees: false,
        paymentEnabled: false,
        hasPublishedHotels: true,
      })
    ).toEqual(['welcome', 'participants', 'stay'])
  })
})
