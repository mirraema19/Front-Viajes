import { useTranslation } from 'react-i18next'
import { Navigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { PageLoader } from '@/components/ui/Spinner'
import { useAsync } from '@/hooks/useAsync'
import { useLiveData } from '@/hooks/useLiveData'
import { getAirports } from '@/services/catalog.service'
import { getVehicles } from '@/services/vehicles.service'
import { getDestinationBySlug } from '@/services/destinations.service'
import { BookingHero } from './components/BookingHero'
import { BookingWizard } from './components/BookingWizard'

async function loadBookingData(slug: string) {
  const [destination, vehicles, airports] = await Promise.all([getDestinationBySlug(slug), getVehicles(), getAirports()])
  return { destination, vehicles, airports }
}

export default function BookingPage() {
  const { t } = useTranslation()
  const { slug = '' } = useParams()
  const { data: fresh, staleData, loading, error, reload } = useAsync(`booking:${slug}`, () => loadBookingData(slug))

  // En vivo: si el panel cambia el destino (precio, imagen, ocultarlo) o la flota, se actualiza.
  // Mientras recarga se mantiene lo anterior para no desmontar el formulario a medio llenar.
  useLiveData(['destinations', 'vehicles'], reload)
  const data = fresh ?? (staleData?.destination?.slug === slug ? staleData : undefined)

  if (loading && !data) return <PageLoader label={t('common.loading')} />

  if (error || !data) {
    return (
      <div className="grid min-h-[50vh] place-items-center gap-4 px-4 text-center">
        <div>
          <p className="mb-4 text-ink-soft">{t('common.error')}</p>
          <Button variant="outline" onClick={reload}>
            {t('common.retry')}
          </Button>
        </div>
      </div>
    )
  }

  if (!data.destination) return <Navigate to="/404" replace />

  return (
    <>
      <BookingHero destination={data.destination} />
      <BookingWizard key={slug} destination={data.destination} vehicles={data.vehicles} airports={data.airports} />
    </>
  )
}
