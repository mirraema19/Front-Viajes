import { assetRef } from '@/assets/images'
import type { SiteSettings } from '@/types'

/** Imagen de portada original (src/assets/images/hero.*) */
export const DEFAULT_HERO_IMAGE = assetRef('hero')

/** Configuración inicial del sitio (semilla de la base mock). Se edita en el panel: Página de inicio. */
export const siteSettingsSeed: SiteSettings = {
  id: 'site',
  heroImage: DEFAULT_HERO_IMAGE,
}
