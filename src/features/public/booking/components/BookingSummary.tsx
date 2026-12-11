import { Car, Check, MapPin, Repeat, Users } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { WaveDivider } from '@/components/icons'
import { useLang } from '@/hooks/useLang'
import { formatPrice } from '@/lib/format'
import { vehicleLabel } from '@/lib/reservation'
import type { Destination, Vehicle } from '@/types'
import type { BookingFormValues } from '../booking.schema'
import { estimatePrice } from '../booking.utils'
import { IMAGE_WIDTH, optimizedImage } from '@/lib/image-url'

export type SummaryValues = Pick<
  BookingFormValues,
  'transferType' | 'arrivalDate' | 'departureDate' | 'passengers' | 'vehicle' | 'zone' | 'arrivalAirport' | 'departureAirport'
>

interface BookingSummaryProps {
  destination: Destination
  vehicles: Vehicle[]
  values: SummaryValues
  /** Oculta la imagen (en el bottom-sheet móvil) */
  compact?: boolean
}

export function BookingSummary({ destination, vehicles, values, compact }: BookingSummaryProps) {
  const { t } = useTranslation()
  const { lang, l } = useLang()
  const pending = t('booking.summary.pending')
  const type = values.transferType
  const price = estimatePrice(destination, values)
  // Resumen breve: zona y fechas se revisan en el paso 4 (Revisión)
  const rows = [
    { icon: Repeat, label: t('booking.summary.type'), value: t(`transfer.${type}`) },
    { icon: Users, label: t('booking.summary.passengers'), value: values.passengers || pending },
    {
      icon: Car,
      label: t('booking.summary.vehicle'),
      value: vehicleLabel(vehicles.find((v) => v.id === values.vehicle), lang, pending),
    },
  ].filter(Boolean) as Array<{ icon: typeof Car; label: string; value: string }>

  const includes = ['include1', 'include2', 'include3', 'include4'] as const

  return (
    <div className="overflow-hidden rounded-3xl border border-line/70 bg-surface shadow-card">
      {!compact && (
        <div className="p-3 pb-0">
          <img src={optimizedImage(destination.image, IMAGE_WIDTH.summary)} alt={l(destination.name)} className="aspect-[16/10] w-full rounded-2xl object-cover" />
        </div>
      )}
      <div className="p-5">
        <h2 className="flex items-center gap-2 text-2xl font-bold">
          <MapPin size={26} className="shrink-0 text-icon" aria-hidden />
          {l(destination.name)}
        </h2>
        <p className="mt-2 text-[0.98rem] leading-snug">{t('booking.summary.tagline')}</p>
        <WaveDivider className="my-4 w-20 text-icon" />

        <dl className="space-y-2 text-sm">
          {rows.map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-3">
              <dt className="flex items-center gap-2 text-ink-soft">
                <row.icon size={16} className="text-icon" aria-hidden />
                {row.label}
              </dt>
              <AnimatePresence mode="wait" initial={false}>
                <motion.dd
                  key={row.value}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18 }}
                  className="text-right font-semibold"
                >
                  {row.value}
                </motion.dd>
              </AnimatePresence>
            </div>
          ))}
        </dl>

        <div className="mt-4 rounded-2xl border border-line bg-field px-4 py-3">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-sm text-ink-soft">{t('booking.summary.estimated')}</span>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={String(price)}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="text-xl font-bold"
              >
                {price === null ? (
                  t('common.toQuoteShort')
                ) : (
                  <>
                    <span className="mr-1 text-sm font-normal text-ink-soft">{t('common.from')}</span>
                    {formatPrice(price, lang)}
                  </>
                )}
              </motion.span>
            </AnimatePresence>
          </div>
          <p className="mt-1 text-xs text-ink-soft">
            {price === null ? t('booking.summary.toQuoteNote') : t('booking.summary.estimatedNote')}
          </p>
        </div>

        <div className="mt-5 rounded-2xl bg-surface-head/80 px-4 py-2.5">
          <h3 className="text-lg font-semibold">{t('booking.summary.includes')}</h3>
        </div>
        <ul className="mt-3 space-y-2.5 px-1">
          {includes.map((key) => (
            <li key={key} className="flex items-center gap-3 text-[0.95rem]">
              <Check size={18} strokeWidth={2.6} className="shrink-0 text-brand" aria-hidden />
              {t(`booking.summary.${key}`)}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
