import { Menu } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router-dom'
import { cn } from '@/lib/cn'
import { LanguageSwitcher } from './LanguageSwitcher'
import { Logo } from './Logo'
import { MobileMenu } from './MobileMenu'
import { NAV_LINKS } from './nav-links'
import { ThemeToggle } from './ThemeToggle'

export function Header() {
  const { t } = useTranslation()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()
  // Enlaces a páginas propias (ej. Sobre nosotros) quedan resaltados cuando estás en ellas
  const isActive = (link: (typeof NAV_LINKS)[number]) =>
    !!link.page && typeof link.to === 'object' && link.to.pathname === pathname

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={cn(
        'sticky top-0 z-50 pt-[env(safe-area-inset-top)] transition-[background-color,box-shadow,backdrop-filter] duration-300',
        scrolled ? 'bg-bg/80 shadow-soft backdrop-blur-xl' : 'bg-bg',
      )}
    >
      <div
        className={cn(
          'mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 transition-[padding] duration-300 sm:px-6 lg:px-8',
          scrolled ? 'py-2' : 'py-3',
        )}
      >
        <Logo compact className="min-w-0" />

        <nav aria-label={t('nav.main')} className="hidden lg:block">
          <ul className="flex items-center gap-1 xl:gap-4">
            {NAV_LINKS.map((link) => (
              <li key={link.id}>
                <Link
                  to={link.to}
                  aria-current={isActive(link) ? 'page' : undefined}
                  className={cn(
                    'group relative px-3 py-2 text-[1.05rem] font-medium whitespace-nowrap transition-colors hover:text-brand',
                    isActive(link) ? 'text-brand' : 'text-ink',
                  )}
                >
                  {t(link.labelKey)}
                  <span
                    aria-hidden
                    className={cn(
                      'absolute inset-x-3 -bottom-0.5 h-0.5 origin-left rounded-full bg-accent transition-transform duration-300 group-hover:scale-x-100',
                      isActive(link) ? 'scale-x-100' : 'scale-x-0',
                    )}
                  />
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          {/* En móvil están dentro del menú hamburguesa */}
          <div className="hidden items-center gap-2 sm:flex">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label={t('nav.openMenu')}
            aria-expanded={menuOpen}
            className="grid size-11 place-items-center rounded-full border border-line bg-field text-ink shadow-soft lg:hidden"
          >
            <Menu size={22} />
          </button>
        </div>
      </div>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </header>
  )
}
