/**
 * Datos de la empresa (CHECKLIST del cliente).
 * Los campos vacíos están PENDIENTES: mientras estén vacíos, el sitio no los muestra.
 */
export const company = {
  name: 'Huatulco & Puerto Escondido Transfers',
  domain: 'huatulcopuertoescondidotransfers.com',
  /** Correo para notificaciones de reservación */
  email: 'huatulcopuertotransfers@gmail.com',
  /** PENDIENTE: número de WhatsApp, ej. '+52 958 123 4567' */
  whatsapp: '',
  /** PENDIENTE: teléfono de contacto */
  phone: '',
  address: 'Bahías de Huatulco, Oaxaca, México',
  /** PENDIENTE: redes sociales (dejar '' las que no existan) */
  social: {
    facebook: '',
    instagram: '',
    tiktok: '',
  },
}

/** Enlace de WhatsApp a partir del número ('' si no hay número) */
export const whatsappUrl = company.whatsapp ? `https://wa.me/${company.whatsapp.replace(/\D/g, '')}` : ''

export const phoneCountryCodes = [
  { code: '+52', country: 'MX' },
  { code: '+1', country: 'US/CA' },
  { code: '+34', country: 'ES' },
  { code: '+44', country: 'UK' },
  { code: '+49', country: 'DE' },
  { code: '+33', country: 'FR' },
  { code: '+39', country: 'IT' },
  { code: '+54', country: 'AR' },
  { code: '+57', country: 'CO' },
  { code: '+56', country: 'CL' },
] as const
