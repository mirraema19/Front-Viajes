import { useTranslation } from 'react-i18next'
import type { Lang, Localized } from '@/types'

/** Idioma actual normalizado + helper para textos localizados de los datos */
export function useLang() {
  const { i18n } = useTranslation()
  const lang: Lang = i18n.resolvedLanguage === 'en' ? 'en' : 'es'
  const l = (value: Localized) => value[lang]
  return { lang, l, setLang: (next: Lang) => i18n.changeLanguage(next) }
}
