/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string
  readonly VITE_API_TOKEN: string
  readonly VITE_ALLOWED_EMAIL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
