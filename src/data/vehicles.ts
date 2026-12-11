import { assetRef } from '@/assets/images'
import type { Vehicle } from '@/types'

/**
 * Datos iniciales (semilla) de la base de datos mock, según el CHECKLIST del cliente.
 * Después se administran desde el panel: Vehículos. Ver src/services/mock-db.ts.
 *
 * PENDIENTE (cliente): capacidad de equipaje por vehículo y nombre comercial definitivo.
 * Las maletas (maxLuggage) son un valor provisional.
 */
export const vehiclesSeed: Vehicle[] = [
  {
    id: 'minivan',
    model: 'Toyota Avanza',
    category: { es: 'Minivan', en: 'Minivan' },
    minPassengers: 1,
    maxPassengers: 4,
    maxLuggage: 4,
    image: assetRef('avanza'),
    active: true,
  },
  {
    id: 'van',
    model: 'Toyota Hiace',
    category: { es: 'Van', en: 'Van' },
    minPassengers: 1,
    maxPassengers: 9,
    maxLuggage: 8,
    image: assetRef('hiace'),
    active: true,
  },
  {
    id: 'minibus',
    model: 'Transit Ford',
    category: { es: 'Minibús', en: 'Minibus' },
    minPassengers: 1,
    maxPassengers: 15,
    maxLuggage: 12,
    image: assetRef('transit'),
    active: true,
  },
  {
    id: 'sprinter',
    model: 'Sprinter',
    category: { es: 'Minibús Sprinter', en: 'Sprinter Minibus' },
    minPassengers: 1,
    maxPassengers: 18,
    maxLuggage: 16,
    image: assetRef('sprinter'),
    active: true,
  },
]

/** Máximo de pasajeros en el formulario de cotización personalizada */
export const CUSTOM_QUOTE_MAX_PASSENGERS = 50
