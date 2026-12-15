interface ImportMetaEnv {
  readonly VITE_BASE_URL: string
  readonly VITE_ADMIN_ROLE_CODE: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
