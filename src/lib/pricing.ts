import type { AirportCode, Destination, DestinationRate, TransferType } from '@/types'

/**
 * Reglas de precios (las mismas que debe aplicar el backend, ver backend.md):
 *  - El precio depende de destino + zona + vehículo + tipo de traslado.
 *  - Sencillo (llegada o salida) = oneWay. Redondo = roundTrip, o 2 × oneWay si no hay roundTrip.
 *  - Si la tarifa tiene `origin`, sólo aplica cuando el punto de llegada/salida coincide.
 *  - Sin precio → null ("por cotizar").
 */
export function vehiclePrice(rate: DestinationRate | undefined, vehicleId: string, type: TransferType): number | null {
  const price = rate?.prices[vehicleId]
  if (!price) return null
  if (type === 'round') return price.roundTrip ?? (price.oneWay !== null ? price.oneWay * 2 : null)
  return price.oneWay
}

/** ¿La tarifa aplica para ese aeropuerto/terminal? */
export function rateAppliesTo(rate: DestinationRate, point: AirportCode | '' | undefined): boolean {
  return !rate.origin || !point || rate.origin === point
}

export function findRate(destination: Destination, zoneId: string): DestinationRate | undefined {
  return destination.rates.find((r) => r.id === zoneId)
}

/** Precio estimado de una reservación (null = por cotizar) */
export function quotePrice(
  destination: Destination,
  zoneId: string,
  vehicleId: string,
  type: TransferType,
  point: AirportCode | '' | undefined,
): number | null {
  const rate = findRate(destination, zoneId)
  if (!rate || !rateAppliesTo(rate, point)) return null
  return vehiclePrice(rate, vehicleId, type)
}

/** "Desde $X" de un vehículo en un destino: su precio sencillo más bajo entre las zonas */
export function vehicleFromPrice(destination: Destination, vehicleId: string): number | null {
  const prices = destination.rates.map((r) => r.prices[vehicleId]?.oneWay).filter((n): n is number => typeof n === 'number' && n > 0)
  return prices.length ? Math.min(...prices) : null
}

/** "Desde $X": el precio sencillo más bajo del destino (null si aún no tiene precios) */
export function destinationFromPrice(destination: Destination, vehicleIds?: string[]): number | null {
  const prices = destination.rates.flatMap((rate) =>
    Object.entries(rate.prices)
      .filter(([vehicleId]) => !vehicleIds || vehicleIds.includes(vehicleId))
      .map(([, p]) => p.oneWay)
      .filter((n): n is number => n !== null && n > 0),
  )
  return prices.length ? Math.min(...prices) : null
}
