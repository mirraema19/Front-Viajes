import { ImagePlus, RefreshCw, Trash2 } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useId, useRef, useState, type DragEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { resolveImage } from '@/assets/images'
import { Spinner } from '@/components/ui/Spinner'
import { cn } from '@/lib/cn'
import { compressImage, ImageProcessError } from '@/lib/image-file'
import { UploadError, uploadImage, type UploadFolder } from '@/services/uploads.service'

interface ImageUploadProps {
  id?: string
  /** Carpeta en Cloudinary (destinations | vehicles | site) */
  folder: UploadFolder
  /** Referencia guardada ("asset:…" o data URL) */
  value: string
  onChange: (value: string) => void
  error?: string
  /** 'cover' para fotos de destinos, 'contain' para vehículos con fondo transparente */
  fit?: 'cover' | 'contain'
  aspect?: string
  maxWidth?: number
  maxHeight?: number
  /** Calidad WEBP/JPEG al recomprimir (0–1) */
  quality?: number
  /** Guarda la foto sin recomprimir si ya es JPEG/WEBP, cabe en las medidas y pesa menos que esto */
  keepOriginalUnder?: number
}

const UPLOAD_ERRORS = {
  'too-large': 'admin.image.errorTooLarge',
  unauthorized: 'admin.image.errorUnauthorized',
  network: 'admin.image.errorNetwork',
  failed: 'admin.image.errorUpload',
} as const

/** Selector de imagen con arrastrar y soltar, vista previa y optimización automática */
export function ImageUpload({
  id,
  folder,
  value,
  onChange,
  error,
  fit = 'cover',
  aspect = 'aspect-[16/9]',
  maxWidth = 1600,
  maxHeight = 1200,
  quality,
  keepOriginalUnder,
}: ImageUploadProps) {
  const { t } = useTranslation()
  const autoId = useId()
  const inputId = id ?? autoId
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)
  const src = value ? resolveImage(value) : ''

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    setLocalError(null)
    setProcessing(true)
    try {
      // 1) Se optimiza en el navegador  2) Se sube (Cloudinary vía backend, o data URL en modo mock)
      const optimized = await compressImage(file, { maxWidth, maxHeight, quality, keepOriginalUnder })
      const { url } = await uploadImage(optimized, folder)
      onChange(url)
    } catch (err) {
      if (err instanceof UploadError) {
        setLocalError(UPLOAD_ERRORS[err.code])
      } else {
        const code = err instanceof ImageProcessError ? err.code : 'read'
        setLocalError(`admin.image.error${code[0].toUpperCase()}${code.slice(1)}`)
      }
    } finally {
      setProcessing(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragging(false)
    void handleFile(e.dataTransfer.files[0])
  }

  const shownError = localError ?? error

  return (
    <div>
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="sr-only"
        onChange={(e) => void handleFile(e.target.files?.[0])}
      />

      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          'relative overflow-hidden rounded-2xl border-2 border-dashed transition-colors',
          aspect,
          dragging ? 'border-accent bg-accent/10' : shownError ? 'border-danger' : 'border-line',
          src && !dragging && 'border-solid',
          fit === 'contain' && 'bg-gradient-to-b from-field to-surface-head/60',
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          {src ? (
            <motion.img
              key={src.slice(0, 64) + src.length}
              src={src}
              alt=""
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className={cn('h-full w-full', fit === 'cover' ? 'object-cover' : 'object-contain p-4')}
            />
          ) : (
            <motion.label
              key="empty"
              htmlFor={inputId}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex h-full cursor-pointer flex-col items-center justify-center gap-2 bg-field/60 p-6 text-center"
            >
              <ImagePlus size={36} strokeWidth={1.5} className="text-icon" />
              <span className="text-sm">
                {t('admin.image.drop')} <span className="font-semibold text-brand underline">{t('admin.image.choose')}</span>
              </span>
              <span className="text-xs text-ink-soft">{t('admin.image.hint')}</span>
            </motion.label>
          )}
        </AnimatePresence>

        {processing && (
          <div className="absolute inset-0 grid place-items-center bg-bg/70 backdrop-blur-sm">
            <span className="flex items-center gap-2 text-sm font-medium">
              <Spinner /> {t('admin.image.processing')}
            </span>
          </div>
        )}
      </div>

      {src && (
        <div className="mt-3 flex flex-wrap gap-2">
          <label
            htmlFor={inputId}
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-line bg-field px-4 text-sm font-semibold transition-colors hover:bg-surface-head"
          >
            <RefreshCw size={15} /> {t('admin.image.change')}
          </label>
          <button
            type="button"
            onClick={() => onChange('')}
            className="inline-flex h-9 items-center gap-2 rounded-full px-4 text-sm font-semibold text-danger transition-colors hover:bg-danger/10"
          >
            <Trash2 size={15} /> {t('admin.image.remove')}
          </button>
        </div>
      )}

      {shownError && (
        <p role="alert" className="mt-2 text-xs font-medium text-danger">
          {t(shownError)}
        </p>
      )}
    </div>
  )
}
