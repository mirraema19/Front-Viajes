import { ArrowUpDown, ChevronLeft, ChevronRight, ChevronRightIcon, Filter, Inbox, Repeat, Search, Users, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Spinner } from '@/components/ui/Spinner'
import { useAsync } from '@/hooks/useAsync'
import { useLiveData } from '@/hooks/useLiveData'
import { useLang } from '@/hooks/useLang'
import { cn } from '@/lib/cn'
import { formatPriceOr } from '@/lib/format'
import { destinationName, RESERVATION_STATUSES } from '@/lib/reservation'
import { listReservations } from '@/services/reservations.service'
import type { Reservation, ReservationFilters, ReservationSort, ReservationStatus, TransferType } from '@/types'
import { adminReservationPath } from '../admin-paths'
import { ServiceDate } from './ServiceDate'
import { StatusBadge } from './StatusBadge'
import { STATUS_STYLES } from './status-styles'

const PAGE_SIZE = 10
const SORTS: ReservationSort[] = ['service-asc', 'service-desc', 'created-desc']
const SORT_KEYS: Record<ReservationSort, string> = {
  'service-asc': 'admin.reservations.sortServiceAsc',
  'service-desc': 'admin.reservations.sortServiceDesc',
  'created-desc': 'admin.reservations.sortCreatedDesc',
}

/** Los filtros viven en la URL: se pueden compartir y se conservan al volver del detalle */
function useFiltersFromUrl() {
  const [params, setParams] = useSearchParams()
  const filters: Required<ReservationFilters> = {
    search: params.get('q') ?? '',
    status: (params.get('status') as ReservationStatus | null) ?? 'all',
    transferType: (params.get('type') as TransferType | null) ?? 'all',
    sort: (params.get('sort') as ReservationSort | null) ?? 'service-asc',
    page: Math.max(1, Number(params.get('page')) || 1),
    pageSize: PAGE_SIZE,
  }
  const update = (patch: Partial<ReservationFilters>) => {
    const next = { ...filters, page: 1, ...patch }
    const out = new URLSearchParams()
    if (next.search) out.set('q', next.search)
    if (next.status !== 'all') out.set('status', next.status)
    if (next.transferType !== 'all') out.set('type', next.transferType)
    if (next.sort !== 'service-asc') out.set('sort', next.sort)
    if (next.page > 1) out.set('page', String(next.page))
    setParams(out, { replace: true })
  }
  return { filters, update }
}

export function ReservationsPage() {
  const { t } = useTranslation()
  const { filters, update } = useFiltersFromUrl()
  const [searchInput, setSearchInput] = useState(filters.search)
  const location = useLocation()
  // Se envía al detalle para regresar con los mismos filtros
  const from = location.pathname + location.search

  // Búsqueda con debounce (300 ms)
  useEffect(() => {
    if (searchInput === filters.search) return
    const timer = window.setTimeout(() => update({ search: searchInput.trim() }), 300)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput])

  const key = JSON.stringify(filters)
  const { staleData: page, loading, error, reload } = useAsync(key, () => listReservations(filters))
  // Nuevas reservaciones hechas en el sitio (aunque sea en otra pestaña) aparecen sin recargar
  useLiveData(['reservations'], reload)
  const hasFilters = filters.search || filters.status !== 'all' || filters.transferType !== 'all' || filters.sort !== 'service-asc'

  const clearFilters = () => {
    setSearchInput('')
    update({ search: '', status: 'all', transferType: 'all', sort: 'service-asc' })
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold sm:text-4xl">{t('admin.reservations.title')}</h1>
        <p className="mt-1 text-ink-soft">{t('admin.reservations.subtitle')}</p>
      </header>

      {/* Pestañas por estado con conteo */}
      <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 lg:grid-cols-5">
        {(['all', ...RESERVATION_STATUSES] as const).map((status) => {
          const active = filters.status === status
          return (
            <button
              key={status}
              type="button"
              onClick={() => update({ status })}
              aria-pressed={active}
              className={cn(
                'flex min-w-36 shrink-0 flex-col items-start rounded-2xl border px-4 py-3 text-left transition-all duration-200 sm:min-w-0',
                active
                  ? 'border-brand bg-brand text-on-brand shadow-card'
                  : 'border-line/70 bg-surface hover:-translate-y-0.5 hover:border-icon/60 hover:shadow-soft',
              )}
            >
              <span className="flex items-center gap-2 text-sm font-medium">
                {status !== 'all' && <span className={cn('size-2 rounded-full', STATUS_STYLES[status].dot)} />}
                {t(`admin.status.${status}`)}
              </span>
              <span className="mt-1 font-display text-2xl font-bold">{page ? page.counts[status] : '–'}</span>
            </button>
          )
        })}
      </div>

      {/* Barra de filtros */}
      <div className="flex flex-col gap-3 rounded-2xl border border-line/70 bg-surface p-3 shadow-soft lg:flex-row lg:items-center">
        <div className="min-w-0 flex-1">
          <label htmlFor="rsv-search" className="sr-only">
            {t('admin.reservations.search')}
          </label>
          <Input
            id="rsv-search"
            type="search"
            icon={Search}
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={t('admin.reservations.searchPh')}
          />
        </div>
        <div className="grid grid-cols-2 gap-3 lg:flex">
          <div className="lg:w-48">
            <label htmlFor="rsv-type" className="sr-only">
              {t('admin.reservations.type')}
            </label>
            <Select
              id="rsv-type"
              icon={Filter}
              value={filters.transferType}
              onChange={(e) => update({ transferType: e.target.value as TransferType | 'all' })}
              options={[
                { value: 'all', label: t('admin.reservations.allTypes') },
                { value: 'arrival', label: t('transfer.arrival') },
                { value: 'departure', label: t('transfer.departure') },
                { value: 'round', label: t('transfer.round') },
              ]}
            />
          </div>
          <div className="lg:w-60">
            <label htmlFor="rsv-sort" className="sr-only">
              {t('admin.reservations.sort')}
            </label>
            <Select
              id="rsv-sort"
              icon={ArrowUpDown}
              value={filters.sort}
              onChange={(e) => update({ sort: e.target.value as ReservationSort })}
              options={SORTS.map((s) => ({ value: s, label: t(SORT_KEYS[s]) }))}
            />
          </div>
        </div>
        <AnimatePresence initial={false}>
          {hasFilters && (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}>
              <Button variant="ghost" icon={X} onClick={clearFilters} className="w-full lg:w-auto">
                {t('admin.reservations.clear')}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Resultados */}
      {error && !page ? (
        <div className="rounded-2xl border border-line bg-surface p-8 text-center">
          <p className="mb-4 text-ink-soft">{t('common.error')}</p>
          <Button variant="outline" onClick={reload}>
            {t('common.retry')}
          </Button>
        </div>
      ) : !page ? (
        <ListSkeleton />
      ) : (
        <div className={cn('relative transition-opacity duration-200', loading && 'opacity-60')}>
          {loading && (
            <div className="absolute top-4 left-1/2 z-10 -translate-x-1/2 rounded-full bg-field p-2 text-icon shadow-card">
              <Spinner />
            </div>
          )}
          {page.items.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-line bg-surface/60 px-6 py-14 text-center">
              <Inbox size={40} className="text-icon" />
              <p className="text-ink-soft">{t('admin.reservations.empty')}</p>
              {hasFilters && (
                <Button variant="soft" size="sm" onClick={clearFilters}>
                  {t('admin.reservations.clear')}
                </Button>
              )}
            </div>
          ) : (
            <>
              <ReservationsTable items={page.items} from={from} />
              <ReservationCards items={page.items} from={from} />
              <Pagination page={page.page} pageSize={page.pageSize} total={page.total} onPage={(p) => update({ page: p })} />
            </>
          )}
        </div>
      )}
    </div>
  )
}

function ReservationsTable({ items, from }: { items: Reservation[]; from: string }) {
  const { t } = useTranslation()
  const { lang } = useLang()
  const navigate = useNavigate()
  const cols = t('admin.reservations.columns', { returnObjects: true }) as Record<string, string>

  return (
    <div className="hidden overflow-hidden rounded-2xl border border-line/70 bg-surface shadow-soft md:block">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[56rem] text-left text-sm">
          <thead className="bg-surface-head/80 text-xs tracking-wide text-ink-soft uppercase">
            <tr>
              {['folio', 'client', 'destination', 'type', 'service', 'passengers', 'total', 'status'].map((c) => (
                <th key={c} scope="col" className="px-4 py-3 font-semibold">
                  {cols[c]}
                </th>
              ))}
              <th scope="col" className="px-4 py-3">
                <span className="sr-only">{t('admin.reservations.view')}</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/60">
            {items.map((r, i) => (
              <motion.tr
                key={r.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.025 }}
                onClick={() => navigate(adminReservationPath(r.id), { state: { from } })}
                className="group cursor-pointer transition-colors hover:bg-surface-head/50"
              >
                <td className="px-4 py-3">
                  <Link
                    to={adminReservationPath(r.id)}
                    state={{ from }}
                    onClick={(e) => e.stopPropagation()}
                    className="font-mono font-semibold text-brand hover:underline"
                  >
                    {r.folio}
                  </Link>
                </td>
                <td className="max-w-52 px-4 py-3">
                  <p className="truncate font-medium">{r.contact.fullName}</p>
                  <p className="truncate text-xs text-ink-soft">{r.contact.phone}</p>
                </td>
                <td className="px-4 py-3">{destinationName(r.destinationSlug, lang)}</td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1.5">
                    <Repeat size={14} className="text-icon" />
                    {t(`transfer.${r.transferType}`)}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <ServiceDate reservation={r} />
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1.5">
                    <Users size={14} className="text-icon" />
                    {r.group.passengers}
                  </span>
                </td>
                <td className="px-4 py-3 font-semibold whitespace-nowrap">{formatPriceOr(r.estimatedPrice, lang, t('common.toQuoteShort'))}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={r.status} />
                </td>
                <td className="px-4 py-3 text-right">
                  <ChevronRightIcon size={18} className="inline text-ink-soft transition-transform group-hover:translate-x-1" />
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function ReservationCards({ items, from }: { items: Reservation[]; from: string }) {
  const { t } = useTranslation()
  const { lang } = useLang()
  return (
    <ul className="space-y-3 md:hidden">
      {items.map((r, i) => (
        <motion.li key={r.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
          <Link
            to={adminReservationPath(r.id)}
                    state={{ from }}
            className="block rounded-2xl border border-line/70 bg-surface p-4 shadow-soft transition-all active:scale-[0.99]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-mono text-sm font-semibold text-brand">{r.folio}</p>
                <p className="truncate font-semibold">{r.contact.fullName}</p>
              </div>
              <StatusBadge status={r.status} />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
              <ServiceDate reservation={r} />
              <span className="text-right">
                <span className="block font-medium">{destinationName(r.destinationSlug, lang)}</span>
                <span className="text-xs text-ink-soft">
                  {t(`transfer.${r.transferType}`)} · {r.group.passengers} pax
                </span>
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-line/60 pt-3">
              <span className="font-semibold">{formatPriceOr(r.estimatedPrice, lang, t('common.toQuoteShort'))}</span>
              <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand">
                {t('admin.reservations.view')} <ChevronRight size={16} />
              </span>
            </div>
          </Link>
        </motion.li>
      ))}
    </ul>
  )
}

function Pagination({ page, pageSize, total, onPage }: { page: number; pageSize: number; total: number; onPage: (p: number) => void }) {
  const { t } = useTranslation()
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const from = (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)

  return (
    <nav className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row" aria-label={t('admin.reservations.page', { page, pages })}>
      <p className="text-sm text-ink-soft">{t('admin.reservations.showing', { from, to, total })}</p>
      <div className="flex items-center gap-2">
        <Button variant="soft" size="sm" icon={ChevronLeft} disabled={page <= 1} onClick={() => onPage(page - 1)}>
          {t('admin.reservations.prev')}
        </Button>
        <span className="px-2 text-sm font-medium">{t('admin.reservations.page', { page, pages })}</span>
        <Button variant="soft" size="sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>
          {t('admin.reservations.next')}
          <ChevronRight size={14} className="-mr-1 inline" />
        </Button>
      </div>
    </nav>
  )
}

function ListSkeleton() {
  return (
    <div className="space-y-3" aria-hidden>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="h-16 animate-pulse rounded-2xl bg-surface" />
      ))}
    </div>
  )
}
