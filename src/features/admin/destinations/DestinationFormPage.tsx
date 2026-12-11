import { zodResolver } from '@hookform/resolvers/zod'
import { MapPin, Plus, Save, Trash2, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Controller, useFieldArray, useForm, useWatch, type Control, type FieldErrors, type UseFormRegister } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router-dom'
import { z } from 'zod'
import { resolveImage } from '@/assets/images'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { Input, Textarea } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { PageLoader, Spinner } from '@/components/ui/Spinner'
import { useToast } from '@/components/ui/toast-context'
import { airports } from '@/data/airports'
import { useAsync } from '@/hooks/useAsync'
import { useLang } from '@/hooks/useLang'
import { formatPrice } from '@/lib/format'
import { createDestination, deleteDestination, getDestinationById, slugify, updateDestination } from '@/services/destinations.service'
import { StorageFullError } from '@/services/mock-db'
import { listAllVehicles } from '@/services/vehicles.service'
import type { AirportCode, Destination, DestinationInput, Vehicle } from '@/types'
import { ADMIN_DESTINATIONS } from '../admin-paths'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { ImageUpload } from '../components/ImageUpload'
import { FormSection, PageHeader } from '../components/PageHeader'
import { Switch } from '../components/Switch'

const AIRPORT_CODES = ['HUX', 'PXM', 'OAX', 'ADO_HUX', 'ADO_PXM'] as const

/** Precio opcional: vacío = "a cotizar" */
const optionalPrice = z.string().refine((v) => v.trim() === '' || (/^\d+$/.test(v.trim()) && Number(v) > 0), 'validation.priceOptional')

const rateSchema = z.object({
  rateId: z.string(),
  zoneEs: z.string(),
  zoneEn: z.string(),
  origin: z.string(),
  prices: z.record(z.string(), z.object({ oneWay: optionalPrice, roundTrip: optionalPrice })),
})

const schema = z
  .object({
    nameEs: z.string().trim().min(2, 'validation.shortText').max(60),
    nameEn: z.string().trim().min(2, 'validation.shortText').max(60),
    descriptionEs: z.string().trim().min(5, 'validation.description').max(160, 'validation.description'),
    descriptionEn: z.string().trim().min(5, 'validation.description').max(160, 'validation.description'),
    defaultAirport: z.enum(AIRPORT_CODES),
    rates: z.array(rateSchema).min(1),
    image: z.string().min(1, 'admin.image.required'),
    active: z.boolean(),
  })
  .superRefine((v, ctx) => {
    // Con varias zonas, cada una necesita nombre (el cliente la elige al reservar)
    if (v.rates.length < 2) return
    v.rates.forEach((rate, i) => {
      if (rate.zoneEs.trim().length < 2) ctx.addIssue({ code: 'custom', path: ['rates', i, 'zoneEs'], message: 'validation.zoneName' })
      if (rate.zoneEn.trim().length < 2) ctx.addIssue({ code: 'custom', path: ['rates', i, 'zoneEn'], message: 'validation.zoneName' })
    })
  })
type FormValues = z.infer<typeof schema>
type RateForm = FormValues['rates'][number]

const str = (n: number | null | undefined) => (n === null || n === undefined ? '' : String(n))
const num = (s: string) => (s.trim() === '' ? null : Number(s))
const newRateId = () => `zona-${Date.now().toString(36)}`

const emptyRate = (vehicles: Vehicle[]): RateForm => ({
  rateId: newRateId(),
  zoneEs: '',
  zoneEn: '',
  origin: '',
  prices: Object.fromEntries(vehicles.map((v) => [v.id, { oneWay: '', roundTrip: '' }])),
})

const toForm = (d: Destination | undefined, vehicles: Vehicle[]): FormValues => ({
  nameEs: d?.name.es ?? '',
  nameEn: d?.name.en ?? '',
  descriptionEs: d?.description.es ?? '',
  descriptionEn: d?.description.en ?? '',
  defaultAirport: d?.defaultAirport ?? 'HUX',
  rates: d?.rates.length
    ? d.rates.map((r) => ({
        rateId: r.id,
        zoneEs: r.zone.es,
        zoneEn: r.zone.en,
        origin: r.origin ?? '',
        prices: Object.fromEntries(
          vehicles.map((v) => [v.id, { oneWay: str(r.prices[v.id]?.oneWay), roundTrip: str(r.prices[v.id]?.roundTrip) }]),
        ),
      }))
    : [emptyRate(vehicles)],
  image: d?.image ?? '',
  active: d?.active ?? true,
})

const toInput = (v: FormValues): DestinationInput => ({
  name: { es: v.nameEs.trim(), en: v.nameEn.trim() },
  description: { es: v.descriptionEs.trim(), en: v.descriptionEn.trim() },
  defaultAirport: v.defaultAirport as AirportCode,
  rates: v.rates.map((r) => ({
    id: r.rateId,
    // Con una sola zona, su nombre puede quedar vacío: se usa el del destino
    zone: { es: r.zoneEs.trim() || v.nameEs.trim(), en: r.zoneEn.trim() || v.nameEn.trim() },
    origin: (r.origin || null) as AirportCode | null,
    prices: Object.fromEntries(
      Object.entries(r.prices)
        .map(([vehicleId, p]) => [vehicleId, { oneWay: num(p.oneWay), roundTrip: num(p.roundTrip) }] as const)
        .filter(([, p]) => p.oneWay !== null || p.roundTrip !== null),
    ),
  })),
  image: v.image,
  active: v.active,
})

/** Alta (/destinos/nuevo) y edición (/destinos/:id) */
export function DestinationFormPage() {
  const { t } = useTranslation()
  const { id } = useParams()
  const { data, loading } = useAsync(`admin-destination:${id ?? 'new'}`, async () => {
    const [destination, vehicles] = await Promise.all([id ? getDestinationById(id) : Promise.resolve(null), listAllVehicles()])
    return { destination, vehicles }
  })

  if (loading || !data) return <PageLoader label={t('common.loading')} />
  if (id && !data.destination) {
    return (
      <div className="space-y-4 py-16 text-center">
        <p className="text-ink-soft">{t('admin.common.notFound')}</p>
        <Button variant="soft" onClick={() => history.back()}>
          {t('admin.common.back')}
        </Button>
      </div>
    )
  }
  return <DestinationForm key={id ?? 'new'} destination={data.destination ?? undefined} vehicles={data.vehicles} />
}

function DestinationForm({ destination, vehicles }: { destination?: Destination; vehicles: Vehicle[] }) {
  const { t } = useTranslation()
  const { lang } = useLang()
  const { notify } = useToast()
  const navigate = useNavigate()
  const isEdit = !!destination
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: toForm(destination, vehicles), mode: 'onTouched' })
  const { fields, append, remove } = useFieldArray({ control, name: 'rates' })

  const preview = useWatch({ control })
  const previewName = (lang === 'es' ? preview.nameEs : preview.nameEn) || t('admin.destinations.namePh')
  const slugPreview = destination?.slug ?? (slugify(preview.nameEs ?? '') || '…')
  const previewPrices = (preview.rates ?? [])
    .flatMap((r) => Object.values(r?.prices ?? {}).map((p) => Number(p?.oneWay)))
    .filter((n) => n > 0)
  const previewFrom = previewPrices.length ? Math.min(...previewPrices) : null

  const onSubmit = async (values: FormValues) => {
    try {
      const saved = isEdit ? await updateDestination(destination.id, toInput(values)) : await createDestination(toInput(values))
      notify(t(isEdit ? 'admin.destinations.updated' : 'admin.destinations.created', { name: saved.name[lang] }))
      navigate(ADMIN_DESTINATIONS)
    } catch (error) {
      notify(t(error instanceof StorageFullError ? 'admin.common.storageFull' : 'admin.common.error'), 'error')
    }
  }

  const onDelete = async () => {
    if (!destination) return
    setDeleting(true)
    try {
      await deleteDestination(destination.id)
      notify(t('admin.destinations.deleted', { name: destination.name[lang] }))
      navigate(ADMIN_DESTINATIONS)
    } catch {
      notify(t('admin.common.error'), 'error')
      setDeleting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <PageHeader
        back={{ to: ADMIN_DESTINATIONS, label: t('admin.destinations.title') }}
        title={isEdit ? t('admin.destinations.editTitle') : t('admin.destinations.newTitle')}
        subtitle={isEdit ? destination.name[lang] : undefined}
        actions={
          isEdit && (
            <Button variant="soft" icon={Trash2} onClick={() => setConfirmDelete(true)} className="text-danger hover:border-danger">
              {t('admin.common.delete')}
            </Button>
          )
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-6">
          <FormSection title={t('admin.destinations.sectionInfo')}>
            <div className="grid gap-4 md:grid-cols-2">
              <Field id="nameEs" label={`${t('admin.destinations.name')} · ${t('admin.common.es')}`} error={errors.nameEs?.message}>
                <Input id="nameEs" placeholder={t('admin.destinations.namePh')} invalid={!!errors.nameEs} {...register('nameEs')} />
              </Field>
              <Field id="nameEn" label={`${t('admin.destinations.name')} · ${t('admin.common.en')}`} error={errors.nameEn?.message}>
                <Input id="nameEn" placeholder={t('admin.destinations.namePhEn')} invalid={!!errors.nameEn} {...register('nameEn')} />
              </Field>
              <Field id="descriptionEs" label={`${t('admin.destinations.description')} · ${t('admin.common.es')}`} error={errors.descriptionEs?.message}>
                <Textarea
                  id="descriptionEs"
                  rows={3}
                  maxLength={160}
                  placeholder={t('admin.destinations.descriptionPh')}
                  invalid={!!errors.descriptionEs}
                  {...register('descriptionEs')}
                />
              </Field>
              <Field id="descriptionEn" label={`${t('admin.destinations.description')} · ${t('admin.common.en')}`} error={errors.descriptionEn?.message}>
                <Textarea
                  id="descriptionEn"
                  rows={3}
                  maxLength={160}
                  placeholder={t('admin.destinations.descriptionPhEn')}
                  invalid={!!errors.descriptionEn}
                  {...register('descriptionEn')}
                />
              </Field>
            </div>
            <p className="text-xs text-ink-soft">
              <span className="font-semibold">{t('admin.destinations.slug')}:</span> /reservar/{slugPreview}
              {!isEdit && <> · {t('admin.destinations.slugAuto')}</>}
            </p>
          </FormSection>

          <FormSection title={t('admin.destinations.sectionPrice')}>
            <Field id="defaultAirport" label={t('admin.destinations.airport')} hint={t('admin.destinations.airportHelp')}>
              <Select id="defaultAirport" options={airports.map((a) => ({ value: a.code, label: a.name[lang] }))} {...register('defaultAirport')} />
            </Field>
          </FormSection>

          {/* Tarifas por zona y vehículo */}
          <FormSection title={t('admin.destinations.sectionRates')}>
            <p className="text-sm text-ink-soft">{t('admin.destinations.ratesHelp')}</p>
            <AnimatePresence initial={false}>
              {fields.map((field, index) => (
                <motion.div
                  key={field.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <RateEditor
                    index={index}
                    vehicles={vehicles}
                    register={register}
                    control={control}
                    errors={errors}
                    multiple={fields.length > 1}
                    onRemove={() => remove(index)}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
            <p className="text-xs text-ink-soft">{t('admin.destinations.zoneHelp')}</p>
            <Button variant="soft" icon={Plus} onClick={() => append(emptyRate(vehicles))}>
              {t('admin.destinations.addZone')}
            </Button>
          </FormSection>

          <FormSection title={t('admin.destinations.sectionImage')}>
            <Controller
              control={control}
              name="image"
              render={({ field }) => (
                <ImageUpload id="destination-image" folder="destinations" value={field.value} onChange={field.onChange} error={errors.image?.message} aspect="aspect-[12/5]" />
              )}
            />
          </FormSection>

          <FormSection title={t('admin.destinations.sectionVisibility')}>
            <Switch id="active" label={t('admin.common.activeLabel')} description={t('admin.common.activeHelp')} {...register('active')} />
          </FormSection>
        </div>

        {/* Vista previa como se verá en "Nuestros destinos populares" */}
        <aside className="space-y-3 lg:sticky lg:top-24">
          <p className="text-sm font-semibold text-ink-soft">{t('admin.common.preview')}</p>
          <div className="overflow-hidden rounded-2xl border border-tint-line/70 bg-tint shadow-card">
            <div className="aspect-[12/5] overflow-hidden bg-surface-head">
              {preview.image && <img src={resolveImage(preview.image)} alt="" className="h-full w-full object-cover" />}
            </div>
            <div className="px-4 pt-3 pb-4">
              <h3 className="flex items-center gap-2 text-xl font-semibold">
                <MapPin size={22} className="shrink-0 fill-icon/15 text-icon" />
                <span className="truncate">{previewName}</span>
              </h3>
              <div className="mt-2 flex items-center justify-between gap-3">
                <p className="text-[0.95rem]">
                  {previewFrom === null ? (
                    <strong>{t('common.toQuote')}</strong>
                  ) : (
                    <>
                      {t('common.from')} <strong>{formatPrice(previewFrom, lang)}</strong>
                    </>
                  )}
                </p>
                <span className="rounded-full bg-accent px-3.5 py-1.5 text-sm font-semibold text-on-accent">{t('common.book')} →</span>
              </div>
            </div>
          </div>
          {!preview.active && <p className="text-sm text-ink-soft">{t('admin.common.inactive')} · {t('admin.common.activeHelp')}</p>}

          <Button type="submit" size="lg" disabled={isSubmitting} className="w-full text-base">
            {isSubmitting ? (
              <span className="inline-flex items-center gap-2">
                <Spinner /> {t('admin.common.saving')}
              </span>
            ) : (
              <span className="inline-flex items-center gap-2">
                <Save size={18} /> {isEdit ? t('admin.common.save') : t('admin.destinations.new')}
              </span>
            )}
          </Button>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title={t('admin.common.deleteTitle', { name: destination?.name[lang] ?? '' })}
        confirmLabel={t('admin.common.confirmDelete')}
        loadingLabel={t('admin.common.deleting')}
        danger
        loading={deleting}
        onConfirm={() => void onDelete()}
        onClose={() => setConfirmDelete(false)}
      >
        <p>{t('admin.common.deleteText')}</p>
        <p className="text-sm text-ink-soft">{t('admin.destinations.deleteWarning')}</p>
      </ConfirmDialog>
    </form>
  )
}

interface RateEditorProps {
  index: number
  vehicles: Vehicle[]
  register: UseFormRegister<FormValues>
  control: Control<FormValues>
  errors: FieldErrors<FormValues>
  multiple: boolean
  onRemove: () => void
}

/** Una zona: nombre ES/EN, origen y tabla de precios por vehículo */
function RateEditor({ index, vehicles, register, errors, multiple, onRemove }: RateEditorProps) {
  const { t } = useTranslation()
  const { lang } = useLang()
  const rateErrors = errors.rates?.[index]
  const id = (field: string) => `rates-${index}-${field}`

  return (
    <div className="space-y-4 rounded-2xl border border-line bg-field p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="font-semibold">
          {t('admin.destinations.zone')} {index + 1}
        </p>
        {multiple && (
          <button
            type="button"
            onClick={onRemove}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold text-danger transition-colors hover:bg-danger/10"
          >
            <X size={15} /> {t('admin.destinations.removeZone')}
          </button>
        )}
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <Field id={id('zoneEs')} label={`${t('admin.destinations.zone')} · ${t('admin.common.es')}`} error={rateErrors?.zoneEs?.message} optional={!multiple}>
          <Input id={id('zoneEs')} placeholder="Ej. Zona hotelera" invalid={!!rateErrors?.zoneEs} {...register(`rates.${index}.zoneEs`)} />
        </Field>
        <Field id={id('zoneEn')} label={`${t('admin.destinations.zone')} · ${t('admin.common.en')}`} error={rateErrors?.zoneEn?.message} optional={!multiple}>
          <Input id={id('zoneEn')} placeholder="e.g. Hotel zone" invalid={!!rateErrors?.zoneEn} {...register(`rates.${index}.zoneEn`)} />
        </Field>
        <Field id={id('origin')} label={t('admin.destinations.origin')}>
          <Select
            id={id('origin')}
            options={[{ value: '', label: t('admin.destinations.originAny') }, ...airports.map((a) => ({ value: a.code, label: a.name[lang] }))]}
            {...register(`rates.${index}.origin`)}
          />
        </Field>
      </div>

      {/* Tabla de precios por vehículo */}
      <div className="space-y-2">
        <div className="grid grid-cols-[minmax(0,1fr)_6.5rem_6.5rem] gap-2 text-xs font-semibold tracking-wide text-ink-soft uppercase sm:grid-cols-[minmax(0,1fr)_8rem_8rem]">
          <span>{t('admin.destinations.vehicle')}</span>
          <span className="text-right">{t('admin.destinations.oneWay')}</span>
          <span className="text-right">{t('admin.destinations.roundTrip')}</span>
        </div>
        {vehicles.map((v) => {
          const priceErrors = rateErrors?.prices?.[v.id]
          return (
            <div key={v.id} className="grid grid-cols-[minmax(0,1fr)_6.5rem_6.5rem] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_8rem_8rem]">
              <div className="min-w-0 leading-tight">
                <p className="truncate text-sm font-semibold">{v.category[lang]}</p>
                <p className="truncate text-xs text-ink-soft">
                  {v.model} · 1–{v.maxPassengers}
                  {!v.active && <span className="ml-1 rounded bg-surface-head px-1">{t('admin.destinations.inactiveVehicle')}</span>}
                </p>
              </div>
              <Input
                aria-label={`${v.category[lang]} · ${t('admin.destinations.oneWay')}`}
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                placeholder={t('admin.destinations.oneWayPh')}
                invalid={!!priceErrors?.oneWay}
                className="h-10 px-2 text-right tabular-nums sm:px-3"
                {...register(`rates.${index}.prices.${v.id}.oneWay`)}
              />
              <Input
                aria-label={`${v.category[lang]} · ${t('admin.destinations.roundTrip')}`}
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                placeholder={t('admin.destinations.roundTripPh')}
                invalid={!!priceErrors?.roundTrip}
                className="h-10 px-2 text-right tabular-nums sm:px-3"
                {...register(`rates.${index}.prices.${v.id}.roundTrip`)}
              />
            </div>
          )
        })}
        {rateErrors?.prices && (
          <p role="alert" className="text-xs font-medium text-danger">
            {t('validation.priceOptional')}
          </p>
        )}
      </div>
    </div>
  )
}
