import type { To } from 'react-router-dom'

/**
 * Enlaces del menú.
 * - Con `hash`: secciones del Home ("/#destinos").
 * - Sin `hash`: páginas propias ("/sobre-nosotros").
 */
export const NAV_LINKS: Array<{ id: string; labelKey: string; to: To; page?: boolean }> = [
  { id: 'destinos', labelKey: 'nav.destinations', to: { pathname: '/', hash: '#destinos' } },
  { id: 'vehiculos', labelKey: 'nav.vehicles', to: { pathname: '/', hash: '#vehiculos' } },
  { id: 'nosotros', labelKey: 'nav.about', to: { pathname: '/sobre-nosotros' }, page: true },
  // El pie de página (contacto) está en todas las páginas: se queda en la página actual
  { id: 'contacto', labelKey: 'nav.contact', to: { hash: '#contacto' } },
]

export const ABOUT_PATH = '/sobre-nosotros'
