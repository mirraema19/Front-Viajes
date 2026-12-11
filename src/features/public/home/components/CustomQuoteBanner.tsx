import { Tag } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'

// El formulario (zod, react-hook-form, calendario) se descarga sólo al abrirlo
const CustomQuoteModal = lazy(() => import('./CustomQuoteModal').then((m) => ({ default: m.CustomQuoteModal })))

export function CustomQuoteBanner() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [requested, setRequested] = useState(false)

  return (
    <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 sm:pt-14 lg:px-8">
      <Reveal className="flex flex-col items-start gap-5 rounded-3xl border border-tint-line bg-tint p-6 shadow-card sm:p-7 md:flex-row md:items-center md:gap-8">
        <div className="flex items-center gap-6 md:border-r md:border-tint-line md:pr-8">
          <Tag size={56} strokeWidth={1.4} className="-rotate-12 text-icon" aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-semibold sm:text-[1.7rem]">{t('home.custom.title')}</h2>
          <p className="mt-1.5 max-w-xl text-[0.95rem] leading-snug text-ink-soft">{t('home.custom.text')}</p>
        </div>
        <Button
          size="lg"
          arrow
          onClick={() => {
            setRequested(true)
            setOpen(true)
          }}
          className="h-12 w-full px-7 text-base md:w-auto"
        >
          {t('home.custom.cta')}
        </Button>
      </Reveal>
      {requested && (
        <Suspense fallback={null}>
          <CustomQuoteModal open={open} onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </section>
  )
}
