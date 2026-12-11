import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, CalendarDays, Car, Phone, PlaneLanding } from 'lucide-react'
import { AnimatePresence, motion, type Variants } from 'motion/react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { FormProvider, useForm, useWatch, type FieldErrors } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { PalmLeaf } from '@/components/icons'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Spinner'
import { Stepper, type Step } from '@/components/ui/Stepper'
import { useLang } from '@/hooks/useLang'
import { scrollToElement } from '@/lib/scroll'
import { createBooking } from '@/services/booking.service'
import type { Airport, Destination, Vehicle } from '@/types'
import { clearDraft, loadDraft, saveDraft } from '../booking-draft'
import { bookingDefaults, createBookingSchema, STEP_FIELDS, stepOfField, type BookingFormValues } from '../booking.schema'
import { buildBookingRequest } from '../booking.utils'
import { ContactStep } from '../steps/ContactStep'
import { GroupStep } from '../steps/GroupStep'
import { TripStep } from '../steps/TripStep'
import { BookingSuccess } from './BookingSuccess'
import { BookingSummary } from './BookingSummary'
import { MobileSummaryBar } from './MobileSummaryBar'

interface BookingWizardProps {
  destination: Destination
  vehicles: Vehicle[]
  airports: Airport[]
}

/** 3 pasos: 1 vehículo · 2 viaje · 3 contacto (aquí se confirma la reservación) */
const LAST_STEP = 2

const slide: Variants = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 48 }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir * -48 }),
}

export function BookingWizard({ destination, vehicles, airports }: BookingWizardProps) {
  const { t } = useTranslation()
  const { lang } = useLang()
  const slug = destination.slug

  const [draft] = useState(() => loadDraft(slug))
  const [step, setStep] = useState(draft?.step ?? 0)
  const [maxReached, setMaxReached] = useState(draft?.maxReached ?? 0)
  const [direction, setDirection] = useState(1)
  const [success, setSuccess] = useState<{ folio: string; name: string; email: string } | null>(null)
  const wizardRef = useRef<HTMLDivElement>(null)

  const [schema] = useState(() => createBookingSchema(vehicles, destination))
  const form = useForm<BookingFormValues>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: (() => {
      const values =
        draft?.values ??
        bookingDefaults({
          arrivalAirport: destination.defaultAirport,
          departureAirport: destination.defaultAirport,
          // Con una sola zona se elige automáticamente
          zone: destination.rates.length === 1 ? destination.rates[0].id : '',
          preferredLanguage: lang,
        })
      // Si el vehículo guardado ya no existe (se eliminó desde el panel), se usa el más pequeño
      const vehicleExists = vehicles.some((v) => v.id === values.vehicle)
      // Igual con la zona (si el panel cambió las tarifas del destino)
      const zoneExists = destination.rates.some((r) => r.id === values.zone)
      return {
        ...values,
        // El cliente elige el vehículo en el paso 1 (no se preselecciona)
        vehicle: vehicleExists ? values.vehicle : '',
        zone: zoneExists ? values.zone : destination.rates.length === 1 ? destination.rates[0].id : '',
      }
    })(),
  })
  const { control, trigger, handleSubmit, getValues, formState } = form

  const [transferType, arrivalDate, departureDate, passengers, vehicle, zone, arrivalAirport, departureAirport] = useWatch({
    control,
    name: ['transferType', 'arrivalDate', 'departureDate', 'passengers', 'vehicle', 'zone', 'arrivalAirport', 'departureAirport'],
  })
  const summaryValues = { transferType, arrivalDate, departureDate, passengers, vehicle, zone, arrivalAirport, departureAirport }

  // Guarda el borrador en cada cambio
  const allValues = useWatch({ control })
  useEffect(() => {
    if (!success) saveDraft(slug, { values: getValues(), step, maxReached })
  }, [allValues, step, maxReached, slug, success, getValues])

  const steps: Step[] = [
    { label: t('booking.steps.vehicle'), icon: Car },
    { label: t('booking.steps.trip'), icon: PlaneLanding },
    { label: t('booking.steps.contact'), icon: Phone },
  ]

  const goTo = (next: number) => {
    setDirection(next > step ? 1 : -1)
    setStep(next)
    setMaxReached((m) => Math.max(m, next))
    if (wizardRef.current) scrollToElement(wizardRef.current, 110)
  }

  const goNext = async () => {
    const valid = await trigger(STEP_FIELDS[step], { shouldFocus: true })
    if (valid) goTo(step + 1)
  }

  const onValid = async (values: BookingFormValues) => {
    const response = await createBooking(buildBookingRequest(values, destination))
    clearDraft(slug)
    setSuccess({ folio: response.folio, name: values.fullName.trim().split(/\s+/)[0], email: values.email.trim() })
    if (wizardRef.current) scrollToElement(wizardRef.current, 110)
  }

  const onInvalid = (errors: FieldErrors<BookingFormValues>) => {
    const first = Object.keys(errors)[0]
    if (first) goTo(stepOfField(first))
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (step < LAST_STEP) void goNext()
    else void handleSubmit(onValid, onInvalid)(e)
  }

  if (success) {
    return (
      <div ref={wizardRef} className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <BookingSuccess {...success} />
      </div>
    )
  }

  return (
    <FormProvider {...form}>
      <div className="relative mx-auto max-w-7xl px-4 pt-6 pb-32 sm:px-6 lg:px-8 lg:pb-16">
        <PalmLeaf className="pointer-events-none absolute right-0 bottom-0 -z-10 hidden w-80 text-icon/15 md:block" />

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_21rem] xl:grid-cols-[minmax(0,1fr)_23rem]">
          <div ref={wizardRef} className="min-w-0 space-y-5">
            <Stepper steps={steps} current={step} maxReached={maxReached} onStepClick={goTo} />

            <form onSubmit={onSubmit} noValidate className="overflow-x-clip">
              <AnimatePresence mode="wait" custom={direction} initial={false}>
                <motion.div
                  key={step}
                  custom={direction}
                  variants={slide}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                >
                  {step === 0 && <GroupStep vehicles={vehicles} destination={destination} />}
                  {step === 1 && <TripStep airports={airports} destination={destination} />}
                  {step === 2 && <ContactStep />}
                </motion.div>
              </AnimatePresence>

              <div className="mt-6 flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
                {step > 0 ? (
                  <Button variant="ghost" icon={ArrowLeft} onClick={() => goTo(step - 1)} disabled={formState.isSubmitting}>
                    {t('booking.nav.back')}
                  </Button>
                ) : (
                  <span className="hidden sm:block" />
                )}

                {step < LAST_STEP ? (
                  <Button type="submit" size="lg" arrow className="text-base sm:min-w-52">
                    {t('booking.nav.next')}
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    size="lg"
                    icon={formState.isSubmitting ? undefined : CalendarDays}
                    arrow={!formState.isSubmitting}
                    disabled={formState.isSubmitting}
                    className="h-15 text-lg sm:min-w-[22rem] sm:text-xl"
                  >
                    {formState.isSubmitting ? (
                      <span className="inline-flex items-center gap-2">
                        <Spinner /> {t('booking.nav.sending')}
                      </span>
                    ) : (
                      t('booking.nav.confirm')
                    )}
                  </Button>
                )}
              </div>
            </form>
          </div>

          <aside className="sticky top-28 hidden lg:block">
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <BookingSummary destination={destination} vehicles={vehicles} values={summaryValues} />
            </motion.div>
          </aside>
        </div>
      </div>

      <MobileSummaryBar destination={destination} vehicles={vehicles} values={summaryValues} />
    </FormProvider>
  )
}
