import { Mail, MessageCircleMore, Pencil, Phone, UserRound } from 'lucide-react'
import { useFormContext, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { WhatsAppIcon } from '@/components/icons'
import { Field } from '@/components/ui/Field'
import { Input, Textarea } from '@/components/ui/Input'
import { SectionCard } from '@/components/ui/SectionCard'
import { Select } from '@/components/ui/Select'
import { phoneCountryCodes } from '@/data/company'
import type { Lang } from '@/types'
import type { BookingFormValues } from '../booking.schema'
import { sectionNumbers } from '../booking.utils'

export function ContactStep() {
  const { t } = useTranslation()
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<BookingFormValues>()
  const [transferType, notes] = useWatch({ control, name: ['transferType', 'notes'] })
  const numbers = sectionNumbers(transferType)

  return (
    <div className="space-y-5">
      {/* 6. Información de contacto */}
      <SectionCard icon={Phone} number={numbers.contact} title={t('booking.sections.contact')}>
        <div className="grid gap-4 md:grid-cols-2">
          <Field id="fullName" label={t('booking.fields.fullName')} error={errors.fullName?.message}>
            <Input
              id="fullName"
              icon={UserRound}
              autoComplete="name"
              placeholder={t('booking.fields.fullNamePh')}
              invalid={!!errors.fullName}
              {...register('fullName')}
            />
          </Field>
          <Field id="email" label={t('booking.fields.email')} error={errors.email?.message}>
            <Input
              id="email"
              type="email"
              icon={Mail}
              autoComplete="email"
              placeholder={t('booking.fields.emailPh')}
              invalid={!!errors.email}
              {...register('email')}
            />
          </Field>
          <Field id="phone" label={t('booking.fields.phone')} error={errors.phone?.message}>
            <div className="flex min-w-0 gap-2">
              <label htmlFor="phoneCountry" className="sr-only">
                {t('booking.fields.countryCode')}
              </label>
              {/* Ancho fijo en el contenedor: el select interno usa w-full */}
              <div className="w-[7.5rem] shrink-0">
                <Select
                  id="phoneCountry"
                  autoComplete="tel-country-code"
                  options={phoneCountryCodes.map((c) => ({ value: c.code, label: `${c.code} ${c.country}` }))}
                  {...register('phoneCountry')}
                />
              </div>
              <div className="min-w-0 flex-1">
                <Input
                  id="phone"
                  type="tel"
                  inputMode="tel"
                  icon={WhatsAppIcon}
                  autoComplete="tel-national"
                  placeholder={t('booking.fields.phonePh')}
                  invalid={!!errors.phone}
                  {...register('phone')}
                />
              </div>
            </div>
          </Field>
          <fieldset className="flex flex-col gap-1.5">
            <legend className="mb-1.5 text-sm font-semibold">{t('booking.fields.preferredLanguage')}</legend>
            <div className="flex h-11 items-center gap-8">
              {(['es', 'en'] as Lang[]).map((code) => (
                <label key={code} className="group inline-flex cursor-pointer items-center gap-2.5">
                  <input type="radio" value={code} className="peer sr-only" {...register('preferredLanguage')} />
                  <span
                    aria-hidden
                    className="grid size-6 place-items-center rounded-full border-2 border-ink-soft/60 bg-field transition-colors peer-checked:border-brand peer-focus-visible:ring-4 peer-focus-visible:ring-accent/40 [&>span]:scale-0 peer-checked:[&>span]:scale-100"
                  >
                    <span className="size-3 rounded-full bg-brand transition-transform duration-200" />
                  </span>
                  <span>{t(`lang.${code}`)}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      </SectionCard>

      {/* 7. Información adicional */}
      <SectionCard icon={MessageCircleMore} number={numbers.notes} title={t('booking.sections.notes')}>
        <Field id="notes" label={t('booking.fields.notes')} error={errors.notes?.message} optional>
          <Textarea
            id="notes"
            icon={Pencil}
            rows={3}
            maxLength={500}
            placeholder={t('booking.fields.notesPh')}
            invalid={!!errors.notes}
            {...register('notes')}
          />
        </Field>
        <p className="mt-1.5 text-right text-xs text-ink-soft">{notes.length}/500</p>
      </SectionCard>
    </div>
  )
}
