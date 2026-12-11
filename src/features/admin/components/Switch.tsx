import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: ReactNode
  description?: ReactNode
}

/** Interruptor accesible (checkbox con role="switch") */
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  { label, description, className, id, ...rest },
  ref,
) {
  return (
    <label htmlFor={id} className={cn('group inline-flex cursor-pointer items-start gap-3', className)}>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input ref={ref} id={id} type="checkbox" role="switch" className="peer sr-only" {...rest} />
        <span
          aria-hidden
          className="h-6 w-11 rounded-full bg-line transition-colors duration-200 peer-checked:bg-emerald-500 peer-focus-visible:ring-4 peer-focus-visible:ring-accent/40 peer-disabled:opacity-50"
        />
        <span
          aria-hidden
          className="absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform duration-200 peer-checked:translate-x-5"
        />
      </span>
      {(label || description) && (
        <span className="leading-tight">
          {label && <span className="block font-medium">{label}</span>}
          {description && <span className="mt-0.5 block text-sm text-ink-soft">{description}</span>}
        </span>
      )}
    </label>
  )
})
