import { differenceInCalendarDays, parseISO } from 'date-fns'
import { useTranslation } from 'react-i18next'
import { useLang } from '@/hooks/useLang'
import { cn } from '@/lib/cn'
import { formatDate, formatTime } from '@/lib/format'
import { serviceDateOf, serviceTimeOf } from '@/lib/reservation'
import type { Reservation } from '@/types'

/** Fecha y hora del servicio con etiqueta "Hoy" / "Mañana" */
export function ServiceDate({ reservation, className }: { reservation: Reservation; className?: string }) {
  const { t } = useTranslation()
  const { lang } = useLang()
  const date = serviceDateOf(reservation)
  const time = serviceTimeOf(reservation)
  const diff = date ? differenceInCalendarDays(parseISO(date), new Date()) : NaN
  const tag = diff === 0 ? 'today' : diff === 1 ? 'tomorrow' : null

  return (
    <span className={cn('inline-flex flex-col leading-tight', className)}>
      <span className={cn('font-medium', diff < 0 && 'text-ink-soft')}>
        {formatDate(date, lang)}
        {tag && (
          <span
            className={cn(
              'ml-1.5 rounded-full px-1.5 py-0.5 text-[0.68rem] font-bold uppercase',
              tag === 'today' ? 'bg-accent text-on-accent' : 'bg-surface-head text-ink',
            )}
          >
            {t(`admin.reservations.${tag}`)}
          </span>
        )}
      </span>
      <span className="text-xs text-ink-soft">{formatTime(time, lang)}</span>
    </span>
  )
}
