import { ApiError, apiFetch, isApiConfigured, mockDelay } from './http'

/**
 * Subida de imágenes del panel (destinos, vehículos, portada).
 *
 * - Con backend (VITE_API_URL definido): el archivo se envía a POST /admin/uploads y el backend
 *   lo sube a Cloudinary (con su API Secret, que nunca va en el frontend). Responde la URL.
 * - Sin backend (modo mock): se usa la misma imagen como data URL guardada en el navegador.
 *
 * Ver backend.md §10.
 */
export type UploadFolder = 'destinations' | 'vehicles' | 'site'

export interface UploadResult {
  /** URL pública (https://res.cloudinary.com/...) o data URL en modo mock */
  url: string
  /** Identificador en Cloudinary (null en modo mock) */
  publicId: string | null
}

export type UploadErrorCode = 'too-large' | 'unauthorized' | 'network' | 'failed'

export class UploadError extends Error {
  constructor(public code: UploadErrorCode) {
    super(code)
  }
}

/** Convierte el data URL (ya optimizado en el navegador) a archivo para enviarlo */
async function dataUrlToFile(dataUrl: string, name: string): Promise<File> {
  const blob = await (await fetch(dataUrl)).blob()
  const ext = blob.type.split('/')[1] ?? 'jpg'
  return new File([blob], `${name}.${ext}`, { type: blob.type })
}

// API: POST /admin/uploads (multipart/form-data: file, folder) → { url, publicId }
export async function uploadImage(dataUrl: string, folder: UploadFolder): Promise<UploadResult> {
  if (!isApiConfigured) return mockDelay({ url: dataUrl, publicId: null }, 200)

  const form = new FormData()
  form.append('file', await dataUrlToFile(dataUrl, `${folder}-${Date.now()}`))
  form.append('folder', folder)
  try {
    return await apiFetch<UploadResult>('/admin/uploads', { method: 'POST', body: form })
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 413) throw new UploadError('too-large')
      if (error.status === 401 || error.status === 403) throw new UploadError('unauthorized')
      if (error.status === 0) throw new UploadError('network')
    }
    throw new UploadError('failed')
  }
}
