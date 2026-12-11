import { CalendarCheck, Car, ExternalLink, Image, LogOut, MapPin } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink } from 'react-router-dom'
import { LogoMark } from '@/components/layout/Logo'
import { cn } from '@/lib/cn'
import { ADMIN_DESTINATIONS, ADMIN_HOME, ADMIN_SITE, ADMIN_VEHICLES } from '../admin-paths'
import { useAuth } from '../auth/auth-context'

/** Módulos del panel. Para agregar uno nuevo, añade su ruta en AdminApp y una entrada aquí. */
const NAV_ITEMS = [
  { to: ADMIN_HOME, labelKey: 'admin.nav.reservations', icon: CalendarCheck },
  { to: ADMIN_DESTINATIONS, labelKey: 'admin.nav.destinations', icon: MapPin },
  { to: ADMIN_VEHICLES, labelKey: 'admin.nav.vehicles', icon: Car },
  { to: ADMIN_SITE, labelKey: 'admin.nav.home', icon: Image },
] as const

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useTranslation()
  const { session, logout } = useAuth()
  const user = session?.user
  const initials = user?.name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')

  return (
    <div className="flex h-full flex-col">
      <Link to={ADMIN_HOME} onClick={onNavigate} className="flex items-center gap-3 px-2 py-1">
        <LogoMark className="h-11 w-auto shrink-0" />
        <span className="leading-tight font-display">
          <span className="block text-[0.95rem] font-bold">Huatulco P. Escondido</span>
          <span className="block text-sm text-ink-soft">{t('admin.brand')}</span>
        </span>
      </Link>

      <nav aria-label={t('admin.nav.main')} className="mt-8 flex-1">
        <ul className="space-y-1">
          {NAV_ITEMS.map(({ to, labelKey, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 font-medium transition-colors',
                    isActive ? 'bg-brand text-on-brand shadow-soft' : 'text-ink hover:bg-surface-head',
                  )
                }
              >
                <Icon size={20} />
                {t(labelKey)}
              </NavLink>
            </li>
          ))}
          <li>
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-medium text-ink-soft transition-colors hover:bg-surface-head hover:text-ink"
            >
              <ExternalLink size={20} />
              {t('admin.nav.viewSite')}
            </a>
          </li>
        </ul>
      </nav>

      {user && (
        <div className="mt-6 rounded-2xl border border-line bg-field p-3">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent font-bold text-on-accent">
              {initials}
            </span>
            <div className="min-w-0">
              <p className="truncate font-semibold">{user.name}</p>
              <p className="truncate text-xs text-ink-soft">{user.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onNavigate?.()
              void logout()
            }}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-line py-2 text-sm font-semibold text-ink transition-colors hover:border-danger hover:bg-danger hover:text-white"
          >
            <LogOut size={16} />
            {t('admin.nav.logout')}
          </button>
        </div>
      )}
    </div>
  )
}
