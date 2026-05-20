import type { Page } from "../types"
import { createButton } from "../../components/button"
import { createCard } from "../../components/card"
import { bus } from "../../app/app"
import type { I18n } from "../../core/i18n/i18n"
import type { AppState } from "../../app/state"
import type { DemoApiService } from "../../services/demo-api.service"

export function createDashboardPage(i18n: I18n, getState: () => AppState, api: DemoApiService): Page {
  let root: HTMLElement | null = null
  let todosHost: HTMLUListElement | null = null

  return {
    mount(container) {
      root = document.createElement("section")
      root.className = "page"

      const title = document.createElement("h2")
      title.textContent = i18n.t("dashboard.title")

      const user = getState().user
      const userCard = createCard(
        i18n.t("dashboard.account"),
        user ? `${user.name}${user.email ? ` · ${user.email}` : ""}` : i18n.t("dashboard.guest")
      )

      const authActions = document.createElement("div")
      authActions.className = "actions"

      const logoutButton = createButton({
        label: i18n.t("actions.logout"),
        kind: "danger",
        onClick: () => bus.emit("auth:logoutRequested", undefined)
      })

      const refreshButton = createButton({
        label: i18n.t("actions.loadDemoApi"),
        kind: "primary",
        onClick: async () => {
          if (!todosHost) {
            return
          }

          todosHost.replaceChildren()
          const loading = document.createElement("li")
          loading.textContent = i18n.t("dashboard.loading")
          todosHost.append(loading)

          const items = await api.loadTodos()
          todosHost.replaceChildren()

          for (const item of items) {
            const li = document.createElement("li")
            li.textContent = `${item.completed ? "✓" : "•"} ${item.title}`
            todosHost.append(li)
          }
        }
      })

      authActions.append(refreshButton, logoutButton)

      const todosCard = document.createElement("section")
      todosCard.className = "page-card"

      const todosTitle = document.createElement("h3")
      todosTitle.textContent = i18n.t("dashboard.todos")

      todosHost = document.createElement("ul")
      todosHost.className = "muted"

      todosCard.append(todosTitle, todosHost)

      root.append(title, userCard, authActions, todosCard)
      container.append(root)
    },
    unmount() {
      root?.remove()
      root = null
      todosHost = null
    }
  }
}
