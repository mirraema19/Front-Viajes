import type { AuthSession } from '@/types'

/**
 * "Mantener sesión iniciada" → localStorage (sobrevive al cerrar el navegador).
 * Sin marcar → sessionStorage (se borra al cerrar la pestaña).
 */
const KEY = 'admin-session'

function parse(raw: string | null): AuthSession | null {
  if (!raw) return null
  try {
    const session = JSON.parse(raw) as AuthSession
    if (!session?.token || !session.user || new Date(session.expiresAt).getTime() <= Date.now()) return null
    return session
  } catch {
    return null
  }
}

export function loadSession(): AuthSession | null {
  try {
    return parse(localStorage.getItem(KEY)) ?? parse(sessionStorage.getItem(KEY))
  } catch {
    return null
  }
}

export function saveSession(session: AuthSession, remember: boolean) {
  try {
    clearSession()
    ;(remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(session))
  } catch {
    /* almacenamiento no disponible */
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(KEY)
    sessionStorage.removeItem(KEY)
  } catch {
    /* almacenamiento no disponible */
  }
}
