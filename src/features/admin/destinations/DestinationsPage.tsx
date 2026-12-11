import { ExternalLink, MapPin, Pencil, Plane, Plus, Search, Trash2 } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { resolveImage } from '@/assets/images'
import { ButtonLink } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useToast } from '@/components/ui/toast-context'
import { useAsync } from '@/hooks/useAsync'
import { useLiveData } from '@/hooks/useLiveData'
import { useLang } from '@/hooks/useLang'
import { cn } from '@/lib/cn'
import { formatPriceOr } from '@/lib/format'
import { destinationFromPrice } from '@/lib/pricing'
import { deleteDestination, listAllDestinations, setDestinationActive } from '@/services/destinations.service'
import type { Destination } from '@/types'
import { ADMIN_DESTINATION_NEW, adminDestinationPath } from '../admin-paths'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { PageHeader } from '../components/PageHeader'
import { Switch } from '../components/Switch'
import { IMAGE_WIDTH, optimizedImage } from '@/lib/image-url'

const normalize = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '')

export function DestinationsPage() {
  const { t } = useTranslation()
  const { l } = useLang()
  const { notify } = useToast()
  const [version, setVersion] = useState(0)
  const { staleData: list, loading, reload } = useAsync(`admin-destinations:${version}`, listAllDestinations)
  useLiveData(['destinations'], reload)
  const [query, setQuery] = useState('')
  const [toDelete, setToDelete] = useState<Destination | null>(null)
  const [deleting, setDeleting] = useState(false)
  const refresh = () => setVersion((v) => v + 1)

  const filtered = (list ?? []).filter((d) => normalize(`${d.name.es} ${d.name.en}`).includes(normalize(query.trim())))

  const toggleActive = async (d: Destination) => {
    try {
      await setDestinationActive(d.id, !d.active)
      notify(t(d.active ? 'admin.destinations.hidden' : 'admin.destinations.shown', { name: l(d.name) }))
      refresh()
    } catch {
      notify(t('admin.common.error'), 'error')
    }
  }

  const confirmDelete = async () => {
    if (!toDelete) return
    setDeleting(true)
    try {
      await deleteDestination(toDelete.id)
      notify(t('admin.destinations.deleted', { name: l(toDelete.name) }))
      setToDelete(null)
      refresh()
    } catch {
      notify(t('admin.common.error'), 'error')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('admin.destinations.title')}
        subtitle={t('admin.destinations.subtitle')}
        actions={
          <ButtonLink to={ADMIN_DESTINATION_NEW} icon={Plus}>
            {t('admin.destinations.new')}
          </ButtonLink>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="sm:w-80">
          <label htmlFor="dst-search" className="sr-only">
            {t('admin.common.search')}
          </label>
          <Input
            id="dst-search"
            type="search"
            icon={Search}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('admin.destinations.searchPh')}
          />
        </div>
        {list && <p className="text-sm text-ink-soft">{t('admin.destinations.count', { count: list.length })}</p>}
      </div>

      {!list && loading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-hidden>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-2xl bg-surface" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-line bg-surface/60 px-6 py-14 text-center">
          <MapPin size={40} className="text-icon" />
          <p className="text-ink-soft">{query ? t('admin.destinations.emptySearch') : t('admin.destinations.empty')}</p>
          {!query && (
            <ButtonLink to={ADMIN_DESTINATION_NEW} icon={Plus} size="sm">
              {t('admin.destinations.new')}
            </ButtonLink>
          )}
        </div>
      ) : (
        <motion.ul layout className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence initial={false}>
            {filtered.map((d) => (
              <DestinationAdminCard
                key={d.id}
                destination={d}
                onToggle={() => void toggleActive(d)}
                onDelete={() => setToDelete(d)}
              />
            ))}
          </AnimatePresence>
        </motion.ul>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title={t('admin.common.deleteTitle', { name: toDelete ? l(toDelete.name) : '' })}
        confirmLabel={t('admin.common.confirmDelete')}
        loadingLabel={t('admin.common.deleting')}
        danger
        loading={deleting}
        onConfirm={() => void confirmDelete()}
        onClose={() => setToDelete(null)}
      >
        <p>{t('admin.common.deleteText')}</p>
        <p className="text-sm text-ink-soft">{t('admin.destinations.deleteWarning')}</p>
      </ConfirmDialog>
    </div>
  )
}

function DestinationAdminCard({ destination: d, onToggle, onDelete }: { destination: Destination; onToggle: () => void; onDelete: () => void }) {
  const { t } = useTranslation()
  const { lang, l } = useLang()

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
      className={cn(
        'group flex flex-col overflow-hidden rounded-2xl border border-line/70 bg-surface shadow-soft transition-shadow hover:shadow-card',
        !d.active && 'opacity-75',
      )}
    >
      <Link to={adminDestinationPath(d.id)} className="relative block aspect-[16/8] overflow-hidden">
        <img
          src={optimizedImage(resolveImage(d.image), IMAGE_WIDTH.card)}
          alt={l(d.name)}
          loading="lazy"
          className={cn('h-full w-full object-cover transition-transform duration-500 group-hover:scale-105', !d.active && 'grayscale')}
        />
        <span
          className={cn(
            'absolute top-3 left-3 rounded-full px-2.5 py-1 text-xs font-bold shadow',
            d.active ? 'bg-emerald-500 text-white' : 'bg-ink/80 text-bg',
          )}
        >
          {d.active ? t('admin.common.active') : t('admin.common.inactive')}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-lg font-semibold">{d.name.es}</h3>
            <p className="truncate text-sm text-ink-soft">{d.name.en}</p>
          </div>
          <p className="shrink-0 text-right font-bold">
            {formatPriceOr(destinationFromPrice(d), lang, t('common.toQuoteShort'))}
          </p>
        </div>
        <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-soft">
          <Plane size={13} className="text-icon" /> {d.defaultAirport} · /reservar/{d.slug}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-line/60 pt-3">
          <Switch id={`dst-active-${d.id}`} checked={d.active} onChange={onToggle} aria-label={t('admin.common.activeLabel')} />
          <div className="flex items-center gap-1">
            {d.active && (
              <a
                href={`/reservar/${d.slug}`}
                target="_blank"
                rel="noreferrer"
                title={t('admin.common.viewOnSite')}
                aria-label={t('admin.common.viewOnSite')}
                className="grid size-9 place-items-center rounded-full text-ink-soft transition-colors hover:bg-surface-head hover:text-ink"
              >
                <ExternalLink size={17} />
              </a>
            )}
            <Link
              to={adminDestinationPath(d.id)}
              title={t('admin.common.edit')}
              aria-label={`${t('admin.common.edit')} ${l(d.name)}`}
              className="grid size-9 place-items-center rounded-full text-ink-soft transition-colors hover:bg-surface-head hover:text-ink"
            >
              <Pencil size={17} />
            </Link>
            <button
              type="button"
              onClick={onDelete}
              title={t('admin.common.delete')}
              aria-label={`${t('admin.common.delete')} ${l(d.name)}`}
              className="grid size-9 place-items-center rounded-full text-ink-soft transition-colors hover:bg-danger/10 hover:text-danger"
            >
              <Trash2 size={17} />
            </button>
          </div>
        </div>
      </div>
    </motion.li>
  )
}
