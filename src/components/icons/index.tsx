import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement> & { size?: number }

/** Banderas en SVG (Windows no muestra emojis de banderas) */
export function FlagMX({ size = 20, ...props }: IconProps) {
  return (
    <svg width={size} height={(size * 2) / 3} viewBox="0 0 30 20" aria-hidden {...props}>
      <rect width="10" height="20" fill="#006847" />
      <rect x="10" width="10" height="20" fill="#fff" />
      <rect x="20" width="10" height="20" fill="#ce1126" />
      <circle cx="15" cy="10" r="2.6" fill="#8c5a2b" />
      <path d="M12.6 11.6 q2.4 2 4.8 0" stroke="#3f7a3a" strokeWidth="0.9" fill="none" />
    </svg>
  )
}

export function FlagUS({ size = 20, ...props }: IconProps) {
  return (
    <svg width={size} height={(size * 2) / 3} viewBox="0 0 30 20" aria-hidden {...props}>
      <rect width="30" height="20" fill="#fff" />
      {[0, 2, 4, 6, 8, 10, 12].map((i) => (
        <rect key={i} y={(i * 20) / 13} width="30" height={20 / 13} fill="#b22234" />
      ))}
      <rect width="13" height={(20 / 13) * 7} fill="#3c3b6e" />
    </svg>
  )
}

export function WhatsAppIcon({ size = 20, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      <path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.4z" />
      <path d="M9 8.6c0 3.3 2.9 6.3 6.3 6.4l1.2-1.4-1.9-1-0.9 0.8c-1-0.4-2.2-1.6-2.6-2.6l0.8-0.9-1-1.9z" />
    </svg>
  )
}

export function FacebookIcon({ size = 20, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  )
}

export function InstagramIcon({ size = 20, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  )
}

export function TikTokIcon({ size = 20, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      <path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5" />
      <path d="M14 3c.5 2.5 2.3 4.3 5 4.6" />
    </svg>
  )
}

/** Hoja de palma en línea para decoración */
export function PalmLeaf(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 300 300" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden {...props}>
      <path d="M40 280 C 110 200 170 130 270 30" />
      {Array.from({ length: 11 }).map((_, i) => {
        const t = 0.12 + i * 0.075
        const x = 40 + (270 - 40) * t
        const y = 280 - (280 - 30) * t
        const len = 95 - i * 6
        return (
          <g key={i}>
            <path d={`M${x} ${y} q ${-len * 0.35} ${-len * 0.25} ${-len * 0.55} ${-len * 0.95}`} />
            <path d={`M${x} ${y} q ${len * 0.3} ${len * 0.1} ${len * 0.95} ${len * 0.5}`} />
          </g>
        )
      })}
    </svg>
  )
}

/** Separador ondulado (tarjeta de resumen) */
export function WaveDivider(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 80 10" fill="none" aria-hidden {...props}>
      <path d="M2 6 C 18 0 30 10 42 5 S 66 1 78 5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}
