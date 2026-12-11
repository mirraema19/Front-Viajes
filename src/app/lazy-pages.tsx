import { lazy, Suspense } from 'react'
import { useTranslation } from 'react-i18next'
import { PageLoader } from '@/components/ui/Spinner'

// Páginas que se cargan bajo demanda (code splitting)
export const BookingPage = lazy(() => import('@/features/public/booking/BookingPage'))

const AdminApp = lazy(() => import('@/features/admin/AdminApp'))

/** Panel administrador completo en su propio bundle */
export function AdminEntry() {
  const { t } = useTranslation()
  return (
    <Suspense fallback={<PageLoader label={t('common.loading')} />}>
      <AdminApp />
    </Suspense>
  )
}
