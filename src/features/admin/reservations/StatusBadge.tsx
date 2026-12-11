import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'
import type { ReservationStatus } from '@/types'
import { STATUS_STYLES } from './status-styles'

export function StatusBadge({ status, size = 'sm' }: { status: ReservationStatus; size?: 'sm' | 'md' }) {
  const { t } = useTranslation()
  const { badge, icon: Icon } = STATUS_STYLES[status]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-semibold whitespace-nowrap ring-1 ring-inset',
        size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-sm',
        badge,
      )}
    >
      <Icon size={size === 'sm' ? 13 : 16} strokeWidth={2.4} aria-hidden />
      {t(`admin.status.${status}`)}
    </span>
  )
}
