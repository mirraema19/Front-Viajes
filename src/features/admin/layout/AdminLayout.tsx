import { Menu } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { Suspense, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useOutlet } from 'react-router-dom'
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher'
import { LogoMark } from '@/components/layout/Logo'
import { ThemeToggle } from '@/components/layout/ThemeToggle'
import { Modal } from '@/components/ui/Modal'
import { PageLoader } from '@/components/ui/Spinner'
import { SidebarContent } from './SidebarContent'

export function AdminLayout() {
  const { t } = useTranslation()
  const location = useLocation()
  const outlet = useOutlet()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-dvh bg-bg lg:pl-72">
      {/* Sidebar fijo (escritorio) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r border-line/70 bg-surface p-5 lg:block">
        <SidebarContent />
      </aside>

      {/* Barra superior */}
      <header className="sticky top-0 z-20 border-b border-line/60 bg-bg/85 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
        <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 lg:hidden">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={t('admin.nav.openMenu')}
              aria-expanded={menuOpen}
              className="grid size-11 place-items-center rounded-full border border-line bg-field shadow-soft"
            >
              <Menu size={22} />
            </button>
            <LogoMark className="h-9 w-auto" />
            <span className="hidden font-display font-semibold min-[420px]:inline">{t('admin.brand')}</span>
          </div>
          <span className="hidden font-display text-lg font-semibold text-ink-soft lg:inline">{t('admin.brand')}</span>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <AnimatePresence mode="wait" initial={false}>
        <motion.main
          key={location.pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="mx-auto max-w-7xl px-4 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6 lg:px-8 lg:py-8"
        >
          <Suspense fallback={<PageLoader label={t('common.loading')} />}>{outlet}</Suspense>
        </motion.main>
      </AnimatePresence>

      {/* Menú lateral en móvil y tablet */}
      <Modal open={menuOpen} onClose={() => setMenuOpen(false)} title={t('admin.nav.account')} variant="drawer-left" className="lg:hidden">
        <SidebarContent onNavigate={() => setMenuOpen(false)} />
      </Modal>
    </div>
  )
}
