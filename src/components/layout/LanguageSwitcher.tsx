import { Check, ChevronDown } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FlagMX, FlagUS } from '@/components/icons'
import { useLang } from '@/hooks/useLang'
import { cn } from '@/lib/cn'
import type { Lang } from '@/types'

const FLAGS: Record<Lang, typeof FlagMX> = { es: FlagMX, en: FlagUS }

export function LanguageSwitcher({ className }: { className?: string }) {
  const { t } = useTranslation()
  const { lang, setLang } = useLang()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const Flag = FLAGS[lang]

  return (
    <div ref={ref} className={cn('relative', className)}>
      <button
        type="button"
        aria-label={t('lang.label')}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex h-11 items-center gap-2 rounded-full border border-line bg-field px-4 text-sm font-semibold text-ink shadow-soft transition-colors hover:border-icon/60"
      >
        <Flag size={22} className="rounded-[3px]" />
        <span>{lang.toUpperCase()}</span>
        <ChevronDown size={16} className={cn('transition-transform duration-200', open && 'rotate-180')} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            aria-label={t('nav.language')}
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 z-50 mt-2 w-44 origin-top-right overflow-hidden rounded-2xl border border-line bg-field p-1.5 shadow-lift"
          >
            {(['es', 'en'] as Lang[]).map((code) => {
              const ItemFlag = FLAGS[code]
              const selected = code === lang
              return (
                <li key={code}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      void setLang(code)
                      setOpen(false)
                    }}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors hover:bg-surface-head',
                      selected && 'font-semibold',
                    )}
                  >
                    <ItemFlag size={22} className="rounded-[3px]" />
                    <span className="flex-1">{t(`lang.${code}`)}</span>
                    {selected && <Check size={16} className="text-brand" />}
                  </button>
                </li>
              )
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
