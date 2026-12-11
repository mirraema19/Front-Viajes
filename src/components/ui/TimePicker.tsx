import { Clock } from 'lucide-react'
import { useCallback, useEffect, useRef, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import type { IconType } from '@/components/icons/types'
import { useLang } from '@/hooks/useLang'
import { cn } from '@/lib/cn'
import { formatTime } from '@/lib/format'
import { fieldClasses } from './field-styles'
import { PickerPopover } from './PickerPopover'
import { usePickerPopover } from './use-picker-popover'

interface TimePickerProps {
  id: string
  /** Hora en formato HH:mm de 24 h ('' si no hay). Se muestra en formato de 12 h. */
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  placeholder: string
  invalid?: boolean
  icon?: IconType
  /** Intervalo de minutos (1 → 00, 01 … 59) */
  step?: number
  buttonRef?: Ref<HTMLButtonElement>
}

type Period = 'am' | 'pm'

const pad = (n: number) => String(n).padStart(2, '0')
const HOURS_12 = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]

/** 12 h + a. m./p. m. → "HH:mm" (24 h) */
const to24 = (hour12: number, minute: number, period: Period) => `${pad((hour12 % 12) + (period === 'pm' ? 12 : 0))}:${pad(minute)}`

/**
 * Reloj compacto en 3 columnas desplazables: hora (12–11), minutos y a. m./p. m.
 * Cada clic actualiza el valor; se cierra con un clic fuera, Esc o "Listo".
 */
export function TimePicker({
  id,
  value,
  onChange,
  onBlur,
  placeholder,
  invalid,
  icon: Icon = Clock,
  step = 1,
  buttonRef,
}: TimePickerProps) {
  const { t } = useTranslation()
  const { lang } = useLang()
  const rootRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const { placement, toggle, close } = usePickerPopover({ width: 220, height: 300, sheetOnMobile: false })

  const [h24, minute] = value ? value.split(':').map(Number) : [NaN, NaN]
  const hasValue = !Number.isNaN(h24)
  const hour12 = hasValue ? (h24 % 12 === 0 ? 12 : h24 % 12) : null
  const period: Period | null = hasValue ? (h24 >= 12 ? 'pm' : 'am') : null
  const minutes = Array.from({ length: Math.ceil(60 / step) }, (_, i) => i * step)

  const handleClose = useCallback(() => {
    close()
    onBlur?.()
  }, [close, onBlur])

  // Al abrir, centra en cada columna el valor seleccionado
  useEffect(() => {
    if (!placement.open) return
    const raf = requestAnimationFrame(() => {
      panelRef.current?.querySelectorAll<HTMLElement>('[aria-selected="true"]').forEach((el) => {
        const column = el.parentElement
        if (column) column.scrollTop = el.offsetTop - column.clientHeight / 2 + el.clientHeight / 2
      })
    })
    return () => cancelAnimationFrame(raf)
  }, [placement.open])

  const set = (next: { hour?: number; minute?: number; period?: Period }) =>
    onChange(to24(next.hour ?? hour12 ?? 12, next.minute ?? (hasValue ? minute : 0), next.period ?? period ?? 'am'))

  const periodLabel = (p: Period) => (lang === 'es' ? (p === 'am' ? 'a. m.' : 'p. m.') : p.toUpperCase())

  const item = (selected: boolean) =>
    cn(
      'block w-full rounded-md py-1.5 text-center text-sm tabular-nums transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
      selected ? 'bg-brand font-semibold text-on-brand' : 'text-ink hover:bg-surface-head',
    )

  const column = 'no-scrollbar h-56 space-y-0.5 overflow-y-auto scroll-smooth p-1'

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={placement.open}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${id}-error` : undefined}
        onClick={(e) => toggle(e.currentTarget)}
        className={cn(
          fieldClasses(invalid),
          'relative text-left',
          !value && 'text-ink-soft/80',
          placement.open && 'border-brand ring-4 ring-accent/25',
        )}
      >
        <Icon className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-icon" size={19} strokeWidth={1.8} aria-hidden />
        <span className="block truncate">{value ? formatTime(value, lang) : placeholder}</span>
      </button>

      <PickerPopover placement={placement} onClose={handleClose} rootRef={rootRef} title={placeholder} className="p-2">
        <div ref={panelRef} className="w-52 select-none">
          {/* Encabezados con el valor actual */}
          <div className="mb-1 grid grid-cols-3 gap-1 text-center text-xs font-semibold tracking-wide text-ink-soft uppercase">
            <span>{t('common.hour')}</span>
            <span>{t('common.minutesShort')}</span>
            <span>&nbsp;</span>
          </div>

          <div className="grid grid-cols-3 divide-x divide-line/70 rounded-xl border border-line bg-bg/60">
            {/* Horas */}
            <div role="listbox" aria-label={t('common.hour')} className={column}>
              {HOURS_12.map((h) => (
                <button key={h} type="button" role="option" aria-selected={hour12 === h} onClick={() => set({ hour: h })} className={item(hour12 === h)}>
                  {pad(h)}
                </button>
              ))}
            </div>

            {/* Minutos */}
            <div role="listbox" aria-label={t('common.minutes')} className={column}>
              {minutes.map((m) => (
                <button
                  key={m}
                  type="button"
                  role="option"
                  aria-selected={hasValue && minute === m}
                  onClick={() => set({ minute: m })}
                  className={item(hasValue && minute === m)}
                >
                  {pad(m)}
                </button>
              ))}
            </div>

            {/* a. m. / p. m. */}
            <div role="listbox" aria-label="a. m. / p. m." className="space-y-0.5 p-1">
              {(['am', 'pm'] as Period[]).map((p) => (
                <button key={p} type="button" role="option" aria-selected={period === p} onClick={() => set({ period: p })} className={item(period === p)}>
                  {periodLabel(p)}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="mt-2 h-9 w-full rounded-full bg-accent text-sm font-semibold text-on-accent transition-colors hover:bg-accent-hover"
          >
            {t('common.done')}
          </button>
        </div>
      </PickerPopover>
    </div>
  )
}
