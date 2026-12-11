import type { AdminUser, AuthSession } from '@/types'
import { mockDelay } from './http'

/**
 * Autenticación MOCK. Cuando exista el backend:
 *  - login → POST /auth/login (devuelve token JWT y usuario)
 *  - logout → POST /auth/logout
 * y se eliminan DEMO_CREDENTIALS.
 */
export const DEMO_CREDENTIALS = {
  email: 'admin@hpetransfers.com',
  password: 'Admin123*',
}

const DEMO_USER: AdminUser = {
  id: 'usr-admin-1',
  name: 'Administrador',
  email: DEMO_CREDENTIALS.email,
  role: 'admin',
}

const SESSION_HOURS = 8

export class AuthError extends Error {
  constructor(public code: 'invalid-credentials') {
    super(code)
  }
}

export async function login(email: string, password: string): Promise<AuthSession> {
  await mockDelay(null, 800)
  const valid = email.trim().toLowerCase() === DEMO_CREDENTIALS.email && password === DEMO_CREDENTIALS.password
  if (!valid) throw new AuthError('invalid-credentials')
  const expiresAt = new Date(Date.now() + SESSION_HOURS * 60 * 60 * 1000).toISOString()
  return { token: `mock-token.${btoa(`${DEMO_USER.id}:${expiresAt}`)}`, user: DEMO_USER, expiresAt }
}

export async function logout(): Promise<void> {
  await mockDelay(null, 150)
}
