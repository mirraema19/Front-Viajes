import type { Airport } from '@/types'

/** Puntos de llegada/salida (CHECKLIST: aeropuertos HUX, PXM, OAX y terminales ADO) */
export const airports: Airport[] = [
  {
    code: 'HUX',
    kind: 'airport',
    name: {
      es: 'Aeropuerto Internacional de Huatulco (HUX)',
      en: 'Huatulco International Airport (HUX)',
    },
  },
  {
    code: 'PXM',
    kind: 'airport',
    name: {
      es: 'Aeropuerto Internacional de Puerto Escondido (PXM)',
      en: 'Puerto Escondido International Airport (PXM)',
    },
  },
  {
    code: 'OAX',
    kind: 'airport',
    name: {
      es: 'Aeropuerto Internacional de Oaxaca (OAX)',
      en: 'Oaxaca International Airport (OAX)',
    },
  },
  {
    code: 'ADO_HUX',
    kind: 'bus',
    name: {
      es: 'Terminal de autobuses ADO Huatulco',
      en: 'ADO Bus Station Huatulco',
    },
  },
  {
    code: 'ADO_PXM',
    kind: 'bus',
    name: {
      es: 'Terminal de autobuses ADO Puerto Escondido',
      en: 'ADO Bus Station Puerto Escondido',
    },
  },
]

export const isBusTerminal = (code: string) => airports.find((a) => a.code === code)?.kind === 'bus'
