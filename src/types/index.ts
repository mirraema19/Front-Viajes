export type Lang = 'es' | 'en'

export type Localized = Record<Lang, string>

/** Puntos de llegada/salida: aeropuertos y terminales de autobús ADO */
export type AirportCode = 'HUX' | 'PXM' | 'OAX' | 'ADO_HUX' | 'ADO_PXM'

export interface Airport {
  code: AirportCode
  name: Localized
  /** airport: pide aerolínea y vuelo · bus: terminal de autobuses (sin datos de vuelo) */
  kind: 'airport' | 'bus'
}

/** Precio de un vehículo para una tarifa (MXN). null = a cotizar */
export interface RatePrice {
  oneWay: number | null
  /** null con oneWay definido = se calcula como 2 × sencillo */
  roundTrip: number | null
}

/**
 * Tarifa de un destino para una zona (ej. "Zona hotelera" o "Secrets / La Bocana").
 * Los precios dependen del vehículo. Si `origin` está definido, la tarifa sólo aplica
 * cuando el traslado llega/sale de ese aeropuerto o terminal.
 */
export interface DestinationRate {
  id: string
  zone: Localized
  origin: AirportCode | null
  prices: Record<string, RatePrice>
}

export interface Destination {
  id: string
  slug: string
  name: Localized
  description: Localized
  /** Tarifas por zona y vehículo (al menos una) */
  rates: DestinationRate[]
  /**
   * Imagen: URL lista para <img>. En la base de datos se guarda como referencia
   * ("asset:huatulco" para las imágenes del proyecto o un data URL subido desde el panel).
   */
  image: string
  defaultAirport: AirportCode
  /** Visible en el sitio público */
  active: boolean
  updatedAt?: string
}

/** Id libre: los vehículos se crean desde el panel administrador */
export type VehicleId = string

export interface Vehicle {
  id: VehicleId
  /** Modelo comercial, ej. "Toyota Avanza" (se muestra en "Nuestra flota") */
  model: string
  /** Nombre en el formulario de reserva, ej. "Estándar" / "Standard" */
  category: Localized
  minPassengers: number
  maxPassengers: number
  maxLuggage: number
  image: string
  /** Disponible en el sitio público */
  active: boolean
  updatedAt?: string
}

/** Configuración general del sitio público (editable en el panel) */
export interface SiteSettings {
  id: 'site'
  /** Imagen de fondo de la portada del Home (misma convención de referencia que Destination.image) */
  heroImage: string
  updatedAt?: string
}

export type DestinationInput = Omit<Destination, 'id' | 'slug' | 'updatedAt'>
export type VehicleInput = Omit<Vehicle, 'id' | 'updatedAt'>

export type TransferType = 'arrival' | 'departure' | 'round'

/** Objeto que se enviará al backend al confirmar la reservación */
export interface BookingRequest {
  destinationSlug: string
  transferType: TransferType
  /** Zona del destino (tarifa elegida) */
  zone: { id: string; name: Localized }
  arrival?: {
    airport: AirportCode
    date: string
    time: string
    /** Sólo si llega en avión */
    airline?: string
    flightNumber?: string
    hotelName: string
    hotelMapsUrl?: string
  }
  departure?: {
    hotel: string
    airport: AirportCode
    date: string
    pickupTime: string
    flightTime: string
  }
  group: {
    passengers: number
    luggage: number
    vehicle: VehicleId
    preferLargerVehicle: boolean
  }
  contact: {
    fullName: string
    email: string
    phone: string
    preferredLanguage: Lang
  }
  notes?: string
  /** null = por cotizar (no hay tarifa para esa combinación) */
  estimatedPrice: number | null
  currency: 'MXN'
}

export interface BookingResponse {
  folio: string
  createdAt: string
}

/* ───────────── Panel administrador ───────────── */

export type ReservationStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled'

export interface Reservation extends BookingRequest {
  id: string
  folio: string
  status: ReservationStatus
  createdAt: string
  updatedAt: string
}

export type ReservationSort = 'service-asc' | 'service-desc' | 'created-desc'

export interface ReservationFilters {
  search?: string
  status?: ReservationStatus | 'all'
  transferType?: TransferType | 'all'
  sort?: ReservationSort
  page?: number
  pageSize?: number
}

export interface ReservationPage {
  items: Reservation[]
  total: number
  page: number
  pageSize: number
  /** Conteo por estado (con búsqueda y tipo aplicados, sin filtro de estado) */
  counts: Record<ReservationStatus | 'all', number>
}

export type AdminRole = 'admin'

export interface AdminUser {
  id: string
  name: string
  email: string
  role: AdminRole
}

export interface AuthSession {
  token: string
  user: AdminUser
  expiresAt: string
}

export interface CustomQuoteRequest {
  name: string
  whatsapp: string
  email: string
  origin: string
  destination: string
  date: string
  passengers: number
  message?: string
}
