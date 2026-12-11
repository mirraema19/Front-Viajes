import { MapPin } from 'lucide-react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Button, ButtonLink } from '@/components/ui/Button'
import { useLang } from '@/hooks/useLang'
import { formatPrice } from '@/lib/format'
import { destinationFromPrice } from '@/lib/pricing'
import type { Destination } from '@/types'
import { SectionHeading } from './SectionHeading'
import { IMAGE_WIDTH, optimizedImage } from '@/lib/image-url'

interface DestinationsProps {
  destinations?: Destination[]
  loading: boolean
  error: boolean
  onRetry: () => void
}

export function Destinations({ destinations, loading, error, onRetry }: DestinationsProps) {
  const { t } = useTranslation()

  return (
    <section id="destinos" aria-labelledby="destinos-title" className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 sm:pt-20 lg:px-8">
      <SectionHeading id="destinos-title" title={t('home.destinations.title')} subtitle={t('home.destinations.subtitle')} />

      {error ? (
        <div className="rounded-2xl border border-line bg-surface p-8 text-center">
          <p className="mb-4 text-ink-soft">{t('common.error')}</p>
          <Button variant="outline" onClick={onRetry}>
            {t('common.retry')}
          </Button>
        </div>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {loading || !destinations
            ? Array.from({ length: 6 }).map((_, i) => <DestinationSkeleton key={i} />)
            : destinations.map((d, i) => <DestinationCard key={d.id} destination={d} index={i} />)}
        </ul>
      )}
    </section>
  )
}

function DestinationCard({ destination, index }: { destination: Destination; index: number }) {
  const { t } = useTranslation()
  const { lang, l } = useLang()
  const name = l(destination.name)
  const fromPrice = destinationFromPrice(destination)

  return (
    <motion.li
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.55, delay: (index % 3) * 0.09, ease: [0.22, 1, 0.36, 1] }}
      className="group overflow-hidden rounded-2xl border border-tint-line/70 bg-tint shadow-soft transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1.5 hover:shadow-lift"
    >
      <div className="aspect-[12/5] overflow-hidden">
        <img
          src={optimizedImage(destination.image, IMAGE_WIDTH.card)}
          alt={name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
      </div>
      <div className="px-4 pt-3 pb-4 sm:px-5">
        <h3 className="flex items-center gap-2 text-xl font-semibold">
          <MapPin size={22} className="shrink-0 fill-icon/15 text-icon" aria-hidden />
          {name}
        </h3>
        <div className="mt-2 flex items-center justify-between gap-3">
          <p className="text-[0.95rem] text-ink">
            {fromPrice === null ? (
              <strong className="font-semibold">{t('common.toQuote')}</strong>
            ) : (
              <>
                {t('common.from')} <strong className="font-semibold">{formatPrice(fromPrice, lang)}</strong>
              </>
            )}
          </p>
          <ButtonLink
            to={`/reservar/${destination.slug}`}
            size="sm"
            arrow
            aria-label={t('home.destinations.bookAria', { name })}
          >
            {t('common.book')}
          </ButtonLink>
        </div>
      </div>
    </motion.li>
  )
}

function DestinationSkeleton() {
  return (
    <li aria-hidden className="overflow-hidden rounded-2xl border border-tint-line/70 bg-tint">
      <div className="aspect-[12/5] animate-pulse bg-surface-head" />
      <div className="space-y-3 p-5">
        <div className="h-5 w-2/3 animate-pulse rounded bg-surface-head" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-surface-head" />
      </div>
    </li>
  )
}
