import type { Page } from "../types"
import { createButton } from "../../components/button"
import { createField } from "../../components/input"
import { bus } from "../../app/app"
import type { I18n } from "../../core/i18n/i18n"

export function createLoginPage(i18n: I18n): Page {
  let root: HTMLElement | null = null

  return {
    mount(container) {
      root = document.createElement("section")
      root.className = "page"

      const card = document.createElement("section")
      card.className = "page-card"

      const title = document.createElement("h2")
      title.textContent = i18n.t("login.title")

      const form = document.createElement("form")
      form.className = "form"

      const emailField = createField({
        label: i18n.t("login.email"),
        name: "email",
        type: "email",
        autocomplete: "email"
      })

      const passwordField = createField({
        label: i18n.t("login.password"),
        name: "password",
        type: "password",
        autocomplete: "current-password"
      })

      const actions = document.createElement("div")
      actions.className = "actions"

      const submit = createButton({
        label: i18n.t("actions.signIn"),
        kind: "primary",
        type: "submit"
      })

      actions.append(submit)

      form.append(emailField.wrapper, passwordField.wrapper, actions)

      form.addEventListener("submit", async (event) => {
        event.preventDefault()
        
        const email = emailField.input.value.trim()
        const password = passwordField.input.value
        
        if (!email || !password) {
          alert("Email and password are required")
          return
        }

        bus.emit("auth:loginRequested", {
          email,
          password
        })
      })

      card.append(title, form)
      root.append(card)
      container.append(root)
    },
    unmount() {
      root?.remove()
      root = null
    }
  }
}
