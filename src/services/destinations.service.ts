import { resolveImage } from '@/assets/images'
import type { Destination, DestinationInput } from '@/types'
import { mockDelay } from './http'
import { destinationsTable } from './mock-db'

const withImage = (d: Destination): Destination => ({ ...d, image: resolveImage(d.image) })

/* ───────────── Sitio público ───────────── */

// TODO(API): GET /destinations  (sólo activos)
export function getDestinations(): Promise<Destination[]> {
  return mockDelay(destinationsTable.all().filter((d) => d.active).map(withImage))
}

// TODO(API): GET /destinations/:slug
export function getDestinationBySlug(slug: string): Promise<Destination | null> {
  const found = destinationsTable.all().find((d) => d.slug === slug && d.active)
  return mockDelay(found ? withImage(found) : null)
}

/* ───────────── Panel administrador ─────────────
 * Devuelven la referencia de imagen tal como está guardada; la UI usa resolveImage().
 */

// TODO(API): GET /admin/destinations
export function listAllDestinations(): Promise<Destination[]> {
  return mockDelay(destinationsTable.all(), 200)
}

// TODO(API): GET /admin/destinations/:id
export function getDestinationById(id: string): Promise<Destination | null> {
  return mockDelay(destinationsTable.get(id), 150)
}

export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
}

function uniqueSlug(base: string, ignoreId?: string): string {
  const taken = new Set(destinationsTable.all().filter((d) => d.id !== ignoreId).map((d) => d.slug))
  const root = base || 'destino'
  let slug = root
  for (let n = 2; taken.has(slug); n++) slug = `${root}-${n}`
  return slug
}

// TODO(API): POST /admin/destinations
export async function createDestination(input: DestinationInput): Promise<Destination> {
  const destination: Destination = {
    ...input,
    id: `dst-${Date.now().toString(36)}`,
    slug: uniqueSlug(slugify(input.name.es)),
    updatedAt: new Date().toISOString(),
  }
  destinationsTable.insert(destination) // puede lanzar StorageFullError
  return mockDelay(destination, 500)
}

// TODO(API): PUT /admin/destinations/:id
export async function updateDestination(id: string, input: DestinationInput): Promise<Destination> {
  const updated = destinationsTable.update(id, input)
  if (!updated) throw new Error('Destination not found')
  return mockDelay(updated, 500)
}

// TODO(API): PATCH /admin/destinations/:id { active }
export async function setDestinationActive(id: string, active: boolean): Promise<Destination> {
  const updated = destinationsTable.update(id, { active })
  if (!updated) throw new Error('Destination not found')
  return mockDelay(updated, 250)
}

// TODO(API): DELETE /admin/destinations/:id
export async function deleteDestination(id: string): Promise<void> {
  destinationsTable.remove(id)
  await mockDelay(null, 400)
}
