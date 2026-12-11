import { assetRef } from '@/assets/images'
import type { Destination, RatePrice } from '@/types'

/**
 * Datos iniciales (semilla) de la base de datos mock, con la lista de precios del CHECKLIST.
 * Después se administran desde el panel: Destinos. Ver src/services/mock-db.ts.
 *
 * Tarifas del cliente: todas son DESDE EL AEROPUERTO HUX, por vehículo:
 *   minivan (1–4) · van (1–9) · minibus Transit (1–15).
 * PENDIENTE (cliente): precios de la Sprinter, de Oaxaca, viaje redondo (R/T) para
 * Puerto Escondido / Zipolite / Mazunte / San Agustinillo (hoy se calcula 2 × sencillo)
 * y tarifas desde PXM, OAX y terminales ADO (hoy salen "por cotizar").
 */
const p = (oneWay: number | null, roundTrip: number | null = null): RatePrice => ({ oneWay, roundTrip })

/** Zipolite / Mazunte / San Agustinillo comparten tarifa */
const costaRate = (id: string, zone: { es: string; en: string }) => ({
  id,
  zone,
  origin: 'HUX' as const,
  prices: { minivan: p(1890), van: p(3250), minibus: p(4200) },
})

export const destinationsSeed: Destination[] = [
  {
    id: 'dst-huatulco',
    slug: 'bahias-de-huatulco',
    name: { es: 'Bahías de Huatulco', en: 'Huatulco Bays' },
    description: {
      es: 'Nueve bahías de aguas turquesa rodeadas de selva.',
      en: 'Nine turquoise bays surrounded by lush jungle.',
    },
    rates: [
      {
        id: 'zona-hotelera',
        zone: { es: 'Zona hotelera', en: 'Hotel zone' },
        origin: 'HUX',
        prices: { minivan: p(735, 1470), van: p(1260, 2520), minibus: p(1680, 2940) },
      },
      {
        id: 'secrets-bocana',
        zone: { es: 'Secrets / La Bocana', en: 'Secrets / La Bocana' },
        origin: 'HUX',
        prices: { minivan: p(788, 1575), van: p(1470, 2940), minibus: p(1890, 3600) },
      },
    ],
    image: assetRef('huatulco'),
    defaultAirport: 'HUX',
    active: true,
  },
  {
    id: 'dst-puerto-escondido',
    slug: 'puerto-escondido',
    name: { es: 'Puerto Escondido', en: 'Puerto Escondido' },
    description: {
      es: 'Surf, atardeceres y playas de arena dorada.',
      en: 'Surf, sunsets and golden-sand beaches.',
    },
    rates: [
      {
        id: 'puerto-escondido',
        zone: { es: 'Puerto Escondido', en: 'Puerto Escondido' },
        origin: 'HUX',
        prices: { minivan: p(2625), van: p(4250), minibus: p(6500) },
      },
    ],
    image: assetRef('puerto-escondido'),
    // La tarifa del cliente es desde HUX; desde PXM queda "por cotizar" (pendiente)
    defaultAirport: 'HUX',
    active: true,
  },
  {
    id: 'dst-mazunte',
    slug: 'mazunte',
    name: { es: 'Mazunte', en: 'Mazunte' },
    description: {
      es: 'Pueblo Mágico con ambiente bohemio frente al mar.',
      en: 'A bohemian “Magic Town” by the sea.',
    },
    rates: [costaRate('mazunte', { es: 'Mazunte', en: 'Mazunte' })],
    image: assetRef('mazunte'),
    defaultAirport: 'HUX',
    active: true,
  },
  {
    id: 'dst-zipolite',
    slug: 'zipolite',
    name: { es: 'Zipolite', en: 'Zipolite' },
    description: {
      es: 'Playa relajada con los mejores atardeceres.',
      en: 'A laid-back beach with the best sunsets.',
    },
    rates: [costaRate('zipolite', { es: 'Zipolite', en: 'Zipolite' })],
    image: assetRef('zipolite'),
    defaultAirport: 'HUX',
    active: true,
  },
  {
    id: 'dst-san-agustinillo',
    slug: 'san-agustinillo',
    name: { es: 'San Agustinillo', en: 'San Agustinillo' },
    description: {
      es: 'Pequeña playa entre Mazunte y Zipolite, ideal para descansar.',
      en: 'A small beach between Mazunte and Zipolite, perfect to unwind.',
    },
    rates: [costaRate('san-agustinillo', { es: 'San Agustinillo', en: 'San Agustinillo' })],
    image: assetRef('san-agustinillo'),
    defaultAirport: 'HUX',
    active: true,
  },
  {
    id: 'dst-oaxaca',
    slug: 'oaxaca',
    name: { es: 'Oaxaca', en: 'Oaxaca City' },
    description: {
      es: 'Cultura, gastronomía y arquitectura colonial.',
      en: 'Culture, cuisine and colonial architecture.',
    },
    // PENDIENTE (cliente): lista de precios para Oaxaca → por ahora "por cotizar"
    rates: [{ id: 'oaxaca', zone: { es: 'Oaxaca', en: 'Oaxaca City' }, origin: null, prices: {} }],
    image: assetRef('oaxaca'),
    defaultAirport: 'OAX',
    active: true,
  },
]
