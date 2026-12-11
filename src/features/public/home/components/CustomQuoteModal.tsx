import { zodResolver } from '@hookform/resolvers/zod'
import { CircleCheck, Mail, MapPin, MessageCircleMore, Send, UserRound, Users } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { WhatsAppIcon } from '@/components/icons'
import { Button } from '@/components/ui/Button'
import { DatePicker } from '@/components/ui/DatePicker'
import { Field } from '@/components/ui/Field'
import { Input, Textarea } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { NumberStepper } from '@/components/ui/NumberStepper'
import { Spinner } from '@/components/ui/Spinner'
import { CUSTOM_QUOTE_MAX_PASSENGERS } from '@/data/vehicles'
import { todayISO } from '@/lib/format'
import { requestCustomQuote } from '@/services/booking.service'

const schema = z.object({
  name: z.string().trim().min(3, 'validation.name'),
  whatsapp: z.string().refine((v) => /^\d{7,15}$/.test(v.replace(/[\s()+-]/g, '')), 'validation.phone'),
  email: z.string().trim().pipe(z.email('validation.email')),
  origin: z.string().trim().min(2, 'validation.required'),
  destination: z.string().trim().min(2, 'validation.required'),
  date: z.string().min(1, 'validation.dateRequired'),
  passengers: z.string().min(1, 'validation.passengers'),
  message: z.string().max(500, 'validation.maxLength'),
})

type QuoteForm = z.infer<typeof schema>

const defaults: QuoteForm = {
  name: '',
  whatsapp: '',
  email: '',
  origin: '',
  destination: '',
  date: '',
  passengers: '',
  message: '',
}

export function CustomQuoteModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation()
  const [sentTo, setSentTo] = useState<string | null>(null)
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<QuoteForm>({ resolver: zodResolver(schema), defaultValues: defaults, mode: 'onTouched' })

  const onSubmit = async (values: QuoteForm) => {
    await requestCustomQuote({ ...values, passengers: Number(values.passengers) })
    setSentTo(values.name.split(' ')[0])
    reset(defaults)
  }

  const close = () => {
    onClose()
    window.setTimeout(() => setSentTo(null), 300)
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title={sentTo ? t('customQuote.successTitle') : t('customQuote.title')}
      description={sentTo ? undefined : t('customQuote.subtitle')}
    >
      <AnimatePresence mode="wait" initial={false}>
        {sentTo ? (
          <motion.div
            key="ok"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center gap-4 py-6 text-center"
          >
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.1 }}
              className="grid size-20 place-items-center rounded-full bg-accent text-on-accent"
            >
              <CircleCheck size={44} />
            </motion.span>
            <p className="max-w-sm text-ink-soft">{t('customQuote.successText', { name: sentTo })}</p>
            <Button onClick={close}>{t('common.close')}</Button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            exit={{ opacity: 0 }}
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="grid gap-4 sm:grid-cols-2"
          >
            <Field id="cq-name" label={t('customQuote.name')} error={errors.name?.message} className="sm:col-span-2">
              <Input id="cq-name" icon={UserRound} autoComplete="name" placeholder={t('customQuote.namePh')} invalid={!!errors.name} {...register('name')} />
            </Field>
            <Field id="cq-whatsapp" label={t('customQuote.whatsapp')} error={errors.whatsapp?.message}>
              <Input id="cq-whatsapp" icon={WhatsAppIcon} type="tel" autoComplete="tel" placeholder={t('customQuote.whatsappPh')} invalid={!!errors.whatsapp} {...register('whatsapp')} />
            </Field>
            <Field id="cq-email" label={t('customQuote.email')} error={errors.email?.message}>
              <Input id="cq-email" icon={Mail} type="email" autoComplete="email" placeholder={t('customQuote.emailPh')} invalid={!!errors.email} {...register('email')} />
            </Field>
            <Field id="cq-origin" label={t('customQuote.origin')} error={errors.origin?.message}>
              <Input id="cq-origin" icon={MapPin} placeholder={t('customQuote.originPh')} invalid={!!errors.origin} {...register('origin')} />
            </Field>
            <Field id="cq-destination" label={t('customQuote.destination')} error={errors.destination?.message}>
              <Input id="cq-destination" icon={MapPin} placeholder={t('customQuote.destinationPh')} invalid={!!errors.destination} {...register('destination')} />
            </Field>
            <Field id="cq-date" label={t('customQuote.date')} error={errors.date?.message}>
              <Controller
                control={control}
                name="date"
                render={({ field }) => (
                  <DatePicker
                    id="cq-date"
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    buttonRef={field.ref}
                    minDate={todayISO()}
                    placeholder={t('common.selectDate')}
                    invalid={!!errors.date}
                  />
                )}
              />
            </Field>
            <Field id="cq-passengers" label={t('customQuote.passengers')} error={errors.passengers?.message}>
              <Controller
                control={control}
                name="passengers"
                render={({ field }) => (
                  <NumberStepper
                    id="cq-passengers"
                    icon={Users}
                    min={1}
                    max={CUSTOM_QUOTE_MAX_PASSENGERS}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    inputRef={field.ref}
                    invalid={!!errors.passengers}
                  />
                )}
              />
            </Field>
            <Field id="cq-message" label={t('customQuote.message')} error={errors.message?.message} optional className="sm:col-span-2">
              <Textarea id="cq-message" icon={MessageCircleMore} rows={3} placeholder={t('customQuote.messagePh')} invalid={!!errors.message} {...register('message')} />
            </Field>
            <Button type="submit" size="lg" disabled={isSubmitting} className="mt-2 w-full text-base sm:col-span-2">
              {/* inline-flex: ícono y texto en la misma línea (los SVG son "block" por defecto) */}
              {isSubmitting ? (
                <span className="inline-flex items-center gap-2">
                  <Spinner /> {t('customQuote.sending')}
                </span>
              ) : (
                <span className="inline-flex items-center gap-2">
                  <Send size={18} /> {t('customQuote.submit')}
                </span>
              )}
            </Button>
          </motion.form>
        )}
      </AnimatePresence>
    </Modal>
  )
}
