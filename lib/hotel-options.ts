import type { HotelOption } from '@/types/conference'

export function isPublishedHotel(hotel: Pick<HotelOption, 'name' | 'pricePerNight'>): boolean {
  return Boolean(hotel.name?.trim()) && Number(hotel.pricePerNight) > 0
}
