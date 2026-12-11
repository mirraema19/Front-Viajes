import { destinationName, onlyDigits, serviceDateOf, serviceTimeOf, RESERVATION_STATUSES } from '@/lib/reservation'
import type { Reservation, ReservationFilters, ReservationPage, ReservationStatus } from '@/types'
import { mockDelay } from './http'
import { reservationsTable } from './mock-db'

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
}

function matchesSearch(r: Reservation, search: string) {
  const q = normalize(search.trim())
  if (!q) return true
  const digits = onlyDigits(q)
  const haystack = normalize(
    [r.folio, r.contact.fullName, r.contact.email, destinationName(r.destinationSlug, 'es'), destinationName(r.destinationSlug, 'en')].join(' '),
  )
  return haystack.includes(q) || (digits.length >= 4 && onlyDigits(r.contact.phone).includes(digits))
}

const serviceKey = (r: Reservation) => `${serviceDateOf(r)} ${serviceTimeOf(r)}`

// TODO(API): GET /admin/reservations?search=&status=&type=&sort=&page=&pageSize=
export async function listReservations(filters: ReservationFilters): Promise<ReservationPage> {
  const { search = '', status = 'all', transferType = 'all', sort = 'service-asc', page = 1, pageSize = 10 } = filters

  const base = reservationsTable
    .all()
    .filter((r) => matchesSearch(r, search))
    .filter((r) => transferType === 'all' || r.transferType === transferType)

  const counts = { all: base.length } as ReservationPage['counts']
  for (const s of RESERVATION_STATUSES) counts[s] = base.filter((r) => r.status === s).length

  const filtered = base.filter((r) => status === 'all' || r.status === status)
  filtered.sort((a, b) => {
    if (sort === 'created-desc') return b.createdAt.localeCompare(a.createdAt)
    const cmp = serviceKey(a).localeCompare(serviceKey(b))
    return sort === 'service-asc' ? cmp : -cmp
  })

  const safePage = Math.max(1, Math.min(page, Math.ceil(filtered.length / pageSize) || 1))
  const start = (safePage - 1) * pageSize
  return mockDelay({ items: filtered.slice(start, start + pageSize), total: filtered.length, page: safePage, pageSize, counts }, 250)
}

// TODO(API): GET /admin/reservations/:id
export async function getReservation(id: string): Promise<Reservation | null> {
  return mockDelay(reservationsTable.get(id), 200)
}

// TODO(API): PATCH /admin/reservations/:id { status }
export async function updateReservationStatus(id: string, status: ReservationStatus): Promise<Reservation> {
  const updated = reservationsTable.update(id, { status })
  if (!updated) throw new Error('Reservation not found')
  return mockDelay(updated, 500)
}
