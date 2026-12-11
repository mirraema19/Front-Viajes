import { isBusTerminal } from '@/data/airports'
import { quotePrice } from '@/lib/pricing'
import type { AirportCode, BookingRequest, Destination, Lang, TransferType, Vehicle, VehicleId } from '@/types'
import type { BookingFormValues } from './booking.schema'

/** Vehículo más pequeño con capacidad para el grupo (la lista viene ordenada por capacidad) */
export function recommendedVehicle(vehicles: Vehicle[], passengers: number): Vehicle {
  return vehicles.find((v) => v.maxPassengers >= Math.max(passengers, 1)) ?? vehicles[vehicles.length - 1]
}

/**
 * Sin "prefiero más grande": sólo el recomendado.
 * Con "prefiero más grande": el recomendado y los mayores.
 */
export function isVehicleSelectable(vehicles: Vehicle[], vehicle: Vehicle, passengers: number, preferLarger: boolean) {
  if (vehicle.maxPassengers < Math.max(passengers, 1)) return false
  return preferLarger || vehicle.id === recommendedVehicle(vehicles, passengers).id
}

/** Punto (aeropuerto/terminal) que define la tarifa: el de llegada, o el de salida si sólo hay salida */
export function pricingPoint(values: Pick<BookingFormValues, 'transferType' | 'arrivalAirport' | 'departureAirport'>) {
  return (values.transferType === 'departure' ? values.departureAirport : values.arrivalAirport) as AirportCode | ''
}

/** Precio estimado según zona + vehículo + tipo + punto de llegada (null = por cotizar) */
export function estimatePrice(
  destination: Destination,
  values: Pick<BookingFormValues, 'transferType' | 'arrivalAirport' | 'departureAirport' | 'zone' | 'vehicle'>,
): number | null {
  return quotePrice(destination, values.zone, values.vehicle, values.transferType, pricingPoint(values))
}

export const hasArrival = (type: TransferType) => type !== 'departure'
export const hasDeparture = (type: TransferType) => type !== 'arrival'

export type SectionKey = 'type' | 'arrival' | 'hotel' | 'departure' | 'group' | 'contact' | 'notes'

/** Numeración secuencial de las secciones visibles según el tipo de traslado */
export function sectionNumbers(type: TransferType): Partial<Record<SectionKey, number>> {
  const visible: SectionKey[] = [
    'group',
    'type',
    ...(hasArrival(type) ? (['arrival', 'hotel'] as const) : []),
    ...(hasDeparture(type) ? (['departure'] as const) : []),
    'contact',
    'notes',
  ]
  return Object.fromEntries(visible.map((key, i) => [key, i + 1]))
}

/** Convierte los valores del formulario al objeto que recibirá la API */
export function buildBookingRequest(values: BookingFormValues, destination: Destination): BookingRequest {
  const type = values.transferType
  const notes = values.notes.trim()
  const mapsUrl = values.hotelMapsUrl.trim()
  const zone = destination.rates.find((r) => r.id === values.zone) ?? destination.rates[0]
  const byBus = isBusTerminal(values.arrivalAirport)
  return {
    destinationSlug: destination.slug,
    transferType: type,
    zone: { id: zone.id, name: zone.zone },
    arrival: hasArrival(type)
      ? {
          airport: values.arrivalAirport as AirportCode,
          date: values.arrivalDate,
          time: values.arrivalTime,
          // Sólo se envían datos de vuelo si llega en avión
          ...(byBus ? {} : { airline: values.airline.trim(), flightNumber: values.flightNumber.trim().toUpperCase() }),
          hotelName: values.hotelName.trim(),
          ...(mapsUrl ? { hotelMapsUrl: mapsUrl } : {}),
        }
      : undefined,
    departure: hasDeparture(type)
      ? {
          hotel: values.departureHotel.trim(),
          airport: values.departureAirport as AirportCode,
          date: values.departureDate,
          pickupTime: values.pickupTime,
          flightTime: values.flightTime,
        }
      : undefined,
    group: {
      passengers: Number(values.passengers),
      luggage: Number(values.luggage),
      vehicle: values.vehicle as VehicleId,
      preferLargerVehicle: values.preferLargerVehicle,
    },
    contact: {
      fullName: values.fullName.trim(),
      email: values.email.trim().toLowerCase(),
      phone: `${values.phoneCountry} ${values.phone.trim()}`,
      preferredLanguage: values.preferredLanguage as Lang,
    },
    ...(notes ? { notes } : {}),
    estimatedPrice: estimatePrice(destination, values),
    currency: 'MXN',
  }
}
