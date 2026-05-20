import type { Page } from "../types"
import { createButton } from "../../components/button"
import { bus } from "../../app/app"
import type { I18n } from "../../core/i18n/i18n"

export function createNotFoundPage(i18n: I18n): Page {
  let root: HTMLElement | null = null

  return {
    mount(container) {
      root = document.createElement("section")
      root.className = "page"

      const card = document.createElement("section")
      card.className = "page-card"

      const title = document.createElement("h2")
      title.textContent = i18n.t("notFound.title")

      const body = document.createElement("p")
      body.className = "muted"
      body.textContent = i18n.t("notFound.body")

      const back = createButton({
        label: i18n.t("actions.home"),
        kind: "primary",
        onClick: () => bus.emit("ui:navigate", { path: "/" })
      })

      card.append(title, body, back)
      root.append(card)
      container.append(root)
    },
    unmount() {
      root?.remove()
      root = null
    }
  }
}
