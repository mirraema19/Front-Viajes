import { resolveImage } from '@/assets/images'
import { DEFAULT_HERO_IMAGE, siteSettingsSeed } from '@/data/site-settings'
import type { SiteSettings } from '@/types'
import { mockDelay } from './http'
import { settingsTable } from './mock-db'

const current = (): SiteSettings => settingsTable.get('site') ?? siteSettingsSeed

/* ───────────── Sitio público ───────────── */

// TODO(API): GET /site-settings
export function getSiteSettings(): Promise<SiteSettings> {
  const s = current()
  return mockDelay({ ...s, heroImage: resolveImage(s.heroImage) || resolveImage(DEFAULT_HERO_IMAGE) }, 120)
}

/* ───────────── Panel administrador (referencia de imagen sin resolver) ───────────── */

// TODO(API): GET /admin/site-settings
export function getSiteSettingsRaw(): Promise<SiteSettings> {
  return mockDelay(current(), 150)
}

// TODO(API): PATCH /admin/site-settings { heroImage }
export async function updateHeroImage(heroImage: string): Promise<SiteSettings> {
  const updated = settingsTable.get('site')
    ? settingsTable.update('site', { heroImage }) // puede lanzar StorageFullError
    : settingsTable.insert({ ...siteSettingsSeed, heroImage, updatedAt: new Date().toISOString() })
  return mockDelay(updated ?? current(), 500)
}

export function resetHeroImage(): Promise<SiteSettings> {
  return updateHeroImage(DEFAULT_HERO_IMAGE)
}

export const isDefaultHeroImage = (ref: string) => ref === DEFAULT_HERO_IMAGE
