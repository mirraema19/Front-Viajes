import { addDays, format, min, subDays, subHours } from 'date-fns'
import type { AirportCode, Lang, Reservation, ReservationStatus, TransferType } from '@/types'
import { destinationsSeed as destinations } from './destinations'
import { vehiclesSeed as vehicles } from './vehicles'
import { quotePrice } from '@/lib/pricing'

/** Generador pseudoaleatorio con semilla: los datos mock son siempre los mismos */
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const NAMES = [
  'María Fernanda López',
  'John Miller',
  'Ana Sofía Ramírez',
  'Carlos Hernández',
  'Emily Johnson',
  'Luis Alberto Martínez',
  'Sophie Dubois',
  'Jorge Castillo',
  'Valeria Gómez',
  'Michael Brown',
  'Daniela Torres',
  'Ricardo Sánchez',
  'Laura Fischer',
  'Andrés Morales',
  'Camila Rojas',
  'David Wilson',
]
const HOTELS = ['Secrets Huatulco', 'Dreams Huatulco', 'Hotel Santa Fe', 'Villa Mozart', 'Casa Losodeli', 'Hotel Escondido', 'Quinta Real Oaxaca', 'Barceló Huatulco']
const AIRLINES = [
  ['Aeroméxico', 'AM'],
  ['Volaris', 'Y4'],
  ['Viva Aerobus', 'VB'],
  ['American Airlines', 'AA'],
  ['United', 'UA'],
] as const
const TIMES = ['07:30', '09:15', '10:45', '12:00', '13:30', '15:10', '16:45', '18:20', '20:05']
const NOTES = ['', '', '', 'Viajamos con un bebé, necesitamos silla.', 'Please stop at a grocery store on the way.', 'Llevamos tablas de surf.', '']

export function createSeedReservations(today = new Date()): Reservation[] {
  const rand = mulberry32(20261205)
  const pick = <T,>(list: readonly T[]) => list[Math.floor(rand() * list.length)]
  const list: Reservation[] = []

  for (let i = 0; i < 28; i++) {
    const destination = pick(destinations)
    const transferType = pick<TransferType>(['arrival', 'departure', 'round', 'round'])
    const offset = Math.floor(rand() * 50) - 20 // de hace 20 días a dentro de 30
    const serviceDay = addDays(today, offset)
    const passengers = 1 + Math.floor(rand() * 15)
    const vehicle = (vehicles.find((v) => v.maxPassengers >= passengers) ?? vehicles[vehicles.length - 1]).id
    const name = pick(NAMES)
    const [airline, code] = pick(AIRLINES)
    const hotel = pick(HOTELS)
    const airport: AirportCode = destination.defaultAirport
    const rate = destination.rates[Math.floor(rand() * destination.rates.length)]
    const date = format(serviceDay, 'yyyy-MM-dd')
    const departureDate = transferType === 'round' ? format(addDays(serviceDay, 3 + Math.floor(rand() * 6)), 'yyyy-MM-dd') : date
    // Se reservó días antes del servicio, pero nunca en el futuro
    const createdAt = min([subDays(serviceDay, 3 + Math.floor(rand() * 25)), subHours(today, 2 + i * 5)])
    const lang: Lang = /John|Emily|Sophie|Michael|Laura|David/.test(name) ? 'en' : 'es'

    let status: ReservationStatus
    if (offset < 0) status = rand() < 0.85 ? 'completed' : 'cancelled'
    else if (offset < 3) status = rand() < 0.8 ? 'confirmed' : 'pending'
    else status = rand() < 0.55 ? 'pending' : rand() < 0.9 ? 'confirmed' : 'cancelled'

    list.push({
      id: `rsv-seed-${i + 1}`,
      folio: `HPT-${String(482_000 + i * 37)}`,
      status,
      createdAt: createdAt.toISOString(),
      updatedAt: createdAt.toISOString(),
      destinationSlug: destination.slug,
      transferType,
      zone: { id: rate.id, name: rate.zone },
      arrival:
        transferType !== 'departure'
          ? {
              airport,
              date,
              time: pick(TIMES),
              airline,
              flightNumber: `${code} ${100 + Math.floor(rand() * 899)}`,
              hotelName: hotel,
            }
          : undefined,
      departure:
        transferType !== 'arrival'
          ? { hotel, airport, date: departureDate, pickupTime: '08:00', flightTime: '11:30' }
          : undefined,
      group: { passengers, luggage: Math.min(passengers + Math.floor(rand() * 3), 16), vehicle, preferLargerVehicle: false },
      contact: {
        fullName: name,
        email: `${name.split(' ')[0].toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '')}${i}@correo.com`,
        phone: `${lang === 'en' ? '+1' : '+52'} ${Math.floor(2000000000 + rand() * 7999999999)}`,
        preferredLanguage: lang,
      },
      notes: pick(NOTES) || undefined,
      estimatedPrice: quotePrice(destination, rate.id, vehicle, transferType, airport),
      currency: 'MXN',
    })
  }
  return list
}
