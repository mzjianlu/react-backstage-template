declare const __APP_BUILD_HASH__: string

interface ImportMetaEnv {
  readonly VITE_BASE_URL: string
  readonly VITE_MOCK_EMPTY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
