import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { ADMIN_BASE, ADMIN_HOME, ADMIN_LOGIN } from '../admin-paths'
import { useAuth } from './auth-context'

/** Sólo usuarios autenticados. Si no hay sesión, manda al login y recuerda a dónde iba. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { session } = useAuth()
  const location = useLocation()
  if (!session) return <Navigate to={ADMIN_LOGIN} replace state={{ from: location.pathname + location.search }} />
  return children
}

/** Sólo visitantes sin sesión (el login). Si ya hay sesión, entra directo al panel. */
export function GuestOnly({ children }: { children: ReactNode }) {
  const { session } = useAuth()
  const location = useLocation()
  if (session) {
    const from = (location.state as { from?: string } | null)?.from
    return <Navigate to={from?.startsWith(`${ADMIN_BASE}/`) ? from : ADMIN_HOME} replace />
  }
  return children
}
