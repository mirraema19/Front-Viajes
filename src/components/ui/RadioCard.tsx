import { Check, type LucideIcon } from 'lucide-react'
import { forwardRef, type InputHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

interface RadioCardProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  title: string
  description?: string
  icon?: LucideIcon
  /** 'check': check blanco en la esquina (tipo de traslado). 'dot': radio circular (vehículo). */
  indicator?: 'check' | 'dot'
}

/**
 * Tarjeta seleccionable basada en un <input type="radio"> real (accesible con teclado).
 * La opción activa se pinta de café con texto blanco, como en el diseño.
 */
export const RadioCard = forwardRef<HTMLInputElement, RadioCardProps>(function RadioCard(
  { title, description, icon: Icon, indicator = 'dot', className, disabled, ...rest },
  ref,
) {
  return (
    <label
      className={cn(
        'group relative flex min-w-0 items-center gap-3 rounded-xl border-2 px-4 py-3 select-none',
        'transition-[background-color,border-color,color,box-shadow,transform] duration-250 ease-out',
        'has-[:checked]:border-brand has-[:checked]:bg-brand has-[:checked]:text-on-brand has-[:checked]:shadow-card',
        'has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-accent/40',
        disabled
          ? 'cursor-not-allowed border-line/60 bg-field/50 opacity-45'
          : 'cursor-pointer border-line bg-field hover:-translate-y-0.5 hover:border-icon/70 hover:shadow-soft',
        className,
      )}
    >
      <input ref={ref} type="radio" className="peer sr-only" disabled={disabled} {...rest} />

      {indicator === 'dot' && (
        <span
          aria-hidden
          className="grid size-6 shrink-0 place-items-center rounded-full border-2 border-ink-soft/60 bg-field transition-colors group-has-[:checked]:border-white"
        >
          <span className="size-2.5 scale-0 rounded-full bg-brand transition-transform duration-200 group-has-[:checked]:scale-100" />
        </span>
      )}

      {Icon && (
        <Icon
          aria-hidden
          size={30}
          strokeWidth={1.6}
          className="shrink-0 text-icon transition-colors group-has-[:checked]:text-on-brand"
        />
      )}

      <span className="min-w-0 leading-tight">
        <span className="block font-semibold">{title}</span>
        {description && (
          <span className="mt-0.5 block text-[0.8rem] text-ink-soft transition-colors group-has-[:checked]:text-on-brand/85">
            {description}
          </span>
        )}
      </span>

      {indicator === 'check' && (
        <span
          aria-hidden
          className="absolute top-2 right-2 grid size-6 scale-0 place-items-center rounded-full bg-white text-brand opacity-0 transition-all duration-300 group-has-[:checked]:scale-100 group-has-[:checked]:opacity-100"
        >
          <Check size={15} strokeWidth={3} />
        </span>
      )}
    </label>
  )
})
