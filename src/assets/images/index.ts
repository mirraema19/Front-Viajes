/**
 * Cargador de imágenes.
 *
 * Toma automáticamente cualquier archivo de esta carpeta por su nombre base.
 * Si existen `huatulco.jpg` y `huatulco.svg`, gana la foto (jpg/jpeg/png/webp/avif)
 * sobre el placeholder SVG. Para reemplazar una imagen basta con copiar la foto
 * real aquí con el mismo nombre (ej. `huatulco.jpg`).
 */
const files = import.meta.glob<string>('./*.{jpg,jpeg,png,webp,avif,svg}', {
  eager: true,
  import: 'default',
})

const priority = ['avif', 'webp', 'jpg', 'jpeg', 'png', 'svg']

const byName = new Map<string, { url: string; rank: number }>()

for (const [path, url] of Object.entries(files)) {
  const match = /\.\/(.+)\.(\w+)$/.exec(path)
  if (!match) continue
  const [, name, ext] = match
  const rank = priority.indexOf(ext.toLowerCase())
  const current = byName.get(name)
  if (!current || rank < current.rank) byName.set(name, { url, rank })
}

export type ImageName =
  | 'hero'
  | 'huatulco'
  | 'puerto-escondido'
  | 'mazunte'
  | 'zipolite'
  | 'san-agustinillo'
  | 'oaxaca'
  | 'avanza'
  | 'hiace'
  | 'transit'
  | 'sprinter'

export function image(name: ImageName): string {
  return byName.get(name)?.url ?? ''
}

/** Referencia guardable en la base de datos a una imagen del proyecto */
export const assetRef = (name: ImageName) => `asset:${name}`

/**
 * Convierte la referencia guardada en una URL para <img>:
 *  - "asset:huatulco" → URL del archivo en src/assets/images (sobrevive a cambios de build)
 *  - data URL / http(s) → se usa tal cual
 */
export function resolveImage(ref: string): string {
  if (ref.startsWith('asset:')) return byName.get(ref.slice(6))?.url ?? ''
  return ref
}
