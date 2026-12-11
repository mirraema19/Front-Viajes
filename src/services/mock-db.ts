import { destinationsSeed } from '@/data/destinations'
import { createSeedReservations } from '@/data/reservations.mock'
import { siteSettingsSeed } from '@/data/site-settings'
import { vehiclesSeed } from '@/data/vehicles'
import type { Destination, Reservation, SiteSettings, Vehicle } from '@/types'

/**
 * "Base de datos" mock en localStorage, compartida por el sitio público y el panel.
 * Se elimina cuando exista el backend (los servicios llamarán a la API).
 */

/** No hay espacio en el almacenamiento del navegador (normalmente por imágenes grandes) */
export class StorageFullError extends Error {
  constructor() {
    super('storage-full')
  }
}

/* ───────────── Avisos de cambios (actualización en vivo) ─────────────
 * Cuando una tabla cambia (en esta pestaña o en otra, p. ej. el panel abierto
 * en otra pestaña), se avisa a las pantallas suscritas para que recarguen.
 * Con backend esto se reemplaza por re-consultar la API (o WebSockets).
 */
export type TableName = 'reservations' | 'destinations' | 'vehicles' | 'settings'
type Listener = (table: TableName) => void
const listeners = new Set<Listener>()

export function subscribeToTables(tables: TableName[], callback: () => void): () => void {
  const listener: Listener = (table) => {
    if (tables.includes(table)) callback()
  }
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const emit = (table: TableName) => listeners.forEach((l) => l(table))

function createTable<T extends { id: string }>(name: TableName, key: string, seed: () => T[]) {
  let cache: T[] | null = null

  // Otra pestaña modificó el localStorage: se descarta la copia en memoria y se avisa
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (event) => {
      if (event.key === key || event.key === null) {
        cache = null
        emit(name)
      }
    })
  }

  const read = (): T[] => {
    if (cache) return cache
    try {
      const raw = localStorage.getItem(key)
      if (raw) {
        cache = JSON.parse(raw) as T[]
        return cache
      }
    } catch {
      /* almacenamiento no disponible o dato corrupto: se usa la semilla */
    }
    cache = seed()
    persist(cache)
    return cache
  }

  /** Guarda; si no cabe, lanza StorageFullError y NO modifica la caché */
  const persist = (next: T[]) => {
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch (error) {
      if (error instanceof DOMException && /quota/i.test(error.name)) throw new StorageFullError()
      /* otros errores (modo privado, etc.): se trabaja sólo en memoria */
    }
  }

  const commit = (next: T[]) => {
    persist(next)
    cache = next
    // Avisa a las pantallas de esta pestaña (el evento "storage" sólo llega a las demás)
    queueMicrotask(() => emit(name))
  }

  return {
    all: (): T[] => [...read()],
    get: (id: string): T | null => read().find((r) => r.id === id) ?? null,
    insert(item: T) {
      commit([item, ...read()])
      return item
    },
    update(id: string, patch: Partial<T>): T | null {
      const list = read()
      const current = list.find((r) => r.id === id)
      if (!current) return null
      const updated = { ...current, ...patch, id, updatedAt: new Date().toISOString() } as T
      commit(list.map((r) => (r.id === id ? updated : r)))
      return updated
    },
    remove(id: string): boolean {
      const list = read()
      if (!list.some((r) => r.id === id)) return false
      commit(list.filter((r) => r.id !== id))
      return true
    },
  }
}

export const reservationsTable = createTable<Reservation>('reservations', 'mock-db:reservations:v3', () => createSeedReservations())
export const destinationsTable = createTable<Destination>('destinations', 'mock-db:destinations:v2', () =>
  structuredClone(destinationsSeed),
)
export const vehiclesTable = createTable<Vehicle>('vehicles', 'mock-db:vehicles:v2', () => structuredClone(vehiclesSeed))
/** Configuración del sitio: una sola fila con id "site" */
export const settingsTable = createTable<SiteSettings>('settings', 'mock-db:settings:v1', () => [structuredClone(siteSettingsSeed)])
