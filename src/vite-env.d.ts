/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL del backend (cuando exista) */
  readonly VITE_API_URL?: string
  /** Ruta base del panel administrador, ej. "/ydppcqgf4u7c" */
  readonly VITE_ADMIN_PATH?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
