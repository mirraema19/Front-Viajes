import { airports } from '@/data/airports'
import type { Airport } from '@/types'
import { mockDelay } from './http'

// TODO(API): GET /airports
export function getAirports(): Promise<Airport[]> {
  return mockDelay(airports, 150)
}
