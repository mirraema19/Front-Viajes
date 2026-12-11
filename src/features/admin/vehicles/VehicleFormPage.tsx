import { zodResolver } from '@hookform/resolvers/zod'
import { Briefcase, Save, Trash2, User } from 'lucide-react'
import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router-dom'
import { z } from 'zod'
import { resolveImage } from '@/assets/images'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { PageLoader, Spinner } from '@/components/ui/Spinner'
import { useToast } from '@/components/ui/toast-context'
import { useAsync } from '@/hooks/useAsync'
import { useLang } from '@/hooks/useLang'
import { StorageFullError, vehiclesTable } from '@/services/mock-db'
import { createVehicle, deleteVehicle, getVehicleById, updateVehicle } from '@/services/vehicles.service'
import type { Vehicle, VehicleInput } from '@/types'
import { ADMIN_VEHICLES } from '../admin-paths'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { ImageUpload } from '../components/ImageUpload'
import { FormSection, PageHeader } from '../components/PageHeader'
import { Switch } from '../components/Switch'

const intIn = (min: number, max: number) =>
  z.string().refine((v) => /^\d+$/.test(v.trim()) && Number(v) >= min && Number(v) <= max, 'validation.integer')

const schema = z
  .object({
    model: z.string().trim().min(2, 'validation.shortText').max(40),
    categoryEs: z.string().trim().min(2, 'validation.shortText').max(30),
    categoryEn: z.string().trim().min(2, 'validation.shortText').max(30),
    minPassengers: intIn(1, 99),
    maxPassengers: intIn(1, 99),
    maxLuggage: intIn(0, 99),
    image: z.string().min(1, 'admin.image.required'),
    active: z.boolean(),
  })
  .refine((v) => Number(v.minPassengers) <= Number(v.maxPassengers), { path: ['minPassengers'], message: 'validation.minMax' })
type FormValues = z.infer<typeof schema>

const toForm = (v?: Vehicle): FormValues => ({
  model: v?.model ?? '',
  categoryEs: v?.category.es ?? '',
  categoryEn: v?.category.en ?? '',
  minPassengers: v ? String(v.minPassengers) : '1',
  maxPassengers: v ? String(v.maxPassengers) : '',
  maxLuggage: v ? String(v.maxLuggage) : '',
  image: v?.image ?? '',
  active: v?.active ?? true,
})

const toInput = (v: FormValues): VehicleInput => ({
  model: v.model.trim(),
  category: { es: v.categoryEs.trim(), en: v.categoryEn.trim() },
  minPassengers: Number(v.minPassengers),
  maxPassengers: Number(v.maxPassengers),
  maxLuggage: Number(v.maxLuggage),
  image: v.image,
  active: v.active,
})

/** ¿Es el único vehículo activo? (no se puede ocultar ni eliminar: el sitio se quedaría sin flota) */
const isOnlyActive = (id: string) => {
  const active = vehiclesTable.all().filter((v) => v.active)
  return active.length === 1 && active[0].id === id
}

/** Alta (/vehiculos/nuevo) y edición (/vehiculos/:id) */
export function VehicleFormPage() {
  const { t } = useTranslation()
  const { id } = useParams()
  const { data, loading } = useAsync(`admin-vehicle:${id ?? 'new'}`, () => (id ? getVehicleById(id) : Promise.resolve(null)))

  if (id && loading) return <PageLoader label={t('common.loading')} />
  if (id && !data) {
    return (
      <div className="space-y-4 py-16 text-center">
        <p className="text-ink-soft">{t('admin.common.notFound')}</p>
        <Button variant="soft" onClick={() => history.back()}>
          {t('admin.common.back')}
        </Button>
      </div>
    )
  }
  return <VehicleForm key={id ?? 'new'} vehicle={data ?? undefined} />
}

function VehicleForm({ vehicle }: { vehicle?: Vehicle }) {
  const { t } = useTranslation()
  const { lang } = useLang()
  const { notify } = useToast()
  const navigate = useNavigate()
  const isEdit = !!vehicle
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: toForm(vehicle), mode: 'onTouched' })
  const preview = useWatch({ control })

  const onSubmit = async (values: FormValues) => {
    if (isEdit && !values.active && isOnlyActive(vehicle.id)) {
      notify(t('admin.vehicles.lastActive'), 'error')
      return
    }
    try {
      const saved = isEdit ? await updateVehicle(vehicle.id, toInput(values)) : await createVehicle(toInput(values))
      notify(t(isEdit ? 'admin.vehicles.updated' : 'admin.vehicles.created', { name: saved.model }))
      navigate(ADMIN_VEHICLES)
    } catch (error) {
      notify(t(error instanceof StorageFullError ? 'admin.common.storageFull' : 'admin.common.error'), 'error')
    }
  }

  const askDelete = () => {
    if (vehicle && isOnlyActive(vehicle.id)) notify(t('admin.vehicles.lastActive'), 'error')
    else setConfirmDelete(true)
  }

  const onDelete = async () => {
    if (!vehicle) return
    setDeleting(true)
    try {
      await deleteVehicle(vehicle.id)
      notify(t('admin.vehicles.deleted', { name: vehicle.model }))
      navigate(ADMIN_VEHICLES)
    } catch {
      notify(t('admin.common.error'), 'error')
      setDeleting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <PageHeader
        back={{ to: ADMIN_VEHICLES, label: t('admin.vehicles.title') }}
        title={isEdit ? t('admin.vehicles.editTitle') : t('admin.vehicles.newTitle')}
        subtitle={isEdit ? vehicle.model : undefined}
        actions={
          isEdit && (
            <Button variant="soft" icon={Trash2} onClick={askDelete} className="text-danger hover:border-danger">
              {t('admin.common.delete')}
            </Button>
          )
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-6">
          <FormSection title={t('admin.vehicles.sectionInfo')}>
            <Field id="model" label={t('admin.vehicles.model')} error={errors.model?.message} hint={t('admin.vehicles.modelHelp')}>
              <Input id="model" placeholder={t('admin.vehicles.modelPh')} invalid={!!errors.model} {...register('model')} />
            </Field>
            <div className="grid gap-4 md:grid-cols-2">
              <Field id="categoryEs" label={`${t('admin.vehicles.category')} · ${t('admin.common.es')}`} error={errors.categoryEs?.message}>
                <Input id="categoryEs" placeholder={t('admin.vehicles.categoryPh')} invalid={!!errors.categoryEs} {...register('categoryEs')} />
              </Field>
              <Field id="categoryEn" label={`${t('admin.vehicles.category')} · ${t('admin.common.en')}`} error={errors.categoryEn?.message}>
                <Input id="categoryEn" placeholder="e.g. Van" invalid={!!errors.categoryEn} {...register('categoryEn')} />
              </Field>
            </div>
            <p className="text-xs text-ink-soft">{t('admin.vehicles.categoryHelp')}</p>
          </FormSection>

          <FormSection title={t('admin.vehicles.sectionCapacity')}>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field id="minPassengers" label={t('admin.vehicles.minPassengers')} error={errors.minPassengers?.message}>
                <Input id="minPassengers" type="number" inputMode="numeric" min={1} icon={User} invalid={!!errors.minPassengers} {...register('minPassengers')} />
              </Field>
              <Field id="maxPassengers" label={t('admin.vehicles.maxPassengers')} error={errors.maxPassengers?.message}>
                <Input id="maxPassengers" type="number" inputMode="numeric" min={1} icon={User} invalid={!!errors.maxPassengers} {...register('maxPassengers')} />
              </Field>
              <Field id="maxLuggage" label={t('admin.vehicles.maxLuggage')} error={errors.maxLuggage?.message}>
                <Input id="maxLuggage" type="number" inputMode="numeric" min={0} icon={Briefcase} invalid={!!errors.maxLuggage} {...register('maxLuggage')} />
              </Field>
            </div>
            <p className="text-xs text-ink-soft">{t('admin.vehicles.capacityHelp')}</p>
          </FormSection>

          <FormSection title={t('admin.vehicles.sectionImage')}>
            <Controller
              control={control}
              name="image"
              render={({ field }) => (
                <ImageUpload
                  id="vehicle-image"
                  folder="vehicles"
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.image?.message}
                  fit="contain"
                  aspect="aspect-[16/10]"
                  maxWidth={1000}
                  maxHeight={700}
                />
              )}
            />
          </FormSection>

          <FormSection title={t('admin.vehicles.sectionVisibility')}>
            <Switch id="active" label={t('admin.vehicles.activeLabel')} description={t('admin.common.activeHelp')} {...register('active')} />
          </FormSection>
        </div>

        {/* Vista previa como se verá en "Nuestra flota" */}
        <aside className="space-y-3 lg:sticky lg:top-24">
          <p className="text-sm font-semibold text-ink-soft">{t('admin.common.preview')}</p>
          <div className="overflow-hidden rounded-2xl border border-tint-line/70 bg-tint shadow-card">
            <div className="grid aspect-[16/10] place-items-center bg-gradient-to-b from-field to-surface-head/60 px-4 pt-4">
              {preview.image && <img src={resolveImage(preview.image)} alt="" className="max-h-full w-full object-contain drop-shadow-md" />}
            </div>
            <div className="space-y-1.5 px-5 pt-3 pb-5">
              <h3 className="truncate text-xl font-semibold">{preview.model || t('admin.vehicles.modelPh')}</h3>
              <p className="flex items-center gap-2.5 text-[0.95rem]">
                <User size={18} className="fill-icon text-icon" />
                {t('home.fleet.passengers', { min: preview.minPassengers || '–', max: preview.maxPassengers || '–' })}
              </p>
              <p className="flex items-center gap-2.5 text-[0.95rem]">
                <Briefcase size={18} className="fill-icon/30 text-icon" />
                {t('home.fleet.luggage', { count: Number(preview.maxLuggage) || 0 })}
              </p>
            </div>
          </div>
          <p className="text-xs text-ink-soft">
            {t('booking.fields.vehicle')}: <strong>{(lang === 'es' ? preview.categoryEs : preview.categoryEn) || '—'}</strong>
          </p>

          <Button type="submit" size="lg" disabled={isSubmitting} className="w-full text-base">
            {isSubmitting ? (
              <span className="inline-flex items-center gap-2">
                <Spinner /> {t('admin.common.saving')}
              </span>
            ) : (
              <span className="inline-flex items-center gap-2">
                <Save size={18} /> {isEdit ? t('admin.common.save') : t('admin.vehicles.new')}
              </span>
            )}
          </Button>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title={t('admin.common.deleteTitle', { name: vehicle?.model ?? '' })}
        confirmLabel={t('admin.common.confirmDelete')}
        loadingLabel={t('admin.common.deleting')}
        danger
        loading={deleting}
        onConfirm={() => void onDelete()}
        onClose={() => setConfirmDelete(false)}
      >
        <p>{t('admin.common.deleteText')}</p>
      </ConfirmDialog>
    </form>
  )
}
