import { parseISO } from 'date-fns'
import { CalendarDays } from 'lucide-react'
import { useCallback, useRef, type Ref } from 'react'
import { DayPicker } from 'react-day-picker'
import { enUS, es } from 'react-day-picker/locale'
import { useLang } from '@/hooks/useLang'
import { cn } from '@/lib/cn'
import { formatDate, toISODate } from '@/lib/format'
import { fieldClasses } from './field-styles'
import { PickerPopover } from './PickerPopover'
import { usePickerPopover } from './use-picker-popover'

interface DatePickerProps {
  id: string
  /** Fecha en formato yyyy-MM-dd ('' si no hay) */
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  placeholder: string
  invalid?: boolean
  /** Primera fecha seleccionable (yyyy-MM-dd) */
  minDate?: string
  buttonRef?: Ref<HTMLButtonElement>
}

export function DatePicker({ id, value, onChange, onBlur, placeholder, invalid, minDate, buttonRef }: DatePickerProps) {
  const { lang } = useLang()
  const rootRef = useRef<HTMLDivElement>(null)
  const { placement, toggle, close } = usePickerPopover({ width: 320, height: 370 })

  const handleClose = useCallback(() => {
    close()
    onBlur?.()
  }, [close, onBlur])

  const selected = value ? parseISO(value) : undefined
  const min = minDate ? parseISO(minDate) : undefined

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
        <CalendarDays
          className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-icon"
          size={19}
          strokeWidth={1.8}
          aria-hidden
        />
        <span className="block truncate">{value ? formatDate(value, lang) : placeholder}</span>
      </button>

      <PickerPopover placement={placement} onClose={handleClose} rootRef={rootRef} title={placeholder}>
        <DayPicker
          mode="single"
          locale={lang === 'es' ? es : enUS}
          selected={selected}
          defaultMonth={selected ?? min}
          startMonth={min}
          disabled={min ? { before: min } : undefined}
          onSelect={(date) => {
            onChange(date ? toISODate(date) : '')
            handleClose()
          }}
          autoFocus
        />
      </PickerPopover>
    </div>
  )
}
