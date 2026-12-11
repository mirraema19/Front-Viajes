import { Check, type LucideIcon } from 'lucide-react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'

export interface Step {
  label: string
  icon: LucideIcon
}

interface StepperProps {
  steps: Step[]
  current: number
  /** Paso más avanzado al que ya llegó el usuario (se puede regresar a cualquiera anterior) */
  maxReached: number
  onStepClick: (index: number) => void
}

export function Stepper({ steps, current, maxReached, onStepClick }: StepperProps) {
  const { t } = useTranslation()
  const progress = steps.length > 1 ? current / (steps.length - 1) : 0
  // La línea va del centro del primer círculo al centro del último
  const lineStyle = { left: `calc(100% / ${steps.length * 2})`, width: `calc(100% - 100% / ${steps.length})` }

  return (
    <nav aria-label={t('booking.steps.aria')} className="rounded-2xl border border-line/70 bg-surface px-4 py-4 shadow-soft sm:px-6">
      <p className="mb-3 text-center text-sm font-medium text-ink-soft sm:hidden">
        {t('booking.steps.progress', { current: current + 1, total: steps.length })} ·{' '}
        <span className="font-semibold text-ink">{steps[current].label}</span>
      </p>

      <ol className="relative flex items-start justify-between">
        {/* Línea base + progreso animado */}
        <span aria-hidden className="absolute top-5 h-1 rounded-full bg-line/70" style={lineStyle} />
        <motion.span
          aria-hidden
          className="absolute top-5 h-1 origin-left rounded-full bg-accent"
          style={lineStyle}
          initial={false}
          animate={{ scaleX: progress }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        />

        {steps.map((step, i) => {
          const done = i < current
          const active = i === current
          const reachable = i <= maxReached && !active
          const Icon = step.icon
          return (
            <li key={step.label} className="relative z-10 flex flex-1 flex-col items-center text-center">
              <button
                type="button"
                disabled={!reachable}
                onClick={() => onStepClick(i)}
                aria-current={active ? 'step' : undefined}
                aria-label={`${i + 1}. ${step.label}`}
                className={cn(
                  'grid size-11 place-items-center rounded-full border-2 transition-all duration-300',
                  active && 'scale-110 border-brand bg-brand text-on-brand shadow-card',
                  done && 'border-accent bg-accent text-on-accent',
                  !active && !done && 'border-line bg-field text-ink-soft',
                  reachable ? 'cursor-pointer hover:scale-105' : 'cursor-default',
                )}
              >
                {done ? <Check size={20} strokeWidth={3} /> : <Icon size={20} strokeWidth={2} />}
              </button>
              <span
                className={cn(
                  'mt-2 hidden text-sm font-semibold transition-colors sm:block',
                  active ? 'text-ink' : 'text-ink-soft',
                )}
              >
                {i + 1}. {step.label}
              </span>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
