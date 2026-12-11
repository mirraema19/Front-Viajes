import { z } from 'zod'
import { todayISO } from '@/lib/format'
import { isBusTerminal } from '@/data/airports'
import type { Destination, Vehicle } from '@/types'

/**
 * Todos los campos son "planos" (strings/booleans) y TODA la validación vive en
 * un único superRefine. Así las reglas pueden depender del tipo de traslado
 * (llegada / salida / redondo) y siempre se ejecutan.
 * Los mensajes son claves i18n (ver "validation.*" en src/i18n).
 */
export const bookingShape = z.object({
    transferType: z.enum(['arrival', 'departure', 'round']),
    /** Id de la tarifa/zona del destino */
    zone: z.string(),
    // Llegada
    arrivalAirport: z.string(),
    arrivalDate: z.string(),
    arrivalTime: z.string(),
    airline: z.string(),
    flightNumber: z.string(),
    // Hotel
    hotelName: z.string(),
    hotelMapsUrl: z.string(),
    // Salida
    departureHotel: z.string(),
    departureAirport: z.string(),
    departureDate: z.string(),
    pickupTime: z.string(),
    flightTime: z.string(),
    // Grupo
    passengers: z.string(),
    luggage: z.string(),
    vehicle: z.string(),
    preferLargerVehicle: z.boolean(),
    // Contacto
    fullName: z.string(),
    email: z.string(),
    phoneCountry: z.string(),
    phone: z.string(),
    preferredLanguage: z.enum(['es', 'en']),
    // Adicional
    notes: z.string(),
  })

/** Esquema completo: recibe los vehículos y el destino (vienen de la base de datos) */
export const createBookingSchema = (vehicles: Vehicle[], destination: Destination) =>
  bookingShape.superRefine((v, ctx) => {
    const issue = (path: keyof typeof v, message: string) => ctx.addIssue({ code: 'custom', path: [path], message })
    const required = (path: keyof typeof v, message = 'validation.required') => {
      if (!String(v[path]).trim()) {
        issue(path, message)
        return false
      }
      return true
    }
    const today = todayISO()
    const hasArrival = v.transferType !== 'departure'
    const hasDeparture = v.transferType !== 'arrival'

    if (!destination.rates.some((r) => r.id === v.zone)) issue('zone', 'validation.selectOption')

    if (hasArrival) {
      required('arrivalAirport', 'validation.selectOption')
      const byBus = isBusTerminal(v.arrivalAirport)
      if (required('arrivalDate', 'validation.dateRequired') && v.arrivalDate < today) issue('arrivalDate', 'validation.datePast')
      required('arrivalTime', 'validation.timeRequired')
      // Aerolínea y vuelo sólo si llega en avión (no en terminal de autobús)
      if (!byBus) required('airline')
      if (!byBus && required('flightNumber') && !/^[A-Z0-9]{2,3}\s?-?\d{1,5}[A-Z]?$/i.test(v.flightNumber.trim())) {
        issue('flightNumber', 'validation.flightNumber')
      }
      required('hotelName')
      if (v.hotelMapsUrl.trim() && !/^https?:\/\/\S+\.\S+/i.test(v.hotelMapsUrl.trim())) issue('hotelMapsUrl', 'validation.url')
    }

    if (hasDeparture) {
      required('departureHotel')
      required('departureAirport', 'validation.selectOption')
      if (required('departureDate', 'validation.dateRequired')) {
        if (v.departureDate < today) issue('departureDate', 'validation.datePast')
        else if (hasArrival && v.arrivalDate && v.departureDate < v.arrivalDate) {
          issue('departureDate', 'validation.departureBeforeArrival')
        }
      }
      const pickup = required('pickupTime', 'validation.timeRequired')
      const flight = required('flightTime', 'validation.timeRequired')
      if (pickup && flight && v.pickupTime >= v.flightTime) issue('pickupTime', 'validation.pickupAfterFlight')
    }

    const passengers = Number(v.passengers)
    if (!v.passengers || passengers < 1) issue('passengers', 'validation.passengers')
    required('luggage', 'validation.selectOption')
    const vehicle = vehicles.find((x) => x.id === v.vehicle)
    if (!vehicle) issue('vehicle', 'validation.selectOption')
    else if (passengers > vehicle.maxPassengers) issue('vehicle', 'validation.vehicleCapacity')

    if (v.fullName.trim().split(/\s+/).join('').length < 3) issue('fullName', 'validation.name')
    if (!z.email().safeParse(v.email.trim()).success) issue('email', 'validation.email')
    if (!/^\d{7,15}$/.test(v.phone.replace(/[\s()-]/g, ''))) issue('phone', 'validation.phone')
    if (v.notes.length > 500) issue('notes', 'validation.maxLength')
  })

export type BookingFormValues = z.infer<typeof bookingShape>

export function bookingDefaults(overrides: Partial<BookingFormValues> = {}): BookingFormValues {
  return {
    transferType: 'round',
    zone: '',
    arrivalAirport: '',
    arrivalDate: '',
    arrivalTime: '',
    airline: '',
    flightNumber: '',
    hotelName: '',
    hotelMapsUrl: '',
    departureHotel: '',
    departureAirport: '',
    departureDate: '',
    pickupTime: '',
    flightTime: '',
    passengers: '',
    luggage: '',
    vehicle: '',
    preferLargerVehicle: false,
    fullName: '',
    email: '',
    phoneCountry: '+52',
    phone: '',
    preferredLanguage: 'es',
    notes: '',
    ...overrides,
  }
}

/** Campos que se validan al pulsar "Continuar" en cada paso (1 vehículo · 2 viaje · 3 contacto) */
export const STEP_FIELDS: Array<Array<keyof BookingFormValues>> = [
  ['passengers', 'luggage', 'vehicle', 'preferLargerVehicle'],
  [
    'transferType',
    'zone',
    'arrivalAirport',
    'arrivalDate',
    'arrivalTime',
    'airline',
    'flightNumber',
    'hotelName',
    'hotelMapsUrl',
    'departureHotel',
    'departureAirport',
    'departureDate',
    'pickupTime',
    'flightTime',
  ],
  ['fullName', 'email', 'phoneCountry', 'phone', 'preferredLanguage', 'notes'],
]

/** Paso al que pertenece un campo (para regresar al primer error) */
export function stepOfField(field: string): number {
  const index = STEP_FIELDS.findIndex((fields) => (fields as string[]).includes(field))
  return index === -1 ? 0 : index
}
