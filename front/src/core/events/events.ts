export type Locale = "en" | "es"

export interface User {
  id: string
  name: string
  email?: string
}

export interface AppRoute {
  path: string
  name: string
  params?: Record<string, string>
}

export interface NotificationEvent {
  id: string
  message: string
  kind?: "info" | "success" | "error"
  timeoutMs?: number
}

export interface EventMap {
  "app:boot": { startedAt: number }
  "app:ready": { startedAt: number }
  "app:offline": { online: boolean }
  "app:online": { online: boolean }

  "route:request": { path: string; replace?: boolean }
  "route:changed": AppRoute

  "ui:navigate": { path: string }
  "ui:toast": NotificationEvent

  "auth:loginRequested": { name: string; email: string; password: string }
  "auth:loggedIn": { user: User }
  "auth:logoutRequested": undefined
  "auth:loggedOut": undefined

  "settings:localeRequested": { locale: Locale }
  "settings:themeRequested": { theme: "dark" | "light" }
  "settings:resetRequested": undefined

  "i18n:loaded": { locale: Locale }
  "i18n:changed": { locale: Locale }

  "api:request": { id: string; url: string; method: string }
  "api:success": { id: string; url: string; status: number }
  "api:error": { id: string; url: string; status?: number; message: string }
}

export type EventKey = keyof EventMap
