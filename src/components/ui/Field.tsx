import { AnimatePresence, motion } from 'motion/react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'

interface FieldProps {
  id: string
  label: string
  /** Clave i18n del error (los esquemas zod devuelven claves, no textos) */
  error?: string
  hint?: string
  optional?: boolean
  className?: string
  children: ReactNode
}

export function Field({ id, label, error, hint, optional, className, children }: FieldProps) {
  const { t } = useTranslation()
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
        {optional && <span className="ml-1 font-normal text-ink-soft">({t('common.optional')})</span>}
      </label>
      {children}
      <AnimatePresence initial={false}>
        {error ? (
          <motion.p
            key="error"
            id={`${id}-error`}
            role="alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="text-xs font-medium text-danger"
          >
            {t(error)}
          </motion.p>
        ) : hint ? (
          <p key="hint" className="text-xs text-ink-soft">
            {hint}
          </p>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
