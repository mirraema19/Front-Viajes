/**
 * Optimiza una imagen en el navegador antes de guardarla:
 * la redimensiona y la comprime (WEBP o JPEG) y devuelve un data URL.
 * Con backend, en lugar del data URL se subiría el archivo (o el blob) a la API.
 */
export type ImageFileError = 'type' | 'size' | 'read'

export class ImageProcessError extends Error {
  constructor(public code: ImageFileError) {
    super(code)
  }
}

const MAX_BYTES = 10 * 1024 * 1024

interface Options {
  maxWidth: number
  maxHeight: number
  quality?: number
  /**
   * Si la foto ya está en JPEG/WEBP, cabe en las medidas máximas y pesa menos que esto (bytes),
   * se guarda tal cual, sin recomprimir (evita perder calidad dos veces).
   */
  keepOriginalUnder?: number
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new ImageProcessError('read'))
    reader.readAsDataURL(file)
  })
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new ImageProcessError('read'))
    }
    img.src = url
  })
}

export async function compressImage(
  file: File,
  { maxWidth, maxHeight, quality = 0.82, keepOriginalUnder = 0 }: Options,
): Promise<string> {
  if (!file.type.startsWith('image/')) throw new ImageProcessError('type')
  if (file.size > MAX_BYTES) throw new ImageProcessError('size')

  const img = await loadImage(file)
  const fits = img.naturalWidth <= maxWidth && img.naturalHeight <= maxHeight
  if (fits && file.size <= keepOriginalUnder && /^image\/(jpeg|webp)$/.test(file.type)) {
    return readAsDataUrl(file)
  }

  const scale = Math.min(1, maxWidth / img.naturalWidth, maxHeight / img.naturalHeight)
  const width = Math.max(1, Math.round(img.naturalWidth * scale))
  const height = Math.max(1, Math.round(img.naturalHeight * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new ImageProcessError('read')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, 0, 0, width, height)

  // WEBP conserva transparencia (vehículos en PNG) y pesa menos.
  // Si el navegador no lo soporta (devuelve PNG), se usa JPEG para fotos.
  const webp = canvas.toDataURL('image/webp', quality)
  if (webp.startsWith('data:image/webp')) return webp
  return file.type === 'image/png' ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', quality)
}
