import { Briefcase, User } from 'lucide-react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import type { Vehicle } from '@/types'
import { SectionHeading } from './SectionHeading'
import { IMAGE_WIDTH, optimizedImage } from '@/lib/image-url'

export function Fleet({ vehicles, loading }: { vehicles?: Vehicle[]; loading: boolean }) {
  const { t } = useTranslation()

  return (
    <section id="vehiculos" aria-labelledby="flota-title" className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 sm:pt-20 lg:px-8">
      <SectionHeading id="flota-title" title={t('home.fleet.title')} subtitle={t('home.fleet.subtitle')} />

      {/* Carrusel con scroll-snap en móvil, grid en tablet/escritorio */}
      <ul className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4 lg:gap-5">
        {loading || !vehicles
          ? Array.from({ length: 4 }).map((_, i) => (
              <li key={i} aria-hidden className="h-72 w-[78%] shrink-0 animate-pulse rounded-2xl bg-tint sm:w-auto" />
            ))
          : vehicles.map((v, i) => (
              <motion.li
                key={v.id}
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.55, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="group w-[78%] shrink-0 snap-center overflow-hidden rounded-2xl border border-tint-line/70 bg-tint shadow-soft transition-[transform,box-shadow] duration-300 hover:-translate-y-1.5 hover:shadow-lift sm:w-auto"
              >
                <div className="grid aspect-[16/10] place-items-center bg-gradient-to-b from-field to-surface-head/60 px-4 pt-4">
                  <img
                    src={optimizedImage(v.image, IMAGE_WIDTH.vehicle)}
                    alt={v.model}
                    loading="lazy"
                    className="max-h-full w-full object-contain drop-shadow-md transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                </div>
                <div className="space-y-1.5 px-5 pt-3 pb-5">
                  <h3 className="text-xl font-semibold">{v.model}</h3>
                  <p className="flex items-center gap-2.5 text-[0.95rem]">
                    <User size={18} className="fill-icon text-icon" aria-hidden />
                    {t('home.fleet.passengers', { min: v.minPassengers, max: v.maxPassengers })}
                  </p>
                  <p className="flex items-center gap-2.5 text-[0.95rem]">
                    <Briefcase size={18} className="fill-icon/30 text-icon" aria-hidden />
                    {t('home.fleet.luggage', { count: v.maxLuggage })}
                  </p>
                </div>
              </motion.li>
            ))}
      </ul>
    </section>
  )
}
