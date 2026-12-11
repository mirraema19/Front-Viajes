import { Check } from 'lucide-react'
import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, className, id, ...rest },
  ref,
) {
  return (
    <label htmlFor={id} className={cn('group inline-flex cursor-pointer items-start gap-3 text-[0.95rem]', className)}>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input ref={ref} id={id} type="checkbox" className="peer sr-only" {...rest} />
        <span
          aria-hidden
          className="grid size-5 place-items-center rounded-md border-2 border-icon bg-field transition-colors duration-200 peer-checked:border-brand peer-checked:bg-brand peer-focus-visible:ring-4 peer-focus-visible:ring-accent/40"
        />
        <Check
          aria-hidden
          size={14}
          strokeWidth={3}
          className="pointer-events-none absolute inset-0 m-auto scale-50 text-on-brand opacity-0 transition-all duration-200 peer-checked:scale-100 peer-checked:opacity-100"
        />
      </span>
      <span className="text-ink">{label}</span>
    </label>
  )
})
