import { ChevronUp } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Modal } from '@/components/ui/Modal'
import { useLang } from '@/hooks/useLang'
import { formatPriceOr } from '@/lib/format'
import type { Destination, Vehicle } from '@/types'
import { estimatePrice } from '../booking.utils'
import { BookingSummary, type SummaryValues } from './BookingSummary'
import { IMAGE_WIDTH, optimizedImage } from '@/lib/image-url'

/** Barra inferior fija (tablet y móvil) que abre el resumen en un bottom-sheet */
export function MobileSummaryBar({
  destination,
  vehicles,
  values,
}: {
  destination: Destination
  vehicles: Vehicle[]
  values: SummaryValues
}) {
  const { t } = useTranslation()
  const { lang, l } = useLang()
  const [open, setOpen] = useState(false)
  const price = estimatePrice(destination, values)

  return (
    <>
      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        transition={{ delay: 0.4, type: 'spring', damping: 26, stiffness: 260 }}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-12px_rgb(0_0_0/0.25)] backdrop-blur-lg lg:hidden"
      >
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          <img src={optimizedImage(destination.image, IMAGE_WIDTH.thumb)} alt="" className="size-12 shrink-0 rounded-xl object-cover" />
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate font-semibold">{l(destination.name)}</p>
            <p className="text-sm text-ink-soft">
              {price !== null && <>{t('common.from')} </>}
              <strong className="text-ink">{formatPriceOr(price, lang, t('common.toQuoteShort'))}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border-2 border-ink/70 px-4 text-sm font-semibold transition-colors hover:bg-ink hover:text-bg"
          >
            {t('booking.summary.view')}
            <ChevronUp size={16} />
          </button>
        </div>
      </motion.div>

      <Modal open={open} onClose={() => setOpen(false)} title={t('booking.summary.title')} variant="sheet">
        <BookingSummary destination={destination} vehicles={vehicles} values={values} compact />
      </Modal>
    </>
  )
}
