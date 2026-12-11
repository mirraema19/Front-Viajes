import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/cn'

/** Ilustración del logo: montañas café, sol amarillo y ola azul */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 64" className={className} aria-hidden>
      <circle cx="72" cy="22" r="15" fill="var(--accent)" />
      <path d="M4 52 C 24 44 34 22 50 14 C 62 26 70 34 86 36 C 98 38 108 44 116 50 C 96 44 80 44 60 48 C 40 52 22 52 4 52Z" fill="var(--brand)" />
      <path d="M32 50 C 44 36 54 28 64 28 C 74 36 84 40 100 44 C 84 44 66 46 48 50Z" fill="var(--icon)" opacity=".85" />
      <path d="M8 58 C 30 50 54 50 76 54 C 90 56 104 54 116 50" stroke="var(--sea)" strokeWidth="5" strokeLinecap="round" fill="none" />
    </svg>
  )
}

export function Logo({ className, compact }: { className?: string; compact?: boolean }) {
  const { t } = useTranslation()
  return (
    <Link to="/" aria-label={t('brand.home')} className={cn('group flex items-center gap-2.5', className)}>
      <LogoMark className="h-11 w-auto shrink-0 transition-transform duration-500 group-hover:-rotate-3 group-hover:scale-105 sm:h-14" />
      <span className={cn('font-display leading-[1.02] text-ink', compact && 'max-[380px]:hidden')}>
        <span className="block text-[1.05rem] font-bold sm:text-[1.3rem]">{t('brand.line1')}</span>
        <span className="block text-[1.05rem] font-bold sm:text-[1.3rem]">{t('brand.line2')}</span>
        <span className="block text-[0.95rem] font-medium tracking-wide sm:text-[1.15rem]">{t('brand.line3')}</span>
      </span>
    </Link>
  )
}
