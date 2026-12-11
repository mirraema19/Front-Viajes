import { ArrowRight, CalendarDays, Tag } from 'lucide-react'
import { AnimatePresence, motion, type Variants } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ButtonLink } from '@/components/ui/Button'
import { useLang } from '@/hooks/useLang'
import { formatPrice } from '@/lib/format'
import { IMAGE_WIDTH, optimizedImage } from '@/lib/image-url'

/** Destino en promoción (el más económico), ej. "Bahías de Huatulco desde $735 MXN" */
export interface HeroPromo {
  name: string
  slug: string
  price: number
}

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.14, delayChildren: 0.15 } },
}
const item: Variants = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
}

/** `imageSrc` viene de la configuración del sitio (editable en el panel: Página de inicio) */
export function Hero({ imageSrc, promo }: { imageSrc?: string; promo?: HeroPromo }) {
  const { t } = useTranslation()
  const { lang } = useLang()

  return (
    <section className="relative isolate overflow-hidden">
      {/* Imagen con efecto Ken Burns; al cambiarla desde el panel hace un fundido */}
      <div className="absolute inset-0 -z-20 overflow-hidden bg-surface-head">
        <AnimatePresence initial={false}>
          {imageSrc && (
            <motion.img
              key={imageSrc}
              src={optimizedImage(imageSrc, IMAGE_WIDTH.hero)}
              alt={t('home.hero.imageAlt')}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              className="absolute inset-0 h-full w-full animate-ken-burns object-cover object-[70%_center]"
              fetchPriority="high"
            />
          )}
        </AnimatePresence>
      </div>
      {/* Degradado crema para legibilidad del texto */}
      <div
        aria-hidden
        // Degradado suave: sólo aclara la zona del texto y deja ver la foto
        className="absolute inset-0 -z-10 bg-gradient-to-b from-bg/75 via-bg/35 to-transparent md:bg-gradient-to-r md:from-bg/80 md:from-0% md:via-bg/25 md:via-45% md:to-transparent md:to-70%"
      />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-16 bg-gradient-to-t from-bg/40 to-transparent" />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="mx-auto max-w-7xl px-4 pt-14 pb-28 sm:px-6 sm:pt-20 sm:pb-36 lg:px-8 lg:pt-24 lg:pb-40"
      >
        {/* Frase promocional: el precio sale de las tarifas reales (panel → Destinos) */}
        {promo && (
          <motion.div variants={item} className="mb-5">
            <Link
              to={`/reservar/${promo.slug}`}
              aria-label={`${promo.name} ${t('home.hero.promoFrom')} ${formatPrice(promo.price, lang)} · ${t('home.hero.promoNote')} · ${t('home.hero.promoCta')}`}
              className="group inline-flex max-w-full flex-wrap items-center gap-x-3 gap-y-1 rounded-3xl border-2 border-accent/70 bg-bg/85 py-1.5 pr-4 pl-1.5 shadow-card backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-accent hover:shadow-lift sm:rounded-full"
            >
              <span className="relative inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-sm font-bold text-on-accent">
                <span aria-hidden className="absolute -top-0.5 -right-0.5 flex size-3">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-60" />
                  <span className="relative inline-flex size-3 rounded-full bg-brand" />
                </span>
                <Tag size={14} strokeWidth={2.4} aria-hidden />
                {promo.name}
              </span>
              <span className="text-[0.95rem] text-ink">
                {t('home.hero.promoFrom')}{' '}
                <strong className="font-display text-xl font-extrabold text-brand sm:text-2xl">{formatPrice(promo.price, lang)}</strong>
              </span>
              <ArrowRight size={18} aria-hidden className="text-brand transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </motion.div>
        )}
        <motion.h1
          variants={item}
          className="max-w-xl text-[clamp(2.1rem,10vw,2.6rem)] leading-[1.04] font-bold tracking-tight text-balance text-ink sm:text-6xl lg:text-[4.25rem]"
        >
          {t('home.hero.title')}
        </motion.h1>
        <motion.p variants={item} className="mt-5 max-w-md text-lg leading-snug text-ink sm:text-xl">
          {t('home.hero.subtitle')}
        </motion.p>
        <motion.div variants={item} className="mt-8 flex flex-col gap-3 min-[420px]:flex-row min-[420px]:flex-wrap sm:gap-4">
          <ButtonLink
            to={{ hash: '#destinos' }}
            size="lg"
            icon={CalendarDays}
            arrow
            className="h-13 px-6 text-base sm:text-lg"
          >
            {t('home.hero.cta')}
          </ButtonLink>
          <ButtonLink
            to={{ hash: '#vehiculos' }}
            variant="outline"
            size="lg"
            className="h-13 border-ink/80 bg-bg/40 px-7 text-base backdrop-blur-sm sm:text-lg"
          >
            {t('home.hero.more')}
          </ButtonLink>
        </motion.div>
      </motion.div>
    </section>
  )
}
