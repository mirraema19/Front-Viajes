import { createBrowserRouter } from 'react-router-dom'
import { PublicLayout } from '@/components/layout/PublicLayout'
import { AboutPage } from '@/features/public/about/AboutPage'
import { HomePage } from '@/features/public/home/HomePage'
import { NotFoundPage } from '@/features/public/not-found/NotFoundPage'
import { ADMIN_BASE } from '@/features/admin/admin-paths'
import { AdminEntry, BookingPage } from './lazy-pages'

export const router = createBrowserRouter([
  // ─── Panel público (cliente) ───
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'sobre-nosotros', element: <AboutPage /> },
      { path: 'reservar/:slug', element: <BookingPage /> },
      { path: '404', element: <NotFoundPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  // ─── Panel administrador en una ruta difícil de adivinar (ver features/admin/admin-paths.ts).
  //     "/admin" no existe: muestra la página 404 del sitio público. ───
  { path: `${ADMIN_BASE}/*`, element: <AdminEntry /> },
])
