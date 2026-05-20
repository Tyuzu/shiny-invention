
import type { Page } from "../types"
import { createButton } from "../../components/button"
import { createCard } from "../../components/card"
import { bus } from "../../app/app"
import type { I18n } from "../../core/i18n/i18n"

export function createHomePage(i18n: I18n): Page {
  let root: HTMLElement | null = null

  return {
    mount(container) {
      root = document.createElement("section")
      root.className = "page"

      const hero = document.createElement("section")
      hero.className = "hero"

      const h1 = document.createElement("h1")
      h1.textContent = i18n.t("home.title")

      const p = document.createElement("p")
      p.className = "muted"
      p.textContent = i18n.t("home.subtitle")

      const actions = document.createElement("div")
      actions.className = "actions"

      const loginButton = createButton({
        label: i18n.t("actions.login"),
        kind: "primary",
        onClick: () => bus.emit("ui:navigate", { path: "/login" })
      })

      const dashboardButton = createButton({
        label: i18n.t("actions.dashboard"),
        onClick: () => bus.emit("ui:navigate", { path: "/dashboard" })
      })

      actions.append(loginButton, dashboardButton)
      hero.append(h1, p, actions)

      const grid = document.createElement("section")
      grid.className = "grid"

      const card1 = createCard(i18n.t("home.eventDriven"), i18n.t("home.eventDrivenBody"))
      card1.classList.add("col-6")

      const card2 = createCard(i18n.t("home.historyApi"), i18n.t("home.historyApiBody"))
      card2.classList.add("col-6")

      const card3 = createCard(i18n.t("home.pwa"), i18n.t("home.pwaBody"))
      card3.classList.add("col-12")

      grid.append(card1, card2, card3)
      root.append(hero, grid)
      container.append(root)
    },
    unmount() {
      root?.remove()
      root = null
    }
  }
}
