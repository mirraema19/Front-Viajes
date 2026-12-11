import { Car, MapPin } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { useLang } from '@/hooks/useLang'
import { cn } from '@/lib/cn'
import { formatPrice } from '@/lib/format'
import { destinationFromPrice } from '@/lib/pricing'
import type { Destination } from '@/types'
import { IMAGE_WIDTH, optimizedImage } from '@/lib/image-url'

export function QuoteBar({ destinations }: { destinations: Destination[] }) {
  const { t } = useTranslation()
  const { lang, l } = useLang()
  const [slug, setSlug] = useState('')
  const [result, setResult] = useState<Destination | null>(null)
  const [error, setError] = useState(false)
  const [shakeKey, setShakeKey] = useState(0)
  const resultPrice = result ? destinationFromPrice(result) : null

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const found = destinations.find((d) => d.slug === slug) ?? null
    setResult(found)
    setError(!found)
    if (!found) setShakeKey((k) => k + 1)
  }

  return (
    <div className="relative z-10 mx-auto -mt-16 max-w-6xl px-4 sm:-mt-20 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-3xl border border-tint-line bg-tint/95 p-5 shadow-card backdrop-blur sm:p-6"
      >
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-6">
          <div className="flex items-center gap-3 lg:pr-6 lg:border-r lg:border-tint-line">
            <Car size={40} strokeWidth={1.5} className="shrink-0 text-icon" aria-hidden />
            <h2 className="text-2xl font-semibold sm:text-[1.75rem] lg:whitespace-nowrap">{t('home.quote.title')}</h2>
          </div>

          <div key={shakeKey} className={cn('min-w-0 flex-1', shakeKey > 0 && 'animate-shake')}>
            <label htmlFor="quote-destination" className="sr-only">
              {t('home.quote.label')}
            </label>
            <Select
              id="quote-destination"
              icon={MapPin}
              value={slug}
              invalid={error}
              placeholder={t('home.quote.placeholder')}
              onChange={(e) => {
                setSlug(e.target.value)
                setError(false)
              }}
              options={destinations.map((d) => ({ value: d.slug, label: l(d.name) }))}
              className="h-12 rounded-full"
            />
          </div>

          <Button type="submit" size="lg" arrow className="h-12 w-full px-7 text-base lg:w-auto">
            {t('home.quote.submit')}
          </Button>
        </form>

        <AnimatePresence initial={false} mode="popLayout">
          {error && (
            <motion.p
              key="error"
              role="alert"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="pt-3 text-sm font-medium text-danger"
            >
              {t('home.quote.required')}
            </motion.p>
          )}
        </AnimatePresence>

        <AnimatePresence initial={false}>
          {result && (
            <motion.div
              key={result.slug}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
              aria-live="polite"
            >
              <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-line bg-field p-4 sm:flex-row sm:items-center">
                <img src={optimizedImage(result.image, IMAGE_WIDTH.thumb * 2)} alt="" className="aspect-[16/9] w-full rounded-xl object-cover sm:w-36" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-ink-soft">{t('home.quote.result', { name: l(result.name) })}</p>
                  {resultPrice === null ? (
                    <>
                      <p className="text-2xl font-bold">{t('common.toQuote')}</p>
                      <p className="text-xs text-ink-soft">{t('home.quote.toQuoteNote')}</p>
                    </>
                  ) : (
                    <>
                      <p className="text-2xl font-bold">
                        <span className="mr-1.5 text-base font-normal text-ink-soft">{t('common.from')}</span>
                        {formatPrice(resultPrice, lang)}
                      </p>
                      <p className="text-xs text-ink-soft">{t('home.quote.oneWay')}</p>
                    </>
                  )}
                </div>
                <ButtonLink to={`/reservar/${result.slug}`} arrow className="w-full sm:w-auto">
                  {t('common.book')}
                </ButtonLink>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
