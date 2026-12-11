import { cn } from '@/lib/cn'

/** Clases compartidas por inputs, selects y botones tipo campo */
export function fieldClasses(hasError?: boolean, withIcon = true) {
  return cn(
    // 16px en móvil: iOS Safari hace zoom automático en campos con letra menor a 16px
    'h-11 w-full min-w-0 rounded-xl border bg-field text-base text-ink placeholder:text-ink-soft/70 sm:text-[0.95rem]',
    'transition-[border-color,box-shadow] duration-200 outline-none',
    // Evita el fondo azul del autocompletado del navegador
    'autofill:shadow-[inset_0_0_0_1000px_var(--field)] autofill:[-webkit-text-fill-color:var(--ink)]',
    'focus:border-brand focus:ring-4 focus:ring-accent/25',
    withIcon ? 'pl-11 pr-3' : 'px-3',
    hasError ? 'border-danger' : 'border-line hover:border-icon/60',
  )
}
