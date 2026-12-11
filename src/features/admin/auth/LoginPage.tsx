import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, CircleAlert, Eye, EyeOff, Info, KeyRound, Lock, LogIn, Mail, ShieldCheck } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { z } from 'zod'
import { image } from '@/assets/images'
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher'
import { LogoMark } from '@/components/layout/Logo'
import { ThemeToggle } from '@/components/layout/ThemeToggle'
import { Button } from '@/components/ui/Button'
import { Checkbox } from '@/components/ui/Checkbox'
import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { Spinner } from '@/components/ui/Spinner'
import { company } from '@/data/company'
import { AuthError, DEMO_CREDENTIALS } from '@/services/auth.service'
import { useAuth } from './auth-context'

const schema = z.object({
  email: z.string().trim().pipe(z.email('validation.email')),
  password: z.string().min(1, 'validation.password'),
  remember: z.boolean(),
})
type LoginForm = z.infer<typeof schema>

export function LoginPage() {
  const { t } = useTranslation()
  const { login, signedOutReason } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const [shake, setShake] = useState(0)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '', remember: false },
  })

  const onSubmit = async ({ email, password, remember }: LoginForm) => {
    setAuthError(null)
    try {
      await login(email, password, remember)
      // GuestOnly redirige al panel en cuanto existe la sesión
    } catch (error) {
      setAuthError(error instanceof AuthError ? 'admin.login.invalid' : 'common.error')
      setShake((n) => n + 1)
    }
  }

  const fillDemo = () => {
    setValue('email', DEMO_CREDENTIALS.email, { shouldValidate: true })
    setValue('password', DEMO_CREDENTIALS.password, { shouldValidate: true })
    setAuthError(null)
  }

  const notice = signedOutReason === 'expired' ? 'admin.login.expired' : signedOutReason === 'logout' ? 'admin.login.loggedOut' : null

  return (
    <div className="grid min-h-dvh bg-bg lg:grid-cols-[1.1fr_1fr]">
      {/* Panel visual (escritorio) */}
      <aside className="relative isolate hidden overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="absolute inset-0 -z-20 overflow-hidden">
          <img src={image('hero')} alt="" className="h-full w-full animate-ken-burns object-cover" />
        </div>
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-br from-[#3b2314]/85 via-[#3b2314]/55 to-[#3b2314]/20" />

        <div className="flex items-center gap-3 text-white">
          <LogoMark className="h-14 w-auto" />
          <div className="leading-tight font-display">
            <p className="text-xl font-bold">Huatulco &amp; Puerto Escondido</p>
            <p className="text-white/80">{t('admin.brand')}</p>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-md text-white"
        >
          <h2 className="text-5xl leading-[1.05] font-bold">{t('admin.login.heroTitle')}</h2>
          <p className="mt-4 text-lg text-white/85">{t('admin.login.heroText')}</p>
          <ul className="mt-8 space-y-3">
            {(['feature1', 'feature2', 'feature3'] as const).map((key, i) => (
              <motion.li
                key={key}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                className="flex items-center gap-3"
              >
                <span className="grid size-8 place-items-center rounded-full bg-accent text-on-accent">
                  <ShieldCheck size={16} />
                </span>
                {t(`admin.login.${key}`)}
              </motion.li>
            ))}
          </ul>
        </motion.div>
        <p className="text-sm text-white/60">© {new Date().getFullYear()} {company.name}</p>
      </aside>

      {/* Formulario */}
      <main className="flex flex-col px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-8 sm:px-8">
        <div className="flex items-center justify-between gap-3 py-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full px-2 py-2 text-sm font-semibold text-ink-soft transition-colors hover:text-brand"
          >
            <ArrowLeft size={18} />
            {t('admin.login.backToSite')}
          </Link>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center py-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-md"
          >
            <div className="mb-8 flex flex-col items-center text-center">
              <span className="mb-4 grid size-16 place-items-center rounded-2xl bg-surface shadow-card">
                <LogoMark className="h-10 w-auto" />
              </span>
              <h1 className="text-3xl font-bold sm:text-4xl">{t('admin.login.title')}</h1>
              <p className="mt-2 text-ink-soft">{t('admin.login.subtitle')}</p>
            </div>

            <AnimatePresence>
              {notice && !authError && (
                <motion.p
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  role="status"
                  className="mb-4 flex items-center gap-2 rounded-xl bg-surface-head px-4 py-3 text-sm"
                >
                  <Info size={18} className="shrink-0 text-icon" />
                  {t(notice)}
                </motion.p>
              )}
            </AnimatePresence>

            <motion.form
              // Alterna la dirección para que la animación se repita en cada error
              animate={{ x: shake === 0 ? 0 : shake % 2 ? [0, -8, 8, -5, 5, 0] : [0, 8, -8, 5, -5, 0] }}
              transition={{ duration: 0.4 }}
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="space-y-4 rounded-3xl border border-line/70 bg-surface p-5 shadow-card sm:p-7"
            >
              <AnimatePresence>
                {authError && (
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    role="alert"
                    className="overflow-hidden"
                  >
                    <span className="flex items-center gap-2 rounded-xl bg-danger/10 px-4 py-3 text-sm font-medium text-danger">
                      <CircleAlert size={18} className="shrink-0" />
                      {t(authError)}
                    </span>
                  </motion.p>
                )}
              </AnimatePresence>

              <Field id="login-email" label={t('admin.login.email')} error={errors.email?.message}>
                <Input
                  id="login-email"
                  type="email"
                  icon={Mail}
                  autoComplete="username"
                  autoFocus
                  placeholder={t('admin.login.emailPh')}
                  invalid={!!errors.email}
                  {...register('email')}
                />
              </Field>

              <Field id="login-password" label={t('admin.login.password')} error={errors.password?.message}>
                <div className="relative">
                  <Input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    icon={Lock}
                    autoComplete="current-password"
                    placeholder={t('admin.login.passwordPh')}
                    invalid={!!errors.password}
                    className="pr-12"
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? t('admin.login.hide') : t('admin.login.show')}
                    aria-pressed={showPassword}
                    className="absolute top-1/2 right-1.5 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-ink-soft transition-colors hover:bg-surface-head hover:text-ink"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </Field>

              <Checkbox id="login-remember" label={t('admin.login.remember')} {...register('remember')} />

              <Button type="submit" size="lg" disabled={isSubmitting} className="w-full text-base">
                {isSubmitting ? (
                  <span className="inline-flex items-center gap-2">
                    <Spinner /> {t('admin.login.submitting')}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2">
                    <LogIn size={19} /> {t('admin.login.submit')}
                  </span>
                )}
              </Button>
            </motion.form>

            {/* Sólo mientras la autenticación sea mock: quitar al conectar el backend */}
            <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-dashed border-icon/50 bg-field/60 px-4 py-3 text-sm sm:flex-row sm:items-center">
              <KeyRound size={20} className="shrink-0 text-icon" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{t('admin.login.demo')}</p>
                <p className="break-all text-ink-soft">
                  {DEMO_CREDENTIALS.email} · {DEMO_CREDENTIALS.password}
                </p>
              </div>
              <Button size="sm" variant="soft" onClick={fillDemo}>
                {t('admin.login.useDemo')}
              </Button>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  )
}
