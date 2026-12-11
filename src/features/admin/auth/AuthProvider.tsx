import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import * as authService from '@/services/auth.service'
import { setAuthToken } from '@/services/http'
import type { AuthSession } from '@/types'
import { AuthContext, type SignedOutReason } from './auth-context'
import { clearSession, loadSession, saveSession } from './session-storage'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(loadSession)
  const [signedOutReason, setSignedOutReason] = useState<SignedOutReason>(null)

  // El token viaja en las peticiones al backend (ej. subir imágenes a Cloudinary)
  useEffect(() => {
    setAuthToken(session?.token ?? null)
  }, [session])

  // Cierra la sesión automáticamente cuando expira el token
  useEffect(() => {
    if (!session) return
    const ms = new Date(session.expiresAt).getTime() - Date.now()
    const timer = window.setTimeout(() => {
      clearSession()
      setSignedOutReason('expired')
      setSession(null)
    }, Math.max(ms, 0))
    return () => window.clearTimeout(timer)
  }, [session])

  const login = useCallback(async (email: string, password: string, remember: boolean) => {
    const next = await authService.login(email, password)
    saveSession(next, remember)
    setSignedOutReason(null)
    setSession(next)
  }, [])

  const logout = useCallback(async () => {
    await authService.logout()
    clearSession()
    setSignedOutReason('logout')
    setSession(null)
  }, [])

  const value = useMemo(() => ({ session, signedOutReason, login, logout }), [session, signedOutReason, login, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
