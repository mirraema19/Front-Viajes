const HEADER_OFFSET = 88

/** Hace scroll suave a un elemento descontando la altura del header fijo */
export function scrollToElement(el: Element, offset = HEADER_OFFSET) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const top = el.getBoundingClientRect().top + window.scrollY - offset
  window.scrollTo({ top: Math.max(top, 0), behavior: reduce ? 'auto' : 'smooth' })
}

/** Busca un id (reintentando mientras se renderiza la página) y hace scroll */
export function scrollToId(id: string, tries = 20) {
  const el = document.getElementById(id)
  if (el) {
    scrollToElement(el)
    return
  }
  if (tries > 0) window.setTimeout(() => scrollToId(id, tries - 1), 50)
}
