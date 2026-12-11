import { CircleCheckBig, CircleX, Clock3, BadgeCheck } from 'lucide-react'
import type { ReservationStatus } from '@/types'

export const STATUS_STYLES: Record<ReservationStatus, { badge: string; dot: string; icon: typeof Clock3 }> = {
  pending: {
    badge: 'bg-amber-100 text-amber-800 ring-amber-300/60 dark:bg-amber-400/15 dark:text-amber-300 dark:ring-amber-400/30',
    dot: 'bg-amber-500',
    icon: Clock3,
  },
  confirmed: {
    badge: 'bg-sky-100 text-sky-800 ring-sky-300/60 dark:bg-sky-400/15 dark:text-sky-300 dark:ring-sky-400/30',
    dot: 'bg-sky-500',
    icon: BadgeCheck,
  },
  completed: {
    badge: 'bg-emerald-100 text-emerald-800 ring-emerald-300/60 dark:bg-emerald-400/15 dark:text-emerald-300 dark:ring-emerald-400/30',
    dot: 'bg-emerald-500',
    icon: CircleCheckBig,
  },
  cancelled: {
    badge: 'bg-rose-100 text-rose-800 ring-rose-300/60 dark:bg-rose-400/15 dark:text-rose-300 dark:ring-rose-400/30',
    dot: 'bg-rose-500',
    icon: CircleX,
  },
}
