import { Briefcase, Car, Check, Luggage, TriangleAlert, User, Users } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import type { ChangeEvent } from 'react'
import { Controller, useFormContext, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Checkbox } from '@/components/ui/Checkbox'
import { Field } from '@/components/ui/Field'
import { NumberStepper } from '@/components/ui/NumberStepper'
import { SectionCard } from '@/components/ui/SectionCard'
import { InfoTooltip } from '@/components/ui/Tooltip'
import { useLang } from '@/hooks/useLang'
import { cn } from '@/lib/cn'
import { formatPrice } from '@/lib/format'
import { vehicleFromPrice } from '@/lib/pricing'
import { vehicleLabel } from '@/lib/reservation'
import type { Destination, Vehicle } from '@/types'
import type { BookingFormValues } from '../booking.schema'
import { recommendedVehicle, sectionNumbers } from '../booking.utils'
import { IMAGE_WIDTH, optimizedImage } from '@/lib/image-url'

/**
 * Paso 1 · Tu vehículo.
 * El cliente elige directamente el vehículo (foto, precio, pasajeros y maletas) y
 * después indica cuántos pasajeros y maletas lleva. Mismos campos que antes:
 * passengers, luggage, vehicle y preferLargerVehicle.
 */
export function GroupStep({ vehicles, destination }: { vehicles: Vehicle[]; destination: Destination }) {
  const { t } = useTranslation()
  const { lang } = useLang()
  // Los límites salen de la flota activa (administrada en el panel).
  // Maletas: hasta la capacidad mayor + un margen (si se excede sólo se muestra un aviso).
  const maxPassengers = Math.max(1, ...vehicles.map((v) => v.maxPassengers))
  const maxLuggage = Math.max(0, ...vehicles.map((v) => v.maxLuggage)) + 4
  const {
    register,
    control,
    getValues,
    setValue,
    formState: { errors, isSubmitted },
  } = useFormContext<BookingFormValues>()

  const [transferType, passengersRaw, luggageRaw, vehicleId] = useWatch({
    control,
    name: ['transferType', 'passengers', 'luggage', 'vehicle'],
  })
  const passengers = Number(passengersRaw) || 0
  const luggage = Number(luggageRaw) || 0
  const numbers = sectionNumbers(transferType)
  const selectedVehicle = vehicles.find((v) => v.id === vehicleId)
  const luggageExceeded = !!selectedVehicle && luggageRaw !== '' && luggage > selectedVehicle.maxLuggage
  const opts = { shouldValidate: isSubmitted }

  /** "Prefiero un vehículo más grande" se marca solo si eligió uno mayor que el recomendado */
  const syncPreference = (vehicle: string, pax: number) => {
    const larger = pax > 0 && vehicle !== '' && vehicle !== recommendedVehicle(vehicles, pax).id
    setValue('preferLargerVehicle', larger, opts)
  }

  /** Al elegir un vehículo directamente desde su tarjeta */
  const vehicleField = register('vehicle', {
    onChange: (e: ChangeEvent<HTMLInputElement>) => syncPreference(e.target.value, Number(getValues('passengers')) || 0),
  })

  /** Si el grupo ya no cabe en el vehículo elegido, se cambia al más pequeño con capacidad */
  const onPassengersChange = (pax: number) => {
    const current = vehicles.find((v) => v.id === getValues('vehicle'))
    if (!current || current.maxPassengers < pax) setValue('vehicle', recommendedVehicle(vehicles, pax).id, opts)
    syncPreference(getValues('vehicle'), pax)
  }

  /** Desmarcar la preferencia regresa al vehículo recomendado */
  const preferField = register('preferLargerVehicle', {
    onChange: (e: ChangeEvent<HTMLInputElement>) => {
      const pax = Number(getValues('passengers')) || 0
      if (!e.target.checked && pax > 0) setValue('vehicle', recommendedVehicle(vehicles, pax).id, opts)
    },
  })

  return (
    <SectionCard icon={Car} number={numbers.group} title={t('booking.sections.vehicle')}>
      {/* Tarjetas de vehículos */}
      <fieldset aria-describedby={errors.vehicle ? 'vehicle-error' : 'vehicle-note'}>
        <legend className="sr-only">{t('booking.fields.vehicle')}</legend>
        {/* Un vehículo por fila: imagen a la izquierda, datos al centro y precio abajo a la derecha */}
        <div className="space-y-4">
          {vehicles.map((v, i) => {
            const fromPrice = vehicleFromPrice(destination, v.id)
            // Deshabilitado si el grupo no cabe (ej. 5 pasajeros en un vehículo de 4)
            const tooSmall = passengers > v.maxPassengers
            return (
              <motion.label
                key={v.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06, duration: 0.4 }}
                className={cn(
                  'group relative flex flex-col overflow-hidden rounded-2xl border-2 transition-[border-color,box-shadow,transform,background-color] duration-200 sm:flex-row sm:items-stretch',
                  'has-[:checked]:border-brand has-[:checked]:bg-tint has-[:checked]:shadow-card has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-accent/40',
                  tooSmall
                    ? 'cursor-not-allowed border-tint-line/50 bg-tint/40'
                    : 'cursor-pointer border-tint-line/70 bg-tint/70 hover:-translate-y-0.5 hover:border-icon/70 hover:shadow-card',
                )}
              >
                <input type="radio" value={v.id} disabled={tooSmall} className="peer sr-only" {...vehicleField} />

                {/* Insignia de seleccionado */}
                <span
                  aria-hidden
                  className="absolute top-3 right-3 z-10 grid size-7 scale-0 place-items-center rounded-full bg-brand text-on-brand opacity-0 shadow transition-all duration-300 group-has-[:checked]:scale-100 group-has-[:checked]:opacity-100"
                >
                  <Check size={16} strokeWidth={3} />
                </span>

                {/* Imagen */}
                <div
                  className={cn(
                    'grid aspect-[16/9] shrink-0 place-items-center bg-gradient-to-b from-field to-surface-head/50 p-4 sm:aspect-auto sm:w-56 md:w-64',
                    tooSmall && 'opacity-50 grayscale',
                  )}
                >
                  <img
                    src={optimizedImage(v.image, IMAGE_WIDTH.vehicle)}
                    alt={v.model}
                    loading="lazy"
                    className="max-h-36 w-full object-contain drop-shadow-md transition-transform duration-500 group-hover:scale-105"
                  />
                </div>

                {/* Datos */}
                <div className={cn('flex min-w-0 flex-1 flex-col gap-2 p-4 sm:p-5', tooSmall && 'text-ink-soft')}>
                  <div className="pr-8">
                    <p className="text-xl font-semibold sm:text-2xl">{vehicleLabel(v, lang)}</p>
                    <p className="text-sm text-ink-soft">{v.model}</p>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium tracking-wider text-ink-soft uppercase">
                    <span className="inline-flex items-center gap-1.5">
                      <User size={14} className="text-icon" />
                      {t('booking.vehicle.upToPassengers', { count: v.maxPassengers })}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Briefcase size={14} className="text-icon" />
                      {t('home.fleet.luggage', { count: v.maxLuggage })}
                    </span>
                  </div>

                  <AnimatePresence initial={false}>
                    {tooSmall && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="text-sm font-medium text-danger"
                      >
                        {t('booking.vehicle.insufficient')}
                      </motion.p>
                    )}
                  </AnimatePresence>

                  {/* Precio */}
                  <div className="mt-auto pt-2 text-right leading-tight">
                    <p className="text-sm text-ink-soft">{t('common.from')}</p>
                    {tooSmall ? (
                      <p className="text-2xl font-bold text-ink-soft" aria-hidden>
                        —
                      </p>
                    ) : fromPrice === null ? (
                      <p className="text-lg font-semibold text-ink-soft">{t('common.toQuoteShort')}</p>
                    ) : (
                      <p className="font-display text-2xl font-bold sm:text-[1.7rem]">{formatPrice(fromPrice, lang)}</p>
                    )}
                  </div>
                </div>
              </motion.label>
            )
          })}
        </div>
        <p id="vehicle-note" className="mt-3 text-xs text-ink-soft">
          {t('booking.vehicle.priceNote')}
        </p>
        {errors.vehicle?.message && (
          <p id="vehicle-error" role="alert" className="mt-2 text-xs font-medium text-danger">
            {t(errors.vehicle.message)}
          </p>
        )}
      </fieldset>

      {/* Pasajeros y maletas */}
      <div className="mt-6 grid gap-4 border-t border-line/70 pt-5 md:grid-cols-2">
        <Field
          id="passengers"
          label={t('booking.fields.passengers')}
          error={errors.passengers?.message}
          hint={t('booking.fields.passengersHint', { max: maxPassengers })}
        >
          <Controller
            control={control}
            name="passengers"
            render={({ field }) => (
              <NumberStepper
                id="passengers"
                icon={Users}
                min={1}
                max={maxPassengers}
                value={field.value}
                onChange={(next) => {
                  field.onChange(next)
                  onPassengersChange(Number(next))
                }}
                onBlur={field.onBlur}
                inputRef={field.ref}
                invalid={!!errors.passengers}
              />
            )}
          />
        </Field>
        <Field id="luggage" label={t('booking.fields.luggage')} error={errors.luggage?.message}>
          <Controller
            control={control}
            name="luggage"
            render={({ field }) => (
              <NumberStepper
                id="luggage"
                icon={Luggage}
                min={0}
                max={maxLuggage}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                inputRef={field.ref}
                invalid={!!errors.luggage}
              />
            )}
          />
        </Field>
      </div>

      <div className="mt-4 flex items-start gap-1">
        <Checkbox id="preferLargerVehicle" label={t('booking.fields.preferLarger')} {...preferField} />
        <InfoTooltip label={t('booking.fields.preferLarger')} content={t('booking.fields.preferLargerHelp')} />
      </div>

      <AnimatePresence initial={false}>
        {luggageExceeded && selectedVehicle && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <p role="status" className="mt-4 flex gap-2.5 rounded-xl bg-warning-bg px-4 py-3 text-sm text-warning-ink">
              <TriangleAlert size={18} className="mt-0.5 shrink-0" aria-hidden />
              {t('booking.luggageWarning', { luggage, max: selectedVehicle.maxLuggage })}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </SectionCard>
  )
}
