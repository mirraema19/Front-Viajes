/**
 * Utilidades compartidas por los servicios.
 * Cuando exista el backend, los servicios usan `apiFetch` y dejan de usar `mockDelay`.
 */

/** URL del backend (VITE_API_URL en .env). Vacía = el sitio funciona con datos mock. */
export const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')
export const isApiConfigured = API_URL !== ''

export function mockDelay<T>(value: T, ms = 300): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms))
}

/* ───────────── Token del panel administrador ─────────────
 * AuthProvider lo actualiza al iniciar/cerrar sesión; apiFetch lo envía en
 * "Authorization: Bearer <token>" a las rutas /admin/*.
 */
let authToken: string | null = null

export function setAuthToken(token: string | null) {
  authToken = token
}

/** Error de la API con su código HTTP (ej. 401, 413) */
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
  ) {
    super(code)
  }
}

/** fetch al backend con la URL base, el token y manejo de errores */
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  if (authToken) headers.set('Authorization', `Bearer ${authToken}`)
  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, { ...init, headers })
  } catch {
    throw new ApiError(0, 'network_error')
  }

  if (!response.ok) {
    // Formato de error del backend: { error: { code, message } } (ver backend.md §1)
    const body = (await response.json().catch(() => null)) as { error?: { code?: string } } | null
    throw new ApiError(response.status, body?.error?.code ?? `http_${response.status}`)
  }
  return (response.status === 204 ? undefined : await response.json()) as T
}
