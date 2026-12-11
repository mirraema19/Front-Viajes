import { Armchair, CalendarDays, Clock3, HeartHandshake, Languages, ShieldCheck, TreePalm, type LucideIcon } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { ButtonLink } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { useAsync } from '@/hooks/useAsync'
import { useLiveData } from '@/hooks/useLiveData'
import { getSiteSettings } from '@/services/settings.service'
import { IMAGE_WIDTH, optimizedImage } from '@/lib/image-url'

const VALUES: Array<{ key: string; icon: LucideIcon }> = [
  { key: 'safety', icon: ShieldCheck },
  { key: 'punctuality', icon: Clock3 },
  { key: 'comfort', icon: Armchair },
  { key: 'local', icon: TreePalm },
  { key: 'personal', icon: HeartHandshake },
  { key: 'bilingual', icon: Languages },
]

/** Página "Sobre nosotros" (/sobre-nosotros) */
export function AboutPage() {
  const { t } = useTranslation()
  // Misma imagen de portada que el Home (editable en el panel: Página de inicio)
  const settings = useAsync('site-settings', getSiteSettings)
  useLiveData(['settings'], settings.reload)
  const heroImage = settings.staleData?.heroImage

  return (
    <>
      {/* Portada */}
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-20 overflow-hidden bg-surface-head">
          <AnimatePresence initial={false}>
            {heroImage && (
              <motion.img
                key={heroImage}
                src={optimizedImage(heroImage, IMAGE_WIDTH.hero)}
                alt=""
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8 }}
                className="absolute inset-0 h-full w-full animate-ken-burns object-cover object-[70%_center]"
              />
            )}
          </AnimatePresence>
        </div>
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-gradient-to-r from-bg via-bg/80 to-bg/10 sm:via-bg/60 sm:to-transparent"
        />
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-[3.4rem]"
          >
            {t('home.about.title')}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="mt-3 max-w-md text-lg leading-snug sm:text-xl"
          >
            {t('home.about.subtitle')}
          </motion.p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 sm:pt-16 lg:px-8">
        {/* Quiénes somos */}
        <Reveal className="mx-auto mb-12 max-w-3xl rounded-3xl border border-tint-line bg-tint px-6 py-7 text-center shadow-soft sm:px-10">
          <p className="text-lg leading-relaxed text-ink sm:text-xl">{t('home.about.intro')}</p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-field px-4 py-1.5 text-sm font-semibold text-brand">
            <ShieldCheck size={16} /> {t('home.about.private')}
          </p>
        </Reveal>

        {/* Por qué elegirnos */}
        <Reveal className="mb-8 text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-[2.4rem]">{t('home.about.whyTitle')}</h2>
          <p className="mx-auto mt-2 max-w-2xl text-base sm:text-lg">{t('home.about.whyText')}</p>
        </Reveal>

        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {VALUES.map(({ key, icon: Icon }, i) => (
            <motion.li
              key={key}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.55, delay: (i % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="group rounded-2xl border border-tint-line/70 bg-tint p-6 shadow-soft transition-[transform,box-shadow] duration-300 hover:-translate-y-1.5 hover:shadow-lift"
            >
              <span className="grid size-14 place-items-center rounded-2xl bg-field text-icon shadow-soft transition-colors duration-300 group-hover:bg-accent group-hover:text-on-accent">
                <Icon size={28} strokeWidth={1.7} aria-hidden />
              </span>
              <h3 className="mt-4 text-xl font-semibold">{t(`home.about.values.${key}.title`)}</h3>
              <p className="mt-1.5 leading-snug text-ink-soft">{t(`home.about.values.${key}.text`)}</p>
            </motion.li>
          ))}
        </ul>

        {/* Invitación a reservar */}
        <Reveal className="mt-14 flex flex-col items-center gap-5 rounded-3xl border border-tint-line bg-tint p-8 text-center shadow-card sm:p-10">
          <h2 className="text-2xl font-semibold sm:text-3xl">{t('home.about.ctaTitle')}</h2>
          <p className="max-w-xl text-ink-soft">{t('home.about.ctaText')}</p>
          <ButtonLink to={{ pathname: '/', hash: '#destinos' }} size="lg" icon={CalendarDays} arrow className="text-base">
            {t('home.hero.cta')}
          </ButtonLink>
        </Reveal>
      </div>
    </>
  )
}
