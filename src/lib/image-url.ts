/**
 * Optimización de entrega con Cloudinary.
 *
 * Si la imagen está en Cloudinary, se pide una versión ajustada al tamaño en que se muestra:
 *   https://res.cloudinary.com/demo/image/upload/v1/destinos/huatulco.jpg
 *   → https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,c_limit,w_800/v1/destinos/huatulco.jpg
 * f_auto = mejor formato para el navegador (WEBP/AVIF), q_auto = calidad automática,
 * c_limit,w_800 = máximo 800 px de ancho (nunca agranda).
 *
 * Cualquier otra imagen (data URL, archivos del proyecto) se devuelve sin cambios.
 */
export function optimizedImage(src: string, width: number): string {
  if (!src.includes('res.cloudinary.com') || !src.includes('/upload/')) return src
  // Si ya trae transformaciones, no se duplican
  if (/\/upload\/[^/]*(f_auto|q_auto|w_\d+)/.test(src)) return src
  return src.replace('/upload/', `/upload/f_auto,q_auto,c_limit,w_${Math.round(width)}/`)
}

/** Anchos usados en el sitio (≈ 2× el tamaño en pantalla para pantallas Retina) */
export const IMAGE_WIDTH = {
  hero: 2400,
  banner: 1920,
  card: 800,
  vehicle: 640,
  summary: 700,
  thumb: 160,
} as const
