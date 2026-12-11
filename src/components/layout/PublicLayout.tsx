import { AnimatePresence, motion } from 'motion/react'
import { Suspense } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useOutlet } from 'react-router-dom'
import { PageLoader } from '@/components/ui/Spinner'
import { Footer } from './Footer'
import { Header } from './Header'
import { ScrollManager } from './ScrollManager'

/** Layout del panel público: header, transición entre páginas y footer */
export function PublicLayout() {
  const { t } = useTranslation()
  const location = useLocation()
  const outlet = useOutlet()

  return (
    // overflow-x-clip en un contenedor (no sólo en body): en iOS Safari es lo que realmente
    // evita que la página se ensanche. "clip" no rompe el header sticky.
    <div className="relative flex min-h-dvh w-full flex-col overflow-x-clip">
      <a
        href="#main"
        className="sr-only z-[200] rounded-full bg-accent px-4 py-2 font-semibold text-on-accent focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {t('nav.skip')}
      </a>
      <Header />
      <ScrollManager />
      <AnimatePresence
        mode="wait"
        initial={false}
        onExitComplete={() => {
          if (!window.location.hash) window.scrollTo({ top: 0 })
        }}
      >
        <motion.main
          id="main"
          key={location.pathname}
          className="flex-1"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        >
          <Suspense fallback={<PageLoader label={t('common.loading')} />}>{outlet}</Suspense>
        </motion.main>
      </AnimatePresence>
      <Footer />
    </div>
  )
}
