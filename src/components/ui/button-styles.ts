import { cn } from '@/lib/cn'

export type ButtonVariant = 'primary' | 'outline' | 'ghost' | 'brand' | 'danger' | 'soft'
export type ButtonSize = 'sm' | 'md' | 'lg'

const base =
  'group inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap select-none ' +
  'transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out ' +
  'active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60'

const variants: Record<ButtonVariant, string> = {
  primary:
    'btn-shine bg-accent text-on-accent shadow-[0_6px_16px_-6px_rgb(245_184_32/0.7)] hover:bg-accent-hover hover:shadow-[0_10px_22px_-8px_rgb(245_184_32/0.8)]',
  outline: 'border-2 border-ink/70 text-ink bg-transparent hover:bg-ink hover:text-bg',
  ghost: 'text-ink hover:bg-surface-head',
  brand: 'btn-shine bg-brand text-on-brand hover:brightness-110',
  danger: 'bg-danger text-white hover:brightness-110',
  soft: 'border border-line bg-field text-ink hover:border-icon/60 hover:bg-surface-head',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'h-8 px-3.5 text-sm',
  md: 'h-11 px-5 text-[0.95rem]',
  lg: 'h-14 px-8 text-lg',
}

export function buttonClasses(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string) {
  return cn(base, variants[variant], sizes[size], className)
}
