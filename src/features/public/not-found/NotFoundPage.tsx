import { Home } from 'lucide-react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { PalmLeaf } from '@/components/icons'
import { ButtonLink } from '@/components/ui/Button'

export function NotFoundPage() {
  const { t } = useTranslation()
  return (
    <section className="relative isolate mx-auto grid min-h-[65vh] max-w-3xl place-items-center overflow-hidden px-4 py-16 text-center">
      <PalmLeaf className="absolute -right-10 bottom-0 -z-10 w-72 text-icon/15" />
      <PalmLeaf className="absolute -top-6 -left-12 -z-10 w-56 rotate-180 text-icon/10" />
      <div>
        <motion.p
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 180, damping: 14 }}
          className="font-display text-[7rem] leading-none font-extrabold text-accent drop-shadow-sm sm:text-[10rem]"
        >
          404
        </motion.p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{t('notFound.title')}</h1>
        <p className="mx-auto mt-3 max-w-md text-ink-soft">{t('notFound.text')}</p>
        <ButtonLink to="/" size="lg" icon={Home} className="mt-8 text-base">
          {t('notFound.cta')}
        </ButtonLink>
      </div>
    </section>
  )
}
