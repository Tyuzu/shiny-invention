import type { Locale } from "../core/events/events"

export const appConfig = {
  name: "Newxet",
  apiBaseUrl: import.meta.env.VITE_API_URL || "http://localhost:8080",
  defaultLocale: "en" as Locale,
  storageKeys: {
    state: "newxet.state.v1",
    locale: "newxet.locale.v1",
    theme: "newxet.theme.v1",
    user: "newxet.user.v1"
  },
  routes: ["/", "/login", "/dashboard", "/settings", "/articles", "/users"]
} as const
