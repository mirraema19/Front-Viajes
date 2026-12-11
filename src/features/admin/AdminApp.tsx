import { useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { ToastProvider } from '@/components/ui/ToastProvider'
import { ADMIN_HOME } from './admin-paths'
import { AuthProvider } from './auth/AuthProvider'
import { GuestOnly, RequireAuth } from './auth/guards'
import { LoginPage } from './auth/LoginPage'
import { DestinationFormPage } from './destinations/DestinationFormPage'
import { DestinationsPage } from './destinations/DestinationsPage'
import { AdminLayout } from './layout/AdminLayout'
import { HomeSettingsPage } from './site/HomeSettingsPage'
import { VehicleFormPage } from './vehicles/VehicleFormPage'
import { VehiclesPage } from './vehicles/VehiclesPage'
import { ReservationDetailPage } from './reservations/ReservationDetailPage'
import { ReservationsPage } from './reservations/ReservationsPage'

/**
 * Panel administrador (se carga bajo demanda desde /admin/*).
 * Para agregar un módulo: crea su carpeta en features/admin, su ruta aquí
 * y su entrada en NAV_ITEMS (layout/SidebarContent.tsx).
 */
export default function AdminApp() {
  // El panel no debe indexarse en buscadores
  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    return () => meta.remove()
  }, [])

  return (
    <AuthProvider>
      <ToastProvider>
        <Routes>
          <Route
            path="login"
            element={
              <GuestOnly>
                <LoginPage />
              </GuestOnly>
            }
          />
          <Route
            element={
              <RequireAuth>
                <AdminLayout />
              </RequireAuth>
            }
          >
            <Route index element={<Navigate to={ADMIN_HOME} replace />} />
            <Route path="reservaciones" element={<ReservationsPage />} />
            <Route path="reservaciones/:id" element={<ReservationDetailPage />} />
            <Route path="inicio" element={<HomeSettingsPage />} />
            <Route path="destinos" element={<DestinationsPage />} />
            <Route path="destinos/nuevo" element={<DestinationFormPage />} />
            <Route path="destinos/:id" element={<DestinationFormPage />} />
            <Route path="vehiculos" element={<VehiclesPage />} />
            <Route path="vehiculos/nuevo" element={<VehicleFormPage />} />
            <Route path="vehiculos/:id" element={<VehicleFormPage />} />
            <Route path="*" element={<Navigate to={ADMIN_HOME} replace />} />
          </Route>
        </Routes>
      </ToastProvider>
    </AuthProvider>
  )
}
