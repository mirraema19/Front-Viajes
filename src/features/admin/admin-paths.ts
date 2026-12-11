/**
 * Ruta base del panel administrador.
 * Se usa una ruta difícil de adivinar en lugar de "/admin". Se puede cambiar sin tocar
 * código con la variable VITE_ADMIN_PATH en el archivo .env (ej. VITE_ADMIN_PATH=/mi-ruta-secreta).
 *
 * Ojo: esto sólo evita que se encuentre por casualidad o por bots que prueban "/admin".
 * La ruta queda dentro del JavaScript público, así que la protección real es el login
 * y, sobre todo, la validación del token en el backend.
 */
function normalizeBase(value: string | undefined): string {
  const clean = (value ?? '').trim().replace(/\/+$/, '')
  if (!clean) return '/ydppcqgf4u7c'
  return clean.startsWith('/') ? clean : `/${clean}`
}

export const ADMIN_BASE = normalizeBase(import.meta.env.VITE_ADMIN_PATH)
export const ADMIN_HOME = `${ADMIN_BASE}/reservaciones`
export const ADMIN_LOGIN = `${ADMIN_BASE}/login`
export const adminReservationPath = (id: string) => `${ADMIN_BASE}/reservaciones/${id}`

export const ADMIN_SITE = `${ADMIN_BASE}/inicio`

export const ADMIN_DESTINATIONS = `${ADMIN_BASE}/destinos`
export const ADMIN_DESTINATION_NEW = `${ADMIN_DESTINATIONS}/nuevo`
export const adminDestinationPath = (id: string) => `${ADMIN_DESTINATIONS}/${id}`

export const ADMIN_VEHICLES = `${ADMIN_BASE}/vehiculos`
export const ADMIN_VEHICLE_NEW = `${ADMIN_VEHICLES}/nuevo`
export const adminVehiclePath = (id: string) => `${ADMIN_VEHICLES}/${id}`
