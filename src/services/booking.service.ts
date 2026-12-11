import type { BookingRequest, BookingResponse, CustomQuoteRequest, Reservation } from '@/types'
import { mockDelay } from './http'
import { reservationsTable } from './mock-db'

function mockFolio(): string {
  const n = Math.floor(100000 + Math.random() * 900000)
  return `HPT-${n}`
}

// TODO(API): POST /bookings
export async function createBooking(request: BookingRequest): Promise<BookingResponse> {
  console.log('[booking.service] createBooking payload →', request)
  const now = new Date().toISOString()
  const reservation: Reservation = {
    ...request,
    id: `rsv-${Date.now()}`,
    folio: mockFolio(),
    status: 'pending',
    createdAt: now,
    updatedAt: now,
  }
  // Mock: se guarda para que aparezca en el panel administrador
  reservationsTable.insert(reservation)
  return mockDelay({ folio: reservation.folio, createdAt: now }, 1500)
}

// TODO(API): POST /quotes
export async function requestCustomQuote(request: CustomQuoteRequest): Promise<{ ok: true }> {
  console.log('[booking.service] requestCustomQuote payload →', request)
  return mockDelay({ ok: true as const }, 1200)
}
