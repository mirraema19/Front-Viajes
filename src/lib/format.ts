import { format, parse, parseISO } from 'date-fns'
import { enUS, es } from 'date-fns/locale'
import type { Lang } from '@/types'

export const dateLocales = { es, en: enUS }

/** "$1,200 MXN" en ambos idiomas */
export function formatPrice(value: number, lang: Lang): string {
  const amount = new Intl.NumberFormat(lang === 'es' ? 'es-MX' : 'en-US', {
    style: 'currency',
    currency: 'MXN',
    currencyDisplay: 'narrowSymbol',
    maximumFractionDigits: 0,
  }).format(value)
  return `${amount} MXN`
}

/** Precio o texto alternativo cuando aún no hay tarifa (ej. "Por cotizar") */
export function formatPriceOr(value: number | null | undefined, lang: Lang, fallback: string): string {
  return value === null || value === undefined ? fallback : formatPrice(value, lang)
}

/** Fecha ISO (yyyy-MM-dd) a texto legible: "12 dic 2026" / "Dec 12, 2026" */
export function formatDate(iso: string, lang: Lang): string {
  if (!iso) return ''
  return format(parseISO(iso), lang === 'es' ? 'd MMM yyyy' : 'MMM d, yyyy', { locale: dateLocales[lang] })
}

/** "13:45" → "1:45 p. m." (es) / "1:45 PM" (en) — mismo formato de 12 h que el reloj */
export function formatTime(hhmm: string, lang: Lang): string {
  if (!hhmm) return ''
  const date = parse(hhmm, 'HH:mm', new Date())
  const pm = date.getHours() >= 12
  // Manual: date-fns escribe "PM" también en español
  const period = lang === 'es' ? (pm ? 'p. m.' : 'a. m.') : pm ? 'PM' : 'AM'
  return `${format(date, 'h:mm')} ${period}`
}

export function toISODate(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

export function todayISO(): string {
  return toISODate(new Date())
}
