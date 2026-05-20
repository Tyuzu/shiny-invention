
import { bus } from "./app"
import { appConfig } from "./config"
import { Store, type AppState } from "./state"
import { StorageAdapter } from "../core/storage/storage"
import { Logger } from "../core/logger/logger"
import { I18n } from "../core/i18n/i18n"
import { Router } from "../core/router/router"
import { createShell } from "../components/shell"
import { installNotifications } from "../features/notifications"
import { AuthService } from "../services/auth.service"
import { DemoApiService } from "../services/demo-api.service"

const storage = new StorageAdapter()
const logger = new Logger("app")
const i18n = new I18n()
const authService = new AuthService(storage, appConfig.storageKeys.user, appConfig.apiBaseUrl)
const api = new DemoApiService()

// Restore session on startup
const isSessionValid = authService.restoreSession()

const initialState: AppState = {
  startedAt: Date.now(),
  online: navigator.onLine,
  locale: storage.get(appConfig.storageKeys.locale, appConfig.defaultLocale),
  theme: storage.get(appConfig.storageKeys.theme, "dark"),
  user: isSessionValid ? authService.getUser() : null,
  route: location.pathname,
  pending: false,
  notifications: []
}

export const store = new Store<AppState>(initialState)

function applyTheme(theme: "dark" | "light") {
  document.documentElement.dataset.theme = theme
  storage.set(appConfig.storageKeys.theme, theme)
}

function persistLocale(locale: "en" | "es") {
  storage.set(appConfig.storageKeys.locale, locale)
}

function createRouteFactories() {
  return [
    {
      path: "/",
      name: "home",
      factory: async () => import("../pages/home/home.page").then((m) => m.createHomePage(i18n))
    },
    {
      path: "/login",
      name: "login",
      factory: async () => import("../pages/login/login.page").then((m) => m.createLoginPage(i18n))
    },
    {
      path: "/dashboard",
      name: "dashboard",
      authRequired: true,
      factory: async () => import("../pages/dashboard/dashboard.page").then((m) => m.createDashboardPage(i18n, () => store.getState(), api))
    },
    {
      path: "/settings",
      name: "settings",
      factory: async () => import("../pages/settings/settings.page").then((m) => m.createSettingsPage(i18n, () => store.getState()))
    },
    {
      path: "/articles",
      name: "articles-list",
      factory: async () => import("../pages/articles/articles-list.page").then((m) => m.createArticlesListPage())
    },
    {
      path: "/articles/create",
      name: "article-create",
      factory: async () => import("../pages/articles/article-edit.page").then((m) => m.createArticleEditPage())
    },
    {
      path: "/articles/{id}",
      name: "article-read",
      factory: async (params) => import("../pages/articles/article-read.page").then((m) => m.createArticleReadPage(params?.id || ""))
    },
    {
      path: "/articles/{id}/edit",
      name: "article-edit",
      factory: async (params) => import("../pages/articles/article-edit.page").then((m) => m.createArticleEditPage(params?.id))
    },
    {
      path: "/users",
      name: "users-list",
      authRequired: true,
      factory: async () => import("../pages/users/users-list.page").then((m) => m.createUsersPage(i18n))
    },
    {
      path: "/404",
      name: "not-found",
      factory: async () => import("../pages/not-found/not-found.page").then((m) => m.createNotFoundPage(i18n))
    }
  ]
}

export async function bootstrap() {
  bus.emit("app:boot", { startedAt: initialState.startedAt })

  const appRoot = document.querySelector<HTMLDivElement>("#app")
  if (!appRoot) {
    throw new Error("Missing #app element")
  }

  await i18n.init(store.getState().locale)
  applyTheme(store.getState().theme)

  const shell = createShell(i18n, () => store.getState())
  appRoot.replaceChildren(shell.root)

  const toastHost = document.createElement("div")
  toastHost.className = "toast-host"
  document.body.append(toastHost)
  installNotifications(bus, toastHost)

  const router = new Router(
    shell.main,
    createRouteFactories(),
    () => Boolean(store.getState().user)
  )

  bus.on("ui:navigate", ({ path }) => {
    void router.go(path)
  })

  bus.on("route:request", ({ path, replace }) => {
    void router.go(path, Boolean(replace))
  })

  bus.on("route:changed", ({ path }) => {
    store.patch({ route: path })
  })

  bus.on("auth:loginRequested", async ({ email, password }) => {
    try {
      store.patch({ pending: true })
      const user = await authService.login({ email, password })
      store.patch({ user, pending: false })
      bus.emit("auth:loggedIn", { user })
      bus.emit("ui:toast", {
        id: crypto.randomUUID(),
        message: i18n.t("auth.loggedIn"),
        kind: "success"
      })
      void router.go("/dashboard")
    } catch (error) {
      store.patch({ pending: false })
      const message = error instanceof Error ? error.message : "Login failed"
      bus.emit("ui:toast", {
        id: crypto.randomUUID(),
        message,
        kind: "error"
      })
      logger.error("Login failed", error)
    }
  })

  bus.on("auth:logoutRequested", () => {
    authService.logout()
    store.patch({ user: null })
    bus.emit("auth:loggedOut", undefined)
    bus.emit("ui:toast", {
      id: crypto.randomUUID(),
      message: i18n.t("auth.loggedOut"),
      kind: "info"
    })
    void router.go("/")
  })

  bus.on("settings:localeRequested", async ({ locale }) => {
    await i18n.setLocale(locale)
    persistLocale(locale)
    store.patch({ locale })
    bus.emit("ui:toast", {
      id: crypto.randomUUID(),
      message: i18n.t("settings.localeUpdated"),
      kind: "success"
    })
    shell.update()
    await router.go(location.pathname, true)
  })

  bus.on("settings:themeRequested", ({ theme }) => {
    store.patch({ theme })
    applyTheme(theme)
    shell.update()
    bus.emit("ui:toast", {
      id: crypto.randomUUID(),
      message: i18n.t("settings.themeUpdated"),
      kind: "success"
    })
  })

  bus.on("settings:resetRequested", () => {
    storage.remove(appConfig.storageKeys.locale)
    storage.remove(appConfig.storageKeys.theme)
    authService.logout()
    store.patch({
      locale: appConfig.defaultLocale,
      theme: "dark",
      user: null
    })
    void i18n.setLocale(appConfig.defaultLocale)
    applyTheme("dark")
    shell.update()
    bus.emit("ui:toast", {
      id: crypto.randomUUID(),
      message: i18n.t("settings.resetDone"),
      kind: "info"
    })
    void router.go("/", true)
  })

  bus.on("i18n:changed", () => {
    shell.update()
  })

  window.addEventListener("online", () => {
    store.patch({ online: true })
    bus.emit("app:online", { online: true })
  })

  window.addEventListener("offline", () => {
    store.patch({ online: false })
    bus.emit("app:offline", { online: false })
  })

  store.subscribe(() => {
    shell.update()
  })

  router.start()

  bus.emit("app:ready", { startedAt: initialState.startedAt })
  logger.info("Application ready")
}
