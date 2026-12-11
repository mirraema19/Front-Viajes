import { createContext, useContext } from 'react'
import type { AuthSession } from '@/types'

/** Motivo por el que no hay sesión (para mostrar un aviso en el login) */
export type SignedOutReason = 'expired' | 'logout' | null

export interface AuthContextValue {
  session: AuthSession | null
  signedOutReason: SignedOutReason
  login: (email: string, password: string, remember: boolean) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return ctx
}
