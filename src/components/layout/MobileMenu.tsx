import { ChevronRight } from 'lucide-react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Modal } from '@/components/ui/Modal'
import { LanguageSwitcher } from './LanguageSwitcher'
import { NAV_LINKS } from './nav-links'
import { ThemeToggle } from './ThemeToggle'

export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation()
  return (
    <Modal open={open} onClose={onClose} title={t('brand.line3')} variant="drawer">
      <nav aria-label={t('nav.main')}>
        <ul className="flex flex-col gap-1">
          {NAV_LINKS.map((link, i) => (
            <motion.li
              key={link.id}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.08 + i * 0.06 }}
            >
              <Link
                to={link.to}
                onClick={onClose}
                className="flex items-center justify-between rounded-xl px-3 py-3.5 text-lg font-medium text-ink transition-colors hover:bg-surface-head"
              >
                {t(link.labelKey)}
                <ChevronRight size={20} className="text-icon" />
              </Link>
            </motion.li>
          ))}
        </ul>
      </nav>

      <div className="mt-6 space-y-4 border-t border-line pt-6">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-ink-soft">{t('nav.language')}</span>
          <LanguageSwitcher />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-ink-soft">{t('nav.theme')}</span>
          <ThemeToggle />
        </div>
      </div>
    </Modal>
  )
}
