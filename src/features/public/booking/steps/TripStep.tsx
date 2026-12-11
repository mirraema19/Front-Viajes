import { BedDouble, Car, CreditCard, Link2, Plane, PlaneLanding, PlaneTakeoff, Repeat } from 'lucide-react'
import type { ChangeEvent } from 'react'
import { Controller, useFormContext, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import type { IconType } from '@/components/icons/types'
import { Collapse } from '@/components/ui/Collapse'
import { DatePicker } from '@/components/ui/DatePicker'
import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { RadioCard } from '@/components/ui/RadioCard'
import { SectionCard } from '@/components/ui/SectionCard'
import { Select } from '@/components/ui/Select'
import { TimePicker } from '@/components/ui/TimePicker'
import { useLang } from '@/hooks/useLang'
import { todayISO } from '@/lib/format'
import { isBusTerminal } from '@/data/airports'
import type { Airport, Destination, TransferType } from '@/types'
import type { BookingFormValues } from '../booking.schema'
import { hasArrival, hasDeparture, sectionNumbers } from '../booking.utils'

const TRANSFER_TYPES: Array<{ value: TransferType; icon: typeof PlaneLanding }> = [
  { value: 'arrival', icon: PlaneLanding },
  { value: 'departure', icon: PlaneTakeoff },
  { value: 'round', icon: Repeat },
]

type TimeFieldName = 'arrivalTime' | 'pickupTime' | 'flightTime'

/** Selector de hora conectado al formulario */
function TimeField({ name, invalid, icon }: { name: TimeFieldName; invalid: boolean; icon?: IconType }) {
  const { t } = useTranslation()
  const { control } = useFormContext<BookingFormValues>()
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <TimePicker
          id={name}
          value={field.value}
          onChange={field.onChange}
          onBlur={field.onBlur}
          buttonRef={field.ref}
          icon={icon}
          placeholder={t('common.selectTime')}
          invalid={invalid}
        />
      )}
    />
  )
}

export function TripStep({ airports, destination }: { airports: Airport[]; destination: Destination }) {
  const { t } = useTranslation()
  const { l } = useLang()
  const {
    register,
    control,
    getValues,
    getFieldState,
    setValue,
    formState: { errors },
  } = useFormContext<BookingFormValues>()

  const [transferType, arrivalDate, arrivalAirport, departureAirport] = useWatch({
    control,
    name: ['transferType', 'arrivalDate', 'arrivalAirport', 'departureAirport'],
  })
  // Llegada/salida en terminal de autobús: no se piden datos de vuelo
  const arrivalByBus = isBusTerminal(arrivalAirport)
  const departureByBus = isBusTerminal(departureAirport)
  const hasZones = destination.rates.length > 1
  const numbers = sectionNumbers(transferType)
  const today = todayISO()
  const airportOptions = airports.map((a) => ({ value: a.code, label: l(a.name) }))

  // Prellenar "Hotel de recogida" con el hotel de llegada mientras el usuario no lo cambie
  // (setValue sin shouldDirty no marca el campo; sólo la escritura del usuario lo hace)
  const hotelField = register('hotelName', {
    onChange: (e: ChangeEvent<HTMLInputElement>) => {
      if (!getFieldState('departureHotel').isDirty || !getValues('departureHotel')) {
        setValue('departureHotel', e.target.value)
      }
    },
  })

  return (
    <div className="space-y-5">
      {/* 1. Tipo de traslado */}
      <SectionCard icon={Car} number={numbers.type} title={t('booking.sections.type')}>
        <fieldset>
          <legend className="sr-only">{t('booking.sections.type')}</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            {TRANSFER_TYPES.map(({ value, icon }) => (
              <RadioCard
                key={value}
                value={value}
                icon={icon}
                indicator="check"
                title={t(`transfer.${value}`)}
                description={t(`transfer.${value}Route`)}
                {...register('transferType')}
              />
            ))}
          </div>
        </fieldset>

        {/* Zona del hotel (sólo si el destino tiene tarifas por zona) */}
        {hasZones && (
          <fieldset className="mt-5" aria-describedby={errors.zone ? 'zone-error' : 'zone-help'}>
            <legend className="mb-1 text-sm font-semibold">{t('booking.fields.zone')}</legend>
            <p id="zone-help" className="mb-2 text-xs text-ink-soft">
              {t('booking.fields.zoneHelp')}
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {destination.rates.map((rate) => (
                <RadioCard key={rate.id} value={rate.id} title={l(rate.zone)} {...register('zone')} />
              ))}
            </div>
            {errors.zone?.message && (
              <p id="zone-error" role="alert" className="mt-2 text-xs font-medium text-danger">
                {t(errors.zone.message)}
              </p>
            )}
          </fieldset>
        )}
      </SectionCard>

      {/* 2. Detalles de la llegada */}
      <Collapse open={hasArrival(transferType)}>
        <SectionCard icon={PlaneLanding} number={numbers.arrival} title={t('booking.sections.arrival')}>
          <div className="grid gap-4 md:grid-cols-6">
            <Field id="arrivalAirport" label={t('booking.fields.arrivalAirport')} error={errors.arrivalAirport?.message} className="md:col-span-4">
              <Select
                id="arrivalAirport"
                icon={Plane}
                placeholder={t('common.select')}
                options={airportOptions}
                invalid={!!errors.arrivalAirport}
                {...register('arrivalAirport')}
              />
            </Field>
            <Field id="arrivalDate" label={t('booking.fields.arrivalDate')} error={errors.arrivalDate?.message} className="md:col-span-2">
              <Controller
                control={control}
                name="arrivalDate"
                render={({ field }) => (
                  <DatePicker
                    id="arrivalDate"
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    buttonRef={field.ref}
                    minDate={today}
                    placeholder={t('common.selectDate')}
                    invalid={!!errors.arrivalDate}
                  />
                )}
              />
            </Field>
            <Field id="arrivalTime" label={t('booking.fields.arrivalTime')} error={errors.arrivalTime?.message} className="md:col-span-2">
              <TimeField name="arrivalTime" invalid={!!errors.arrivalTime} />
            </Field>
            {!arrivalByBus && (
            <>
            <Field id="airline" label={t('booking.fields.airline')} error={errors.airline?.message} className="md:col-span-2">
              <Input id="airline" icon={Plane} placeholder={t('booking.fields.airlinePh')} invalid={!!errors.airline} {...register('airline')} />
            </Field>
            <Field id="flightNumber" label={t('booking.fields.flightNumber')} error={errors.flightNumber?.message} className="md:col-span-2">
              <Input
                id="flightNumber"
                icon={CreditCard}
                placeholder={t('booking.fields.flightNumberPh')}
                autoCapitalize="characters"
                invalid={!!errors.flightNumber}
                {...register('flightNumber')}
              />
            </Field>
            </>
            )}
          </div>
        </SectionCard>
      </Collapse>

      {/* 3. Hotel al que se dirige */}
      <Collapse open={hasArrival(transferType)}>
        <SectionCard icon={BedDouble} number={numbers.hotel} title={t('booking.sections.hotel')}>
          <div className="grid gap-4 md:grid-cols-2">
            <Field id="hotelName" label={t('booking.fields.hotelName')} error={errors.hotelName?.message}>
              <Input id="hotelName" icon={BedDouble} placeholder={t('booking.fields.hotelNamePh')} invalid={!!errors.hotelName} {...hotelField} />
            </Field>
            <Field id="hotelMapsUrl" label={t('booking.fields.hotelMapsUrl')} error={errors.hotelMapsUrl?.message} optional>
              <Input
                id="hotelMapsUrl"
                type="url"
                inputMode="url"
                icon={Link2}
                placeholder={t('booking.fields.hotelMapsUrlPh')}
                invalid={!!errors.hotelMapsUrl}
                {...register('hotelMapsUrl')}
              />
            </Field>
          </div>
        </SectionCard>
      </Collapse>

      {/* 4. Detalles de la salida */}
      <Collapse open={hasDeparture(transferType)}>
        <SectionCard icon={PlaneTakeoff} number={numbers.departure} title={t('booking.sections.departure')}>
          <div className="grid gap-4 md:grid-cols-6">
            <Field id="departureHotel" label={t('booking.fields.departureHotel')} error={errors.departureHotel?.message} className="md:col-span-3">
              <Input
                id="departureHotel"
                icon={BedDouble}
                placeholder={t('booking.fields.hotelNamePh')}
                invalid={!!errors.departureHotel}
                {...register('departureHotel')}
              />
            </Field>
            <Field id="departureAirport" label={t('booking.fields.departureAirport')} error={errors.departureAirport?.message} className="md:col-span-3">
              <Select
                id="departureAirport"
                icon={PlaneTakeoff}
                placeholder={t('common.select')}
                options={airportOptions}
                invalid={!!errors.departureAirport}
                {...register('departureAirport')}
              />
            </Field>
            <Field id="departureDate" label={t('booking.fields.departureDate')} error={errors.departureDate?.message} className="md:col-span-2">
              <Controller
                control={control}
                name="departureDate"
                render={({ field }) => (
                  <DatePicker
                    id="departureDate"
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    buttonRef={field.ref}
                    minDate={hasArrival(transferType) && arrivalDate > today ? arrivalDate : today}
                    placeholder={t('common.selectDate')}
                    invalid={!!errors.departureDate}
                  />
                )}
              />
            </Field>
            <Field id="pickupTime" label={t('booking.fields.pickupTime')} error={errors.pickupTime?.message} className="md:col-span-2">
              <TimeField name="pickupTime" invalid={!!errors.pickupTime} />
            </Field>
            <Field
              id="flightTime"
              label={departureByBus ? t('booking.fields.busDepartureTime') : t('booking.fields.flightTime')} error={errors.flightTime?.message} className="md:col-span-2">
              <TimeField name="flightTime" icon={PlaneTakeoff} invalid={!!errors.flightTime} />
            </Field>
          </div>
        </SectionCard>
      </Collapse>
    </div>
  )
}
