import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { useLang } from '@/hooks/useLang'
import type { Destination } from '@/types'
import { IMAGE_WIDTH, optimizedImage } from '@/lib/image-url'

export function BookingHero({ destination }: { destination: Destination }) {
  const { t } = useTranslation()
  const { l } = useLang()

  return (
    <section className="relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-20 overflow-hidden">
        <img
          src={optimizedImage(destination.image, IMAGE_WIDTH.banner)}
          alt=""
          className="h-full w-full animate-ken-burns object-cover object-[70%_center]"
        />
      </div>
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-gradient-to-r from-bg via-bg/80 to-bg/10 sm:via-bg/65 sm:to-transparent"
      />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-[3.4rem]"
        >
          {t('booking.title')}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="mt-3 max-w-sm text-lg leading-snug sm:text-xl"
        >
          {t('booking.subtitle', { name: l(destination.name) })}
        </motion.p>
      </div>
    </section>
  )
}
