import { useAsync } from '@/hooks/useAsync'
import { useLiveData } from '@/hooks/useLiveData'
import { getDestinations } from '@/services/destinations.service'
import { getSiteSettings } from '@/services/settings.service'
import { useLang } from '@/hooks/useLang'
import { destinationFromPrice } from '@/lib/pricing'
import { getVehicles } from '@/services/vehicles.service'
import { CustomQuoteBanner } from './components/CustomQuoteBanner'
import { Destinations } from './components/Destinations'
import { Fleet } from './components/Fleet'
import { Hero, type HeroPromo } from './components/Hero'
import { QuoteBar } from './components/QuoteBar'

export function HomePage() {
  const destinations = useAsync('destinations', getDestinations)
  const vehicles = useAsync('vehicles', getVehicles)
  const settings = useAsync('site-settings', getSiteSettings)

  // Se actualiza en vivo cuando el panel administrador cambia destinos, vehículos o la portada
  useLiveData(['destinations'], destinations.reload)
  useLiveData(['vehicles'], vehicles.reload)
  useLiveData(['settings'], settings.reload)

  // staleData: mientras recarga se siguen mostrando los datos anteriores (sin parpadeo)
  const destinationList = destinations.staleData
  const vehicleList = vehicles.staleData

  // Promoción del Hero: el destino con el precio más bajo (hoy "Bahías de Huatulco desde $735")
  const { l } = useLang()
  const promo = (destinationList ?? []).reduce<HeroPromo | undefined>((best, d) => {
    const price = destinationFromPrice(d)
    if (price === null || (best && best.price <= price)) return best
    return { name: l(d.name), slug: d.slug, price }
  }, undefined)

  return (
    <>
      <Hero imageSrc={settings.staleData?.heroImage} promo={promo} />
      <QuoteBar destinations={destinationList ?? []} />
      <Destinations
        destinations={destinationList}
        loading={!destinationList}
        error={!!destinations.error && !destinationList}
        onRetry={destinations.reload}
      />
      <CustomQuoteBanner />
      <Fleet vehicles={vehicleList} loading={!vehicleList} />
    </>
  )
}
