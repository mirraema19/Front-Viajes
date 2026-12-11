import { ChevronDown } from 'lucide-react'
import type { IconType } from '@/components/icons/types'
import { forwardRef, type SelectHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'
import { fieldClasses } from './field-styles'

export interface SelectOption {
  value: string | number
  label: string
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  icon?: IconType
  invalid?: boolean
  options: SelectOption[]
  placeholder?: string
}

/** Select nativo (accesible y cómodo en móvil) con el estilo del sitio */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { icon: Icon, invalid, options, placeholder, className, id, ...rest },
  ref,
) {
  return (
    <div className="relative">
      {Icon && (
        <Icon
          className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-icon"
          size={19}
          strokeWidth={1.8}
          aria-hidden
        />
      )}
      <select
        ref={ref}
        id={id}
        // `required` + :invalid pinta el placeholder en gris cuando no hay selección
        required={!!placeholder}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${id}-error` : undefined}
        className={cn(
          fieldClasses(invalid, !!Icon),
          'cursor-pointer appearance-none truncate pr-10 invalid:text-ink-soft',
          className,
        )}
        {...rest}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-ink"
        size={18}
        strokeWidth={2}
        aria-hidden
      />
    </div>
  )
})
