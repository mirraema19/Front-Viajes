import { Briefcase, Car, Pencil, Plus, Search, Trash2, User } from 'lucide-react'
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
import { deleteVehicle, listAllVehicles, setVehicleActive } from '@/services/vehicles.service'
import type { Vehicle } from '@/types'
import { ADMIN_VEHICLE_NEW, adminVehiclePath } from '../admin-paths'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { PageHeader } from '../components/PageHeader'
import { Switch } from '../components/Switch'
import { IMAGE_WIDTH, optimizedImage } from '@/lib/image-url'

const normalize = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '')

export function VehiclesPage() {
  const { t } = useTranslation()
  const { notify } = useToast()
  const [version, setVersion] = useState(0)
  const { staleData: list, loading, reload } = useAsync(`admin-vehicles:${version}`, listAllVehicles)
  useLiveData(['vehicles'], reload)
  const [query, setQuery] = useState('')
  const [toDelete, setToDelete] = useState<Vehicle | null>(null)
  const [deleting, setDeleting] = useState(false)
  const refresh = () => setVersion((v) => v + 1)

  const activeCount = (list ?? []).filter((v) => v.active).length
  const isLastActive = (v: Vehicle) => v.active && activeCount <= 1
  const filtered = (list ?? []).filter((v) =>
    normalize(`${v.model} ${v.category.es} ${v.category.en}`).includes(normalize(query.trim())),
  )

  const toggleActive = async (v: Vehicle) => {
    if (isLastActive(v)) {
      notify(t('admin.vehicles.lastActive'), 'error')
      return
    }
    try {
      await setVehicleActive(v.id, !v.active)
      notify(t(v.active ? 'admin.vehicles.hidden' : 'admin.vehicles.shown', { name: v.model }))
      refresh()
    } catch {
      notify(t('admin.common.error'), 'error')
    }
  }

  const askDelete = (v: Vehicle) => {
    if (isLastActive(v)) notify(t('admin.vehicles.lastActive'), 'error')
    else setToDelete(v)
  }

  const confirmDelete = async () => {
    if (!toDelete) return
    setDeleting(true)
    try {
      await deleteVehicle(toDelete.id)
      notify(t('admin.vehicles.deleted', { name: toDelete.model }))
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
        title={t('admin.vehicles.title')}
        subtitle={t('admin.vehicles.subtitle')}
        actions={
          <ButtonLink to={ADMIN_VEHICLE_NEW} icon={Plus}>
            {t('admin.vehicles.new')}
          </ButtonLink>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="sm:w-80">
          <label htmlFor="veh-search" className="sr-only">
            {t('admin.common.search')}
          </label>
          <Input
            id="veh-search"
            type="search"
            icon={Search}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('admin.vehicles.searchPh')}
          />
        </div>
        {list && <p className="text-sm text-ink-soft">{t('admin.vehicles.count', { count: list.length })}</p>}
      </div>

      {!list && loading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4" aria-hidden>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-2xl bg-surface" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-line bg-surface/60 px-6 py-14 text-center">
          <Car size={40} className="text-icon" />
          <p className="text-ink-soft">{query ? t('admin.vehicles.emptySearch') : t('admin.vehicles.empty')}</p>
          {!query && (
            <ButtonLink to={ADMIN_VEHICLE_NEW} icon={Plus} size="sm">
              {t('admin.vehicles.new')}
            </ButtonLink>
          )}
        </div>
      ) : (
        <motion.ul layout className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <AnimatePresence initial={false}>
            {filtered.map((v) => (
              <VehicleAdminCard key={v.id} vehicle={v} onToggle={() => void toggleActive(v)} onDelete={() => askDelete(v)} />
            ))}
          </AnimatePresence>
        </motion.ul>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title={t('admin.common.deleteTitle', { name: toDelete?.model ?? '' })}
        confirmLabel={t('admin.common.confirmDelete')}
        loadingLabel={t('admin.common.deleting')}
        danger
        loading={deleting}
        onConfirm={() => void confirmDelete()}
        onClose={() => setToDelete(null)}
      >
        <p>{t('admin.common.deleteText')}</p>
      </ConfirmDialog>
    </div>
  )
}

function VehicleAdminCard({ vehicle: v, onToggle, onDelete }: { vehicle: Vehicle; onToggle: () => void; onDelete: () => void }) {
  const { t } = useTranslation()
  const { lang } = useLang()

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
      className={cn(
        'group flex flex-col overflow-hidden rounded-2xl border border-line/70 bg-surface shadow-soft transition-shadow hover:shadow-card',
        !v.active && 'opacity-75',
      )}
    >
      <Link
        to={adminVehiclePath(v.id)}
        className="relative grid aspect-[16/10] place-items-center bg-gradient-to-b from-field to-surface-head/60 p-4"
      >
        <img
          src={optimizedImage(resolveImage(v.image), IMAGE_WIDTH.vehicle)}
          alt={v.model}
          loading="lazy"
          className={cn('max-h-full w-full object-contain transition-transform duration-500 group-hover:scale-105', !v.active && 'grayscale')}
        />
        <span
          className={cn(
            'absolute top-3 left-3 rounded-full px-2.5 py-1 text-xs font-bold shadow',
            v.active ? 'bg-emerald-500 text-white' : 'bg-ink/80 text-bg',
          )}
        >
          {v.active ? t('admin.common.active') : t('admin.common.inactive')}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="truncate text-lg font-semibold">{v.model}</h3>
        <p className="truncate text-sm text-ink-soft">{v.category[lang]}</p>
        <div className="mt-2 space-y-1 text-sm">
          <p className="flex items-center gap-2">
            <User size={15} className="fill-icon text-icon" />
            {t('admin.vehicles.passengers', { min: v.minPassengers, max: v.maxPassengers })}
          </p>
          <p className="flex items-center gap-2">
            <Briefcase size={15} className="fill-icon/30 text-icon" />
            {t('admin.vehicles.luggage', { count: v.maxLuggage })}
          </p>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-line/60 pt-3">
          <Switch id={`veh-active-${v.id}`} checked={v.active} onChange={onToggle} aria-label={t('admin.vehicles.activeLabel')} />
          <div className="flex items-center gap-1">
            <Link
              to={adminVehiclePath(v.id)}
              title={t('admin.common.edit')}
              aria-label={`${t('admin.common.edit')} ${v.model}`}
              className="grid size-9 place-items-center rounded-full text-ink-soft transition-colors hover:bg-surface-head hover:text-ink"
            >
              <Pencil size={17} />
            </Link>
            <button
              type="button"
              onClick={onDelete}
              title={t('admin.common.delete')}
              aria-label={`${t('admin.common.delete')} ${v.model}`}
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
