import { twMerge } from 'tailwind-merge'

/**
 * Une clases condicionales y resuelve conflictos de Tailwind:
 * cn('w-full px-3', 'w-28') → 'px-3 w-28' (la última clase gana).
 */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return twMerge(classes.filter(Boolean).join(' '))
}
