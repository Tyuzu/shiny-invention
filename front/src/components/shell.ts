
import { createNav } from "./nav"
import { bus } from "../app/app"
import type { I18n } from "../core/i18n/i18n"
import type { AppState } from "../app/state"
import { createButton } from "./button"

export function createShell(i18n: I18n, getState: () => AppState) {
  const root = document.createElement("div")
  root.className = "app-shell"

  const header = document.createElement("header")
  header.className = "topbar"

  const headerInner = document.createElement("div")
  headerInner.className = "topbar__inner"

  const brand = document.createElement("a")
  brand.className = "brand"
  brand.href = "/"

  const brandMark = document.createElement("span")
  brandMark.className = "brand__mark"
  brandMark.textContent = "N"

  const brandText = document.createElement("span")

  brand.append(brandMark, brandText)
  brand.addEventListener("click", (event) => {
    event.preventDefault()
    bus.emit("ui:navigate", { path: "/" })
  })

  const controls = document.createElement("div")
  controls.className = "actions"

  const themeButton = createButton({
    label: i18n.t("actions.toggleTheme"),
    onClick: () => {
      const nextTheme = getState().theme === "dark" ? "light" : "dark"
      bus.emit("settings:themeRequested", { theme: nextTheme })
    }
  })

  controls.append(themeButton)

  headerInner.append(brand, controls)
  header.append(headerInner)

  const navWrap = document.createElement("div")
  navWrap.className = "section"

  const nav = createNav(i18n.t.bind(i18n), getState().route)
  navWrap.append(nav)

  const main = document.createElement("main")
  main.id = "view"

  const footer = document.createElement("footer")
  footer.className = "footer"

  const footerInner = document.createElement("div")
  footerInner.className = "footer__inner"

  const footerText = document.createElement("p")
  footerText.className = "muted"

  footerInner.append(footerText)
  footer.append(footerInner)

  root.append(header, navWrap, main, footer)

  const update = () => {
    const state = getState()

    brandText.textContent = i18n.t("app.name")
    themeButton.textContent = i18n.t("actions.toggleTheme")
    footerText.textContent = i18n.t("app.footer")

    nav.querySelectorAll("a").forEach((link) => {
      const href = link.getAttribute("href") ?? ""
      if (href === state.route) {
        link.setAttribute("aria-current", "page")
      } else {
        link.removeAttribute("aria-current")
      }

      const key = link.dataset.key
      if (key) {
        link.textContent = i18n.t(key)
      }
    })
  }

  update()

  return { root, main, nav, themeButton, update }
}
