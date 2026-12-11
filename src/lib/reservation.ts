import { destinationsTable, vehiclesTable } from '@/services/mock-db'
import type { Lang, Reservation, ReservationStatus, Vehicle } from '@/types'

/** Fecha principal del servicio: la llegada si existe, si no la salida */
export function serviceDateOf(r: Reservation): string {
  return r.arrival?.date ?? r.departure?.date ?? ''
}

/** Hora principal del servicio: hora de llegada o de recogida en hotel */
export function serviceTimeOf(r: Reservation): string {
  return r.arrival?.time ?? r.departure?.pickupTime ?? ''
}

// Búsquedas síncronas en el catálogo (mock). Con backend, la API devolverá estos nombres
// dentro de cada reservación. Si el destino/vehículo se eliminó, se muestra el id.
export function destinationName(slug: string, lang: Lang): string {
  return destinationsTable.all().find((d) => d.slug === slug)?.name[lang] ?? slug
}

export function findVehicle(id: string): Vehicle | null {
  return vehiclesTable.get(id)
}

export function vehicleLabel(vehicle: Vehicle | null | undefined, lang: Lang, fallback = '—'): string {
  return vehicle ? vehicle.category[lang] : fallback
}

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '')
}

/** Transiciones de estado permitidas */
export const STATUS_TRANSITIONS: Record<ReservationStatus, ReservationStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['completed', 'cancelled'],
  completed: [],
  cancelled: ['pending'],
}

export const RESERVATION_STATUSES: ReservationStatus[] = ['pending', 'confirmed', 'completed', 'cancelled']
