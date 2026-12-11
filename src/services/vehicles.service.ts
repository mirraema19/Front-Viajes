import { resolveImage } from '@/assets/images'
import type { Vehicle, VehicleInput } from '@/types'
import { mockDelay } from './http'
import { vehiclesTable } from './mock-db'

/** Siempre de menor a mayor capacidad (la lógica de la reserva depende de este orden) */
const byCapacity = (a: Vehicle, b: Vehicle) => a.maxPassengers - b.maxPassengers || a.maxLuggage - b.maxLuggage

/* ───────────── Sitio público ───────────── */

// TODO(API): GET /vehicles  (sólo activos)
export function getVehicles(): Promise<Vehicle[]> {
  const list = vehiclesTable
    .all()
    .filter((v) => v.active)
    .sort(byCapacity)
    .map((v) => ({ ...v, image: resolveImage(v.image) }))
  return mockDelay(list)
}

/* ───────────── Panel administrador ───────────── */

// TODO(API): GET /admin/vehicles
export function listAllVehicles(): Promise<Vehicle[]> {
  return mockDelay(vehiclesTable.all().sort(byCapacity), 200)
}

// TODO(API): GET /admin/vehicles/:id
export function getVehicleById(id: string): Promise<Vehicle | null> {
  return mockDelay(vehiclesTable.get(id), 150)
}

// TODO(API): POST /admin/vehicles
export async function createVehicle(input: VehicleInput): Promise<Vehicle> {
  const vehicle: Vehicle = { ...input, id: `veh-${Date.now().toString(36)}`, updatedAt: new Date().toISOString() }
  vehiclesTable.insert(vehicle) // puede lanzar StorageFullError
  return mockDelay(vehicle, 500)
}

// TODO(API): PUT /admin/vehicles/:id
export async function updateVehicle(id: string, input: VehicleInput): Promise<Vehicle> {
  const updated = vehiclesTable.update(id, input)
  if (!updated) throw new Error('Vehicle not found')
  return mockDelay(updated, 500)
}

// TODO(API): PATCH /admin/vehicles/:id { active }
export async function setVehicleActive(id: string, active: boolean): Promise<Vehicle> {
  const updated = vehiclesTable.update(id, { active })
  if (!updated) throw new Error('Vehicle not found')
  return mockDelay(updated, 250)
}

// TODO(API): DELETE /admin/vehicles/:id
export async function deleteVehicle(id: string): Promise<void> {
  vehiclesTable.remove(id)
  await mockDelay(null, 400)
}
