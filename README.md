# Huatulco Puerto Escondido Transfers — Panel público

Frontend del sitio público (cliente) de la agencia de traslados. Solo frontend: los datos son mocks
servidos por una capa de servicios lista para conectarse al backend.

**Stack:** Vite · React 19 · TypeScript · Tailwind CSS v4 · React Router · react-i18next · Motion ·
react-hook-form + zod · lucide-react · react-day-picker + date-fns.

## Comandos

```bash
pnpm install      # instalar dependencias
pnpm dev          # servidor de desarrollo (http://localhost:5173)
pnpm build        # verificación de tipos + build de producción en dist/
pnpm preview      # sirve el build de producción
pnpm lint         # ESLint
pnpm typecheck    # TypeScript
```

## Estructura

```
src/
  app/                 router, App y proveedores (tema)
  components/ui/       Button, SectionCard, Field, Input, Select, DatePicker, TimePicker,
                       RadioCard, Checkbox, Modal, Stepper, Tooltip, Collapse, Reveal, Spinner
  components/layout/   Header, Footer, LanguageSwitcher, ThemeToggle, MobileMenu, Logo, PublicLayout
  components/icons/    Banderas, redes sociales, decoraciones SVG
  features/public/
    home/              Hero, Cotiza tu traslado, Destinos, Traslado personalizado, Flota
    booking/           Wizard de reservación (3 pasos: vehículo, viaje, contacto), resumen, esquema zod y utilidades
    not-found/         Página 404
  features/admin/
    admin-paths.ts     Ruta secreta del panel
    AdminApp.tsx       Rutas del panel (se carga bajo demanda)
    auth/              AuthProvider, guards (RequireAuth / GuestOnly), LoginPage, sesión
    layout/            AdminLayout, sidebar
    reservations/      Listado con filtros y detalle con cambio de estado
    destinations/      CRUD de destinos (nombre ES/EN, descripción, precio, aeropuerto, imagen)
    vehicles/          CRUD de vehículos (nombre, categoría ES/EN, pasajeros, maletas, imagen)
    components/        ImageUpload, Switch, ConfirmDialog, PageHeader
  data/                Semillas de la base mock: destinos, vehículos, reservaciones; aeropuertos, empresa
  services/            Funciones async que hoy devuelven los mocks (aquí se conectará la API)
  i18n/                es.json / en.json
  styles/index.css     Tokens de color (modo día y noche), fuentes y animaciones
```

## Panel administrador

- URL: **`/ydppcqgf4u7c`** (redirige a `/ydppcqgf4u7c/login` si no hay sesión). `/admin` no existe
  y muestra la página 404, para que los bots que prueban rutas comunes no encuentren el panel.
- Para cambiar la ruta, copia `.env.example` como `.env` y define `VITE_ADMIN_PATH=/tu-ruta`
  (reinicia `pnpm dev`). Comparte la ruta sólo con quien administre el sitio.
- La ruta queda dentro del JavaScript público: dificulta encontrar el panel, pero no es una
  protección por sí sola. Lo que protege los datos es el login y la validación en el backend.
- **Credenciales demo:** `admin@hpetransfers.com` / `Admin123*`
- "Mantener la sesión iniciada" guarda la sesión en `localStorage`; sin marcar, en `sessionStorage`
  (se borra al cerrar la pestaña). La sesión expira a las 8 horas.
- **Reservaciones:** pestañas por estado con conteo, búsqueda (folio, cliente, correo, teléfono,
  destino), filtro por tipo, orden y paginación. Los filtros viven en la URL.
  En el detalle se cambia el estado (pendiente → confirmada → completada, o cancelada) con confirmación.
- **Destinos:** crear, editar, ocultar/mostrar y eliminar. Nombre y descripción en español e inglés,
  precio desde (MXN), aeropuerto más cercano e imagen (arrastrar y soltar; se optimiza a WEBP en el
  navegador). La dirección `/reservar/<slug>` se genera con el nombre en español.
- **Vehículos:** crear, editar, ocultar/mostrar y eliminar. Nombre (flota), nombre en la reserva
  ES/EN, pasajeros mínimo/máximo, maletas e imagen. Siempre debe quedar un vehículo activo.
- **Página de inicio:** cambia la imagen de fondo de la portada del Home (con vista previa y botón
  para restaurar la original).
- Todo se refleja en el sitio público al instante (también en otras pestañas abiertas): Home (destinos, "Cotiza tu traslado", flota) y formulario de
  reserva (vehículos, límites de pasajeros/maletas). Lo oculto no aparece y su página da 404.
- El sitio y el panel comparten la "base de datos" mock de `src/services/mock-db.ts`, guardada en el
  `localStorage` **de cada navegador** (lo que cambies en tu navegador no lo ve otra persona hasta
  que exista el backend). Para reiniciarla, borra las claves `mock-db:*` del `localStorage`.
- `localStorage` tiene un límite (~5 MB): las imágenes se comprimen, pero si se llena, el panel
  avisa "No hay espacio para guardar".

**Al conectar el backend:** reemplaza los servicios de `src/services/` marcados con `TODO(API)`
(auth, reservations, destinations, vehicles), sube las imágenes como archivo a la API en lugar de
data URL (`lib/image-file.ts`), elimina `mock-db.ts`, las semillas de `data/` y el recuadro de
credenciales demo de `LoginPage.tsx`.
La seguridad real (validar el token en cada petición) debe hacerla el backend: las rutas protegidas
del frontend sólo controlan qué se muestra.

**Agregar un módulo** (destinos, flota, cotizaciones…): crea su carpeta en `src/features/admin`,
su ruta en `AdminApp.tsx` y su entrada en `NAV_ITEMS` (`layout/SidebarContent.tsx`).

## Reemplazar imágenes

Las imágenes están en `src/assets/images/`. Hoy son ilustraciones SVG de ejemplo. Para usar fotos
reales, copia el archivo con **el mismo nombre** y extensión `.jpg`, `.png` o `.webp`.
La foto tiene prioridad sobre el SVG automáticamente (puedes borrar el SVG).

| Archivo | Uso |
| --- | --- |
| `hero` | Portada del Home |
| `huatulco`, `puerto-escondido`, `mazunte`, `zipolite`, `puerto-angel`, `oaxaca` | Tarjetas de destino y banner de reservación |
| `avanza`, `hiace`, `transit`, `sprinter` | Flota (mejor PNG con fondo transparente) |

## Datos mock y API

- Destinos y precios: `src/data/destinations.ts`
- Vehículos y capacidades: `src/data/vehicles.ts`
- Aeropuertos: `src/data/airports.ts`
- Teléfono, WhatsApp, correo y redes: `src/data/company.ts`

Para conectar el backend, reemplaza el cuerpo de las funciones en `src/services/*.service.ts`
(están marcadas con `TODO(API)`) por llamadas HTTP. Define `VITE_API_URL` en un archivo `.env`.
El objeto que se envía al confirmar una reservación está tipado en `BookingRequest` (`src/types`)
y hoy se imprime en la consola del navegador.

## Colores

Todos los colores son variables CSS en `src/styles/index.css` (`:root` para el modo día,
`.dark` para el modo noche). Cambia un valor ahí y se aplica en todo el sitio.

## Información del cliente (CHECKLIST.MD)

Ya aplicada: nombre de la empresa, correo de notificaciones, flota (Minivan 1–4, Van 1–9,
Minibús Transit 1–15, Minibús Sprinter 1–18), destinos (Bahías de Huatulco, Puerto Escondido,
Mazunte, Zipolite, San Agustinillo, Oaxaca + cotización personalizada), terminales ADO como punto
de llegada/salida, lista de precios por zona y vehículo, servicios 100 % privados y la sección
"Sobre nosotros". Los precios se editan en el panel → Destinos → "Tarifas por zona y vehículo".

### Pendientes (por confirmar con el cliente)

- Logotipo en buena calidad (hoy se usa una ilustración provisional en `components/layout/Logo.tsx`).
- Eslogan.
- Redes sociales, WhatsApp y teléfono (`src/data/company.ts`; vacíos = no se muestran).
- Capacidad de equipaje por vehículo y nombre comercial de cada vehículo.
- Precios de la Sprinter (hoy "Por cotizar").
- Precios para Oaxaca (hoy "Precio a cotizar").
- Viaje redondo (R/T) de Puerto Escondido, Zipolite, Mazunte y San Agustinillo (hoy 2 × sencillo).
- Tarifas desde PXM, OAX y terminales ADO (las del cliente son desde HUX; el resto sale "Por cotizar").
- Confirmar si el precio es por vehículo (así está implementado) y si las tarifas pueden cambiar.
- Fotografías reales de destinos, vehículos y portada.
