import {
  ArrowLeft,
  CalendarClock,
  Car,
  Copy,
  ExternalLink,
  History,
  Luggage,
  Mail,
  MapPin,
  MessageSquareText,
  PlaneLanding,
  PlaneTakeoff,
  UserRound,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { motion } from 'motion/react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation, useParams } from 'react-router-dom'
import { WhatsAppIcon } from '@/components/icons'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { PageLoader, Spinner } from '@/components/ui/Spinner'
import { useToast } from '@/components/ui/toast-context'
import { airports } from '@/data/airports'
import { useAsync } from '@/hooks/useAsync'
import { useLiveData } from '@/hooks/useLiveData'
import { useLang } from '@/hooks/useLang'
import { cn } from '@/lib/cn'
import { formatDate, formatPriceOr, formatTime } from '@/lib/format'
import { destinationName, findVehicle, onlyDigits, STATUS_TRANSITIONS, vehicleLabel } from '@/lib/reservation'
import { getReservation, updateReservationStatus } from '@/services/reservations.service'
import type { Reservation, ReservationStatus } from '@/types'
import { ADMIN_HOME } from '../admin-paths'
import { StatusBadge } from './StatusBadge'
import { STATUS_STYLES } from './status-styles'

export function ReservationDetailPage() {
  const { t } = useTranslation()
  const { id = '' } = useParams()
  const location = useLocation()
  const [version, setVersion] = useState(0)
  const { staleData, loading, reload } = useAsync(`reservation:${id}:${version}`, () => getReservation(id))
  useLiveData(['reservations', 'destinations', 'vehicles'], reload)

  // Conserva los filtros del listado al regresar
  const backTo = (location.state as { from?: string } | null)?.from ?? ADMIN_HOME

  if (loading && staleData === undefined) return <PageLoader label={t('common.loading')} />

  if (!staleData) {
    return (
      <div className="flex flex-col items-center gap-4 py-20 text-center">
        <p className="text-lg text-ink-soft">{t('admin.detail.notFound')}</p>
        <Link to={ADMIN_HOME} className="font-semibold text-brand hover:underline">
          {t('admin.detail.back')}
        </Link>
      </div>
    )
  }

  return <ReservationDetail reservation={staleData} backTo={backTo} onUpdated={() => setVersion((v) => v + 1)} />
}

function ReservationDetail({ reservation: r, backTo, onUpdated }: { reservation: Reservation; backTo: string; onUpdated: () => void }) {
  const { t } = useTranslation()
  const { lang, l } = useLang()
  const { notify } = useToast()
  const [target, setTarget] = useState<ReservationStatus | null>(null)
  const [saving, setSaving] = useState(false)

  const airportName = (code?: string) => {
    const airport = airports.find((a) => a.code === code)
    return airport ? l(airport.name) : '—'
  }
  const vehicle = findVehicle(r.group.vehicle)
  const transitions = STATUS_TRANSITIONS[r.status]
  const phoneDigits = onlyDigits(r.contact.phone)

  const applyStatus = async () => {
    if (!target) return
    setSaving(true)
    try {
      await updateReservationStatus(r.id, target)
      notify(t('admin.detail.updated', { folio: r.folio, status: t(`admin.status.${target}`) }))
      setTarget(null)
      onUpdated()
    } catch {
      notify(t('admin.detail.updateError'), 'error')
    } finally {
      setSaving(false)
    }
  }

  const copyFolio = async () => {
    try {
      await navigator.clipboard.writeText(r.folio)
      notify(t('admin.detail.copied'), 'info')
    } catch {
      /* portapapeles no disponible */
    }
  }

  return (
    <div className="space-y-6">
      <Link
        to={backTo}
        className="inline-flex items-center gap-2 text-sm font-semibold text-ink-soft transition-colors hover:text-brand"
      >
        <ArrowLeft size={18} />
        {t('admin.detail.back')}
      </Link>

      {/* Encabezado */}
      <header className="flex flex-col gap-4 rounded-3xl border border-line/70 bg-surface p-5 shadow-soft sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-mono text-2xl font-bold sm:text-3xl">{r.folio}</h1>
            <button
              type="button"
              onClick={copyFolio}
              aria-label={t('admin.detail.copy')}
              title={t('admin.detail.copy')}
              className="grid size-9 place-items-center rounded-full text-ink-soft transition-colors hover:bg-surface-head hover:text-ink"
            >
              <Copy size={17} />
            </button>
            <motion.span key={r.status} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
              <StatusBadge status={r.status} size="md" />
            </motion.span>
          </div>
          <p className="mt-1 text-sm text-ink-soft">
            {t('admin.detail.createdAt', { date: formatDate(r.createdAt.slice(0, 10), lang) })}
          </p>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-sm text-ink-soft">{t('admin.detail.price')}</p>
          <p className="font-display text-3xl font-bold">{formatPriceOr(r.estimatedPrice, lang, t('common.toQuoteShort'))}</p>
        </div>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-6">
          {/* Viaje */}
          <Card icon={MapPin} title={t('admin.detail.trip')}>
            <Rows>
              <Row label={t('admin.detail.destination')} value={destinationName(r.destinationSlug, lang)} />
              <Row label={t('admin.detail.type')} value={`${t(`transfer.${r.transferType}`)} · ${t(`transfer.${r.transferType}Route`)}`} />
              {r.zone && <Row label={t('admin.detail.zone')} value={l(r.zone.name)} />}
            </Rows>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {r.arrival && (
                <SubCard icon={PlaneLanding} title={t('admin.detail.arrival')}>
                  <Row label={t('admin.detail.date')} value={formatDate(r.arrival.date, lang)} />
                  <Row label={t('admin.detail.time')} value={formatTime(r.arrival.time, lang)} />
                  <Row label={t('admin.detail.airport')} value={airportName(r.arrival.airport)} />
                  {r.arrival.flightNumber && (
                    <Row label={t('admin.detail.flight')} value={`${r.arrival.airline} · ${r.arrival.flightNumber}`} />
                  )}
                  <Row
                    label={t('admin.detail.hotel')}
                    value={
                      <>
                        {r.arrival.hotelName}
                        {r.arrival.hotelMapsUrl && (
                          <a
                            href={r.arrival.hotelMapsUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="ml-2 inline-flex items-center gap-1 text-brand hover:underline"
                          >
                            {t('admin.detail.mapsLink')} <ExternalLink size={12} />
                          </a>
                        )}
                      </>
                    }
                  />
                </SubCard>
              )}
              {r.departure && (
                <SubCard icon={PlaneTakeoff} title={t('admin.detail.departure')}>
                  <Row label={t('admin.detail.date')} value={formatDate(r.departure.date, lang)} />
                  <Row label={t('admin.detail.pickup')} value={formatTime(r.departure.pickupTime, lang)} />
                  <Row label={t('admin.detail.flightTime')} value={formatTime(r.departure.flightTime, lang)} />
                  <Row label={t('admin.detail.airport')} value={airportName(r.departure.airport)} />
                  <Row label={t('admin.detail.hotel')} value={r.departure.hotel} />
                </SubCard>
              )}
            </div>
          </Card>

          {/* Grupo */}
          <Card icon={Users} title={t('admin.detail.group')}>
            <div className="grid gap-3 sm:grid-cols-3">
              <Stat icon={Users} label={t('admin.detail.passengers')} value={r.group.passengers} />
              <Stat icon={Luggage} label={t('admin.detail.luggage')} value={r.group.luggage} />
              <Stat icon={Car} label={t('admin.detail.vehicle')} value={vehicle ? `${vehicleLabel(vehicle, lang)} · ${vehicle.model}` : r.group.vehicle} />
            </div>
            {r.group.preferLargerVehicle && <p className="mt-3 text-sm text-ink-soft">✓ {t('admin.detail.preferLarger')}</p>}
          </Card>

          {/* Notas */}
          <Card icon={MessageSquareText} title={t('admin.detail.notes')}>
            <p className={cn('whitespace-pre-line', !r.notes && 'text-ink-soft italic')}>{r.notes || t('admin.detail.noNotes')}</p>
          </Card>
        </div>

        <div className="space-y-6 lg:sticky lg:top-24">
          {/* Acciones de estado */}
          <Card icon={CalendarClock} title={t('admin.detail.actions')}>
            {transitions.length === 0 ? (
              <p className="text-sm text-ink-soft">{t('admin.detail.noActions')}</p>
            ) : (
              <div className="flex flex-col gap-2">
                {transitions.map((status) => {
                  const Icon = STATUS_STYLES[status].icon
                  return (
                    <Button
                      key={status}
                      variant={status === 'cancelled' ? 'soft' : status === 'confirmed' ? 'primary' : 'brand'}
                      icon={Icon}
                      onClick={() => setTarget(status)}
                      className={cn('w-full justify-start', status === 'cancelled' && 'text-danger hover:border-danger')}
                    >
                      {t(`admin.detail.to.${status}`)}
                    </Button>
                  )
                })}
              </div>
            )}
          </Card>

          {/* Cliente */}
          <Card icon={UserRound} title={t('admin.detail.client')}>
            <p className="text-lg font-semibold">{r.contact.fullName}</p>
            <Rows className="mt-2">
              <Row label={t('admin.detail.email')} value={<span className="break-all">{r.contact.email}</span>} />
              <Row label={t('admin.detail.phone')} value={r.contact.phone} />
              <Row label={t('admin.detail.language')} value={t(`lang.${r.contact.preferredLanguage}`)} />
            </Rows>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <a
                href={`https://wa.me/${phoneDigits}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#25D366] text-sm font-semibold text-white transition-[filter] hover:brightness-110"
              >
                <WhatsAppIcon size={17} /> {t('admin.detail.whatsapp')}
              </a>
              <a
                href={`mailto:${r.contact.email}?subject=${encodeURIComponent(r.folio)}`}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-line bg-field text-sm font-semibold transition-colors hover:bg-surface-head"
              >
                <Mail size={16} /> {t('admin.detail.sendEmail')}
              </a>
            </div>
          </Card>

          {/* Historial */}
          <Card icon={History} title={t('admin.detail.history')}>
            <ul className="space-y-1 text-sm text-ink-soft">
              <li>{t('admin.detail.createdAt', { date: new Date(r.createdAt).toLocaleString(lang === 'es' ? 'es-MX' : 'en-US') })}</li>
              <li>{t('admin.detail.updatedAt', { date: new Date(r.updatedAt).toLocaleString(lang === 'es' ? 'es-MX' : 'en-US') })}</li>
            </ul>
          </Card>
        </div>
      </div>

      {/* Confirmación de cambio de estado */}
      <Modal open={target !== null} onClose={() => !saving && setTarget(null)} title={t('admin.detail.confirmTitle')}>
        {target && (
          <div className="space-y-5">
            <p>{t('admin.detail.confirmText', { folio: r.folio, status: t(`admin.status.${target}`) })}</p>
            <div className="flex items-center gap-3">
              <StatusBadge status={r.status} />
              <span aria-hidden>→</span>
              <StatusBadge status={target} />
            </div>
            {target === 'cancelled' && (
              <p className="rounded-xl bg-danger/10 px-4 py-3 text-sm font-medium text-danger">{t('admin.detail.cancelWarning')}</p>
            )}
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="ghost" onClick={() => setTarget(null)} disabled={saving}>
                {t('admin.detail.keep')}
              </Button>
              <Button variant={target === 'cancelled' ? 'danger' : 'primary'} onClick={applyStatus} disabled={saving}>
                {saving ? (
                  <span className="inline-flex items-center gap-2">
                    <Spinner size={16} /> {t('admin.detail.apply')}
                  </span>
                ) : (
                  t('admin.detail.apply')
                )}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

function Card({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line/70 bg-surface shadow-soft">
      <header className="flex items-center gap-2.5 rounded-t-2xl bg-surface-head px-5 py-3">
        <Icon size={20} className="text-icon" />
        <h2 className="font-semibold">{title}</h2>
      </header>
      <div className="p-5">{children}</div>
    </section>
  )
}

function SubCard({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-line bg-field p-4">
      <h3 className="mb-2 flex items-center gap-2 font-semibold">
        <Icon size={18} className="text-icon" /> {title}
      </h3>
      <Rows>{children}</Rows>
    </div>
  )
}

function Rows({ children, className }: { children: ReactNode; className?: string }) {
  return <dl className={cn('space-y-1.5 text-sm', className)}>{children}</dl>
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
      <dt className="shrink-0 text-ink-soft sm:w-32">{label}</dt>
      <dd className="min-w-0 font-medium">{value || '—'}</dd>
    </div>
  )
}

function Stat({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: ReactNode }) {
  return (
    <div className="rounded-xl border border-line bg-field p-3">
      <p className="flex items-center gap-1.5 text-xs text-ink-soft">
        <Icon size={14} className="text-icon" /> {label}
      </p>
      <p className="mt-1 font-semibold">{value}</p>
    </div>
  )
}
