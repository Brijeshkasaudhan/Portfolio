/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_COUNTER_API_URL?: string
  readonly VITE_GOATCOUNTER_CODE?: string
  readonly VITE_CONTACT_ENDPOINT?: string
  readonly VITE_WEB3FORMS_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
