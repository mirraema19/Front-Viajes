import { Mail, MapPin, Phone } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from '@/components/icons'
import { company, whatsappUrl } from '@/data/company'
import { Logo } from './Logo'
import { NAV_LINKS } from './nav-links'

export function Footer() {
  const { t } = useTranslation()
  const year = new Date().getFullYear()

  // Sólo se muestran los datos que ya tiene la empresa (ver src/data/company.ts)
  const contact = [
    company.whatsapp && { icon: WhatsAppIcon, label: company.whatsapp, href: whatsappUrl },
    company.phone && { icon: Phone, label: company.phone, href: `tel:${company.phone.replace(/\s/g, '')}` },
    company.email && { icon: Mail, label: company.email, href: `mailto:${company.email}` },
    company.address && { icon: MapPin, label: company.address },
  ].filter(Boolean) as Array<{ icon: typeof Mail; label: string; href?: string }>

  const social = [
    { icon: FacebookIcon, href: company.social.facebook, label: 'Facebook', color: 'bg-[#1877F2]' },
    {
      icon: InstagramIcon,
      href: company.social.instagram,
      label: 'Instagram',
      color: 'bg-[linear-gradient(45deg,#feda75_0%,#fa7e1e_25%,#d62976_50%,#962fbf_75%,#4f5bd5_100%)]',
    },
    { icon: TikTokIcon, href: company.social.tiktok, label: 'TikTok', color: 'bg-[#111111]' },
    { icon: WhatsAppIcon, href: whatsappUrl, label: 'WhatsApp', color: 'bg-[#25D366]' },
  ].filter((s) => s.href)

  return (
    <footer id="contacto" className="mt-20 border-t border-line bg-surface-head/60">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.4fr_1fr_1.3fr_0.9fr] lg:px-8">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-xs text-sm leading-relaxed text-ink-soft">{t('footer.tagline')}</p>
        </div>

        <div>
          <h3 className="mb-4 text-lg font-semibold">{t('footer.links')}</h3>
          <ul className="space-y-2.5 text-[0.95rem]">
            {NAV_LINKS.map((link) => (
              <li key={link.id}>
                <Link to={link.to} className="text-ink-soft transition-colors hover:text-brand">
                  {t(link.labelKey)}
                </Link>
              </li>
            ))}
            <li>
              <Link to={{ pathname: '/', hash: '#destinos' }} className="text-ink-soft transition-colors hover:text-brand">
                {t('footer.book')}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-lg font-semibold">{t('footer.contact')}</h3>
          <ul className="space-y-3 text-[0.95rem]">
            {contact.map(({ icon: Icon, label, href }) => (
              <li key={label} className="flex items-start gap-3">
                <Icon size={19} className="mt-0.5 shrink-0 text-icon" />
                {href ? (
                  <a
                    href={href}
                    target={href.startsWith('http') ? '_blank' : undefined}
                    rel="noreferrer"
                    className="break-all text-ink-soft transition-colors hover:text-brand"
                  >
                    {label}
                  </a>
                ) : (
                  <span className="text-ink-soft">{label}</span>
                )}
              </li>
            ))}
          </ul>
        </div>

        {social.length > 0 && (
          <div>
            <h3 className="mb-4 text-lg font-semibold">{t('footer.follow')}</h3>
            <div className="flex gap-3">
              {social.map(({ icon: Icon, href, label, color }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className={`grid size-11 place-items-center rounded-full text-white shadow-soft transition-all duration-200 hover:-translate-y-1 hover:scale-110 hover:shadow-lift ${color}`}
                >
                  <Icon size={20} strokeWidth={2} />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-line/70">
        <p className="mx-auto max-w-7xl px-4 py-5 text-center text-sm text-ink-soft sm:px-6 lg:px-8">
          © {year} {company.name}. {t('footer.rights')}
        </p>
      </div>
    </footer>
  )
}
