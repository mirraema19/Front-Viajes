import { Minus, Plus } from 'lucide-react'
import { useState, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import type { IconType } from '@/components/icons/types'
import { cn } from '@/lib/cn'

interface NumberStepperProps {
  id: string
  /** Valor como texto ('' = sin elegir), igual que lo guarda el formulario */
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  min: number
  max: number
  icon?: IconType
  invalid?: boolean
  inputRef?: Ref<HTMLInputElement>
  /** Texto que se muestra mientras no hay valor */
  placeholder?: string
}

/**
 * Contador con botones − / + (y el número editable en medio).
 * Sin valor: "+" pone el mínimo útil (1 si min es 0) y "−" pone el mínimo.
 */
export function NumberStepper({ id, value, onChange, onBlur, min, max, icon: Icon, invalid, inputRef, placeholder = '—' }: NumberStepperProps) {
  const { t } = useTranslation()
  const [draft, setDraft] = useState<string | null>(null)
  const current = value === '' ? null : Number(value)
  const clamp = (n: number) => Math.min(max, Math.max(min, n))

  const set = (n: number) => {
    setDraft(null)
    onChange(String(clamp(n)))
  }
  const dec = () => set(current === null ? min : current - 1)
  const inc = () => set(current === null ? Math.max(min, 1) : current + 1)

  const commitDraft = () => {
    if (draft === null) return
    if (draft.trim() === '') onChange('')
    else set(Number(draft))
    setDraft(null)
  }

  const btn =
    'grid size-8 shrink-0 place-items-center rounded-full bg-surface-head text-ink transition-all duration-150 hover:bg-brand hover:text-on-brand active:scale-90 disabled:pointer-events-none disabled:opacity-35'

  return (
    <div
      className={cn(
        'flex h-11 w-full items-center gap-2 rounded-xl border bg-field px-2 transition-[border-color,box-shadow] duration-200',
        'focus-within:border-brand focus-within:ring-4 focus-within:ring-accent/25',
        invalid ? 'border-danger' : 'border-line hover:border-icon/60',
      )}
    >
      {Icon && <Icon size={19} strokeWidth={1.8} className="ml-1.5 shrink-0 text-icon" aria-hidden />}

      <button type="button" onClick={dec} disabled={current !== null && current <= min} aria-label={t('common.decrease')} aria-controls={id} className={cn(btn, 'ml-auto')}>
        <Minus size={16} strokeWidth={2.5} />
      </button>

      <input
        ref={inputRef}
        id={id}
        type="text"
        inputMode="numeric"
        role="spinbutton"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={current ?? undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${id}-error` : undefined}
        value={draft ?? value}
        placeholder={placeholder}
        onChange={(e) => setDraft(e.target.value.replace(/\D/g, '').slice(0, 3))}
        onBlur={() => {
          commitDraft()
          onBlur?.()
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp') {
            e.preventDefault()
            inc()
          } else if (e.key === 'ArrowDown') {
            e.preventDefault()
            dec()
          } else if (e.key === 'Enter') {
            commitDraft()
          }
        }}
        className="w-14 min-w-0 bg-transparent text-center font-display text-lg font-semibold text-ink tabular-nums outline-none placeholder:text-ink-soft/60"
      />

      <button type="button" onClick={inc} disabled={current !== null && current >= max} aria-label={t('common.increase')} aria-controls={id} className={cn(btn, 'mr-auto')}>
        <Plus size={16} strokeWidth={2.5} />
      </button>
    </div>
  )
}
