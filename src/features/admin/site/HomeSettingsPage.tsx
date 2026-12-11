import { CalendarDays, ExternalLink, RotateCcw, Save } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { resolveImage } from '@/assets/images'
import { Button } from '@/components/ui/Button'
import { PageLoader, Spinner } from '@/components/ui/Spinner'
import { useToast } from '@/components/ui/toast-context'
import { useAsync } from '@/hooks/useAsync'
import { cn } from '@/lib/cn'
import { StorageFullError } from '@/services/mock-db'
import { getSiteSettingsRaw, isDefaultHeroImage, resetHeroImage, updateHeroImage } from '@/services/settings.service'
import type { SiteSettings } from '@/types'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { ImageUpload } from '../components/ImageUpload'
import { FormSection, PageHeader } from '../components/PageHeader'

export function HomeSettingsPage() {
  const { t } = useTranslation()
  const { data, loading } = useAsync('admin-site-settings', getSiteSettingsRaw)
  if (loading || !data) return <PageLoader label={t('common.loading')} />
  return <HomeSettingsForm settings={data} />
}

function HomeSettingsForm({ settings }: { settings: SiteSettings }) {
  const { t } = useTranslation()
  const { notify } = useToast()
  const [saved, setSaved] = useState(settings.heroImage)
  const [heroImage, setHeroImage] = useState(settings.heroImage)
  const [saving, setSaving] = useState(false)
  const [confirmRestore, setConfirmRestore] = useState(false)
  const [error, setError] = useState<string | undefined>()

  const dirty = heroImage !== saved
  const isDefault = isDefaultHeroImage(saved)

  const save = async () => {
    if (!heroImage) {
      setError('admin.image.required')
      return
    }
    setSaving(true)
    try {
      const updated = await updateHeroImage(heroImage)
      setSaved(updated.heroImage)
      notify(t('admin.site.saved'))
    } catch (err) {
      notify(t(err instanceof StorageFullError ? 'admin.common.storageFull' : 'admin.common.error'), 'error')
    } finally {
      setSaving(false)
    }
  }

  const restore = async () => {
    setSaving(true)
    try {
      const updated = await resetHeroImage()
      setSaved(updated.heroImage)
      setHeroImage(updated.heroImage)
      setConfirmRestore(false)
      notify(t('admin.site.restored'))
    } catch {
      notify(t('admin.common.error'), 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('admin.site.title')}
        subtitle={t('admin.site.subtitle')}
        actions={
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-field px-5 text-[0.95rem] font-semibold transition-colors hover:bg-surface-head"
          >
            <ExternalLink size={17} /> {t('admin.common.viewOnSite')}
          </a>
        }
      />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <FormSection
          title={t('admin.site.heroSection')}
          aside={
            <span
              className={cn(
                'rounded-full px-2.5 py-1 text-xs font-bold',
                isDefault ? 'bg-surface text-ink-soft' : 'bg-emerald-500 text-white',
              )}
            >
              {isDefault ? t('admin.site.isDefault') : t('admin.site.isCustom')}
            </span>
          }
        >
          <ImageUpload
            id="hero-image"
            folder="site"
            value={heroImage}
            onChange={(value) => {
              setHeroImage(value)
              setError(undefined)
            }}
            error={error}
            aspect="aspect-[16/7]"
            // La portada ocupa todo el ancho: se conserva hasta 4K (pantallas grandes y Retina).
            // Sin límite práctico de alto, para que una foto 4:3 no se reduzca de más.
            maxWidth={3840}
            maxHeight={3840}
            quality={0.92}
            keepOriginalUnder={1.5 * 1024 * 1024}
          />
          <p className="text-sm text-ink-soft">{t('admin.site.heroHelp')}</p>

          <AnimatePresence>
            {dirty && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden text-sm font-medium text-warning-ink"
              >
                <span className="block rounded-xl bg-warning-bg px-4 py-2.5">{t('admin.site.unsaved')}</span>
              </motion.p>
            )}
          </AnimatePresence>

          {/* flex-wrap: si no caben en una fila (tarjeta angosta junto a la vista previa), el botón de guardar baja */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button variant="ghost" icon={RotateCcw} onClick={() => setConfirmRestore(true)} disabled={(isDefault && !dirty) || saving}>
              {t('admin.site.restore')}
            </Button>
            <Button onClick={() => void save()} disabled={!dirty || saving} className="ml-auto max-w-full grow sm:grow-0">
              {saving ? (
                <span className="inline-flex items-center gap-2">
                  <Spinner /> {t('admin.common.saving')}
                </span>
              ) : (
                <span className="inline-flex items-center gap-2">
                  <Save size={18} /> {t('admin.site.save')}
                </span>
              )}
            </Button>
          </div>
        </FormSection>

        {/* Vista previa de la portada (como en el Home) */}
        <section className="space-y-3 xl:sticky xl:top-24">
          <p className="text-sm font-semibold text-ink-soft">{t('admin.site.preview')}</p>
          <HeroPreview src={heroImage ? resolveImage(heroImage) : ''} />
        </section>
      </div>

      <ConfirmDialog
        open={confirmRestore}
        title={t('admin.site.restoreTitle')}
        confirmLabel={t('admin.site.restoreConfirm')}
        loading={saving}
        onConfirm={() => void restore()}
        onClose={() => setConfirmRestore(false)}
      >
        <p>{t('admin.site.restoreText')}</p>
      </ConfirmDialog>
    </div>
  )
}

/** Miniatura de la portada con el mismo degradado y textos que el Home */
function HeroPreview({ src }: { src: string }) {
  const { t } = useTranslation()
  return (
    <div className="relative isolate aspect-[16/9] overflow-hidden rounded-2xl border border-line/70 bg-surface-head shadow-card sm:aspect-[16/8]">
      <AnimatePresence initial={false}>
        {src && (
          <motion.img
            key={src.slice(0, 64) + src.length}
            src={src}
            alt=""
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0 -z-20 h-full w-full object-cover object-[70%_center]"
          />
        )}
      </AnimatePresence>
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-bg/80 from-0% via-bg/25 via-45% to-transparent to-70%" />
      <div className="flex h-full max-w-[62%] flex-col justify-center gap-2 p-4 sm:gap-3 sm:p-6">
        <p className="font-display text-[clamp(1rem,3.4vw,2rem)] leading-[1.05] font-bold text-ink">{t('home.hero.title')}</p>
        <p className="hidden text-xs leading-snug text-ink sm:block">{t('home.hero.subtitle')}</p>
        <div className="flex flex-wrap gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-[0.65rem] font-semibold text-on-accent sm:text-xs">
            <CalendarDays size={12} /> {t('home.hero.cta')}
          </span>
          <span className="rounded-full border border-ink/70 px-2.5 py-1 text-[0.65rem] font-semibold sm:text-xs">{t('home.hero.more')}</span>
        </div>
      </div>
    </div>
  )
}
