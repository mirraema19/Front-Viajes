import { Home } from 'lucide-react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { ButtonLink } from '@/components/ui/Button'

interface BookingSuccessProps {
  folio: string
  name: string
  email: string
}

/** Pantalla de éxito con check animado y folio */
export function BookingSuccess({ folio, name, email }: BookingSuccessProps) {
  const { t } = useTranslation()
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col items-center rounded-3xl border border-line/70 bg-surface px-6 py-12 text-center shadow-card sm:px-10"
      role="status"
    >
      <motion.svg
        viewBox="0 0 100 100"
        className="size-28"
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 14 }}
        aria-hidden
      >
        <circle cx="50" cy="50" r="46" fill="var(--accent)" />
        <motion.path
          d="M30 52 L44 66 L71 37"
          fill="none"
          stroke="var(--on-accent)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 0.35, duration: 0.5, ease: 'easeOut' }}
        />
      </motion.svg>

      <h2 className="mt-6 text-3xl font-bold sm:text-4xl">{t('booking.success.title')}</h2>
      <p className="mt-3 max-w-md text-ink-soft">{t('booking.success.text', { name, email })}</p>

      <div className="mt-7 rounded-2xl border-2 border-dashed border-icon/50 bg-field px-8 py-4">
        <p className="text-sm text-ink-soft">{t('booking.success.folio')}</p>
        <p className="mt-1 font-display text-3xl font-bold tracking-wider">{folio}</p>
      </div>

      <ButtonLink to="/" size="lg" icon={Home} className="mt-8 text-base">
        {t('booking.success.home')}
      </ButtonLink>
    </motion.div>
  )
}
