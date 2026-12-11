import { bookingShape, type BookingFormValues } from './booking.schema'

/** Borrador en sessionStorage para no perder datos al recargar la página */
export interface BookingDraft {
  values: BookingFormValues
  step: number
  maxReached: number
}

const key = (slug: string) => `booking-draft:v5:${slug}`

export function loadDraft(slug: string): BookingDraft | null {
  try {
    const raw = sessionStorage.getItem(key(slug))
    if (!raw) return null
    const parsed = JSON.parse(raw) as BookingDraft
    // Sólo se valida la forma (tipos), no las reglas de negocio
    return bookingShape.safeParse(parsed.values).success ? parsed : null
  } catch {
    return null
  }
}

export function saveDraft(slug: string, draft: BookingDraft) {
  try {
    sessionStorage.setItem(key(slug), JSON.stringify(draft))
  } catch {
    /* almacenamiento no disponible */
  }
}

export function clearDraft(slug: string) {
  try {
    sessionStorage.removeItem(key(slug))
  } catch {
    /* almacenamiento no disponible */
  }
}
