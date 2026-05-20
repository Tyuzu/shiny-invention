import type { Page } from "../types"
import { createButton } from "../../components/button"
import { bus } from "../../app/app"
import type { I18n } from "../../core/i18n/i18n"
import type { AppState } from "../../app/state"

export function createSettingsPage(i18n: I18n, getState: () => AppState): Page {
  let root: HTMLElement | null = null

  return {
    mount(container) {
      root = document.createElement("section")
      root.className = "page"

      const card = document.createElement("section")
      card.className = "page-card"

      const title = document.createElement("h2")
      title.textContent = i18n.t("settings.title")

      const kv = document.createElement("dl")
      kv.className = "kv"

      const localeLabel = document.createElement("dt")
      localeLabel.textContent = i18n.t("settings.locale")

      const localeValue = document.createElement("dd")
      const select = document.createElement("select")
      for (const locale of ["en", "es"] as const) {
        const option = document.createElement("option")
        option.value = locale
        option.textContent = locale.toUpperCase()
        option.selected = getState().locale === locale
        select.append(option)
      }

      select.addEventListener("change", () => {
        bus.emit("settings:localeRequested", { locale: select.value as "en" | "es" })
      })

      localeValue.append(select)

      const themeLabel = document.createElement("dt")
      themeLabel.textContent = i18n.t("settings.theme")

      const themeValue = document.createElement("dd")
      themeValue.textContent = getState().theme

      const resetActions = document.createElement("div")
      resetActions.className = "actions"

      const resetButton = createButton({
        label: i18n.t("settings.reset"),
        onClick: () => bus.emit("settings:resetRequested", undefined)
      })

      resetActions.append(resetButton)

      kv.append(localeLabel, localeValue, themeLabel, themeValue)
      card.append(title, kv, resetActions)
      root.append(card)
      container.append(root)
    },
    unmount() {
      root?.remove()
      root = null
    }
  }
}
